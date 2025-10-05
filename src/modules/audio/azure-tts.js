/**
 * Azure Text-to-Speech Service
 * Using Microsoft Azure Cognitive Services to generate speech
 */

import { getConfigValue } from '../../config/app-config.js';

export class AzureTTSClient {
  constructor() {
    this.apiKey = import.meta.env.VITE_AZURE_SPEECH_KEY || '';
    this.region = import.meta.env.VITE_AZURE_SPEECH_REGION || getConfigValue('audio.azure.defaultRegion', 'eastus');

    if (!this.apiKey) {
      console.warn('[AzureTTS] Azure Speech API Key not configured');
    } else {
      console.log('[AzureTTS] Azure Speech API configured');
    }

    this.endpoint = `https://${this.region}.tts.speech.microsoft.com/cognitiveservices/v1`;
  }

  isConfigured() {
    return !!this.apiKey && this.apiKey !== 'YOUR_AZURE_SPEECH_KEY_HERE';
  }

  async generateAudio(text, voiceName = null) {
    if (!this.isConfigured()) {
      throw new Error('Azure Speech API not configured');
    }

    // 使用配置的默认语音（如果未指定）
    const voice = voiceName || getConfigValue('audio.azure.defaultVoice', 'zh-CN-XiaoxiaoNeural');
    const rate = getConfigValue('audio.azure.prosody.rate', '0%');
    const pitch = getConfigValue('audio.azure.prosody.pitch', '0%');

    console.log('[AzureTTS] Generating audio, text length:', text.length);

    const ssml = `<speak version='1.0' xml:lang='zh-CN'>
      <voice xml:lang='zh-CN' name='${voice}'>
        <prosody rate='${rate}' pitch='${pitch}'>
          ${this.escapeXml(text)}
        </prosody>
      </voice>
    </speak>`;

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': this.apiKey,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': getConfigValue('audio.azure.outputFormat', 'audio-24khz-48kbitrate-mono-mp3'),
          'User-Agent': 'AudioKnowledgeEditor'
        },
        body: ssml
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[AzureTTS] API Error:', errorText);
        throw new Error(`Azure TTS API Error: ${response.status}`);
      }

      const audioBlob = await response.blob();
      console.log('[AzureTTS] Audio generated, size:', (audioBlob.size / 1024).toFixed(2), 'KB');

      return audioBlob;
    } catch (error) {
      console.error('[AzureTTS] Generation failed:', error);
      throw error;
    }
  }

  async generateBatchAudio(chapters, voiceName = null, onProgress = null) {
    if (!this.isConfigured()) {
      throw new Error('Azure Speech API not configured');
    }

    console.log('[AzureTTS] Batch generating audio, chapters:', chapters.length);

    const results = [];

    for (let i = 0; i < chapters.length; i++) {
      const chapter = chapters[i];

      console.log(`[AzureTTS] [${i + 1}/${chapters.length}] Generating: ${chapter.title}`);

      try {
        const narrationText = chapter.narration || '';

        if (!narrationText || narrationText.trim().length === 0) {
          console.warn(`[AzureTTS] Chapter ${i + 1} has no narration text, skipping`);
          results.push({
            chapterId: chapter.id,
            success: false,
            error: 'No narration text'
          });
          continue;
        }

        const audioBlob = await this.generateAudio(narrationText, voiceName);

        results.push({
          chapterId: chapter.id,
          chapterIndex: i,
          audioBlob: audioBlob,
          success: true,
          size: audioBlob.size
        });

        if (onProgress) {
          onProgress(i + 1, chapters.length);
        }

        await this.delay(getConfigValue('audio.azure.batchDelay', 500));

      } catch (error) {
        console.error(`[AzureTTS] Chapter ${i + 1} generation failed:`, error);
        results.push({
          chapterId: chapter.id,
          success: false,
          error: error.message
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    console.log(`[AzureTTS] Batch complete: ${successCount}/${chapters.length} successful`);

    return results;
  }

  escapeXml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const azureTTS = new AzureTTSClient();

export async function generateChapterAudio(chapters, voiceName = 'zh-CN-XiaoxiaoNeural', onProgress = null) {
  if (!azureTTS.isConfigured()) {
    throw new Error('Azure Speech API not configured');
  }

  return await azureTTS.generateBatchAudio(chapters, voiceName, onProgress);
}
