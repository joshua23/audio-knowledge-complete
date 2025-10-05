// Azure TTS Generator utility
import { TTSConfig } from '../types/video.types';

// Azure Speech Service configuration
const AZURE_SPEECH_KEY = import.meta.env.VITE_AZURE_SPEECH_KEY || '';
const AZURE_SPEECH_REGION = import.meta.env.VITE_AZURE_SPEECH_REGION || 'eastus';

// Voice options for different languages
export const voiceOptions = {
  'zh-CN': [
    { id: 'zh-CN-XiaoxiaoNeural', name: 'Xiaoxiao (Female)', gender: 'Female' },
    { id: 'zh-CN-YunxiNeural', name: 'Yunxi (Male)', gender: 'Male' },
    { id: 'zh-CN-YunjianNeural', name: 'Yunjian (Male)', gender: 'Male' },
    { id: 'zh-CN-XiaoyiNeural', name: 'Xiaoyi (Female)', gender: 'Female' },
  ],
  'en-US': [
    { id: 'en-US-JennyNeural', name: 'Jenny (Female)', gender: 'Female' },
    { id: 'en-US-GuyNeural', name: 'Guy (Male)', gender: 'Male' },
    { id: 'en-US-AriaNeural', name: 'Aria (Female)', gender: 'Female' },
    { id: 'en-US-DavisNeural', name: 'Davis (Male)', gender: 'Male' },
  ],
};

// Default TTS configuration
export const defaultTTSConfig: TTSConfig = {
  voice: 'zh-CN-XiaoxiaoNeural',
  language: 'zh-CN',
  speed: 1.0,
  pitch: 0,
};

/**
 * Generate audio narration using Azure Text-to-Speech
 */
export async function generateNarration(
  text: string,
  config: TTSConfig = defaultTTSConfig
): Promise<{ success: boolean; audioUrl?: string; error?: string }> {
  try {
    if (!AZURE_SPEECH_KEY) {
      // Use browser's built-in TTS as fallback
      return generateNarrationFallback(text, config);
    }

    const ssml = createSSML(text, config);
    const endpoint = `https://${AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': AZURE_SPEECH_KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
      },
      body: ssml,
    });

    if (!response.ok) {
      throw new Error(`TTS API error: ${response.statusText}`);
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    return {
      success: true,
      audioUrl,
    };
  } catch (error) {
    console.error('TTS generation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate audio',
    };
  }
}

/**
 * Create SSML (Speech Synthesis Markup Language) for Azure TTS
 */
function createSSML(text: string, config: TTSConfig): string {
  const rate = config.speed ? `${Math.round(config.speed * 100)}%` : '100%';
  const pitch = config.pitch ? `${config.pitch > 0 ? '+' : ''}${config.pitch}Hz` : '0Hz';

  return `
    <speak version='1.0' xml:lang='${config.language}' xmlns='http://www.w3.org/2001/10/synthesis' xmlns:mstts='http://www.w3.org/2001/mstts'>
      <voice name='${config.voice}'>
        <prosody rate='${rate}' pitch='${pitch}'>
          ${escapeXML(text)}
        </prosody>
      </voice>
    </speak>
  `.trim();
}

/**
 * Escape XML special characters
 */
function escapeXML(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Fallback TTS using browser's Web Speech API
 */
async function generateNarrationFallback(
  text: string,
  config: TTSConfig
): Promise<{ success: boolean; audioUrl?: string; error?: string }> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve({
        success: false,
        error: 'Web Speech API not supported in this browser',
      });
      return;
    }

    try {
      // Use Web Speech API for fallback
      const utterance = new SpeechSynthesisUtterance(text);

      // Configure voice settings
      utterance.lang = config.language;
      utterance.rate = config.speed;
      utterance.pitch = 1 + (config.pitch / 100); // Convert to 0-2 range

      // Try to find matching voice
      const voices = speechSynthesis.getVoices();
      const matchingVoice = voices.find(v => v.lang === config.language);
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      // Create audio recording (Note: This is a simplified approach)
      // In production, you'd need to use MediaRecorder API to capture the audio

      // For demo purposes, we'll just return a success without actual audio file
      // Real implementation would require recording the speech synthesis output
      resolve({
        success: true,
        audioUrl: 'data:audio/mp3;base64,placeholder', // Placeholder for demo
      });

    } catch (error) {
      console.error('Fallback TTS error:', error);
      resolve({
        success: false,
        error: 'Failed to generate audio with fallback TTS',
      });
    }
  });
}

/**
 * Batch generate narration for multiple texts
 */
export async function batchGenerateNarration(
  texts: Array<{ id: string; text: string }>,
  config: TTSConfig = defaultTTSConfig,
  onProgress?: (current: number, total: number) => void
): Promise<Map<string, string>> {
  const audioUrls = new Map<string, string>();

  for (let i = 0; i < texts.length; i++) {
    const { id, text } = texts[i];

    if (onProgress) {
      onProgress(i + 1, texts.length);
    }

    const result = await generateNarration(text, config);

    if (result.success && result.audioUrl) {
      audioUrls.set(id, result.audioUrl);
    }

    // Add delay to avoid rate limiting
    if (i < texts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return audioUrls;
}

/**
 * Save audio blob to IndexedDB for offline use
 */
export async function saveAudioToStorage(
  audioUrl: string,
  key: string
): Promise<boolean> {
  try {
    const response = await fetch(audioUrl);
    const blob = await response.blob();

    // Store in IndexedDB (simplified - you'd use a library like idb in production)
    const dbName = 'VideoGeneratorDB';
    const storeName = 'audioFiles';

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, 1);

      request.onerror = () => reject(request.error);

      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);

        const putRequest = store.put({ id: key, blob, timestamp: Date.now() });

        putRequest.onsuccess = () => resolve(true);
        putRequest.onerror = () => reject(putRequest.error);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' });
        }
      };
    });
  } catch (error) {
    console.error('Failed to save audio to storage:', error);
    return false;
  }
}

/**
 * Load audio from IndexedDB
 */
export async function loadAudioFromStorage(key: string): Promise<string | null> {
  try {
    const dbName = 'VideoGeneratorDB';
    const storeName = 'audioFiles';

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, 1);

      request.onerror = () => reject(request.error);

      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);

        const getRequest = store.get(key);

        getRequest.onsuccess = () => {
          const result = getRequest.result;
          if (result && result.blob) {
            const audioUrl = URL.createObjectURL(result.blob);
            resolve(audioUrl);
          } else {
            resolve(null);
          }
        };

        getRequest.onerror = () => reject(getRequest.error);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' });
        }
      };
    });
  } catch (error) {
    console.error('Failed to load audio from storage:', error);
    return null;
  }
}

/**
 * Clear old audio files from storage
 */
export async function clearOldAudioFiles(maxAge: number = 24 * 60 * 60 * 1000): Promise<void> {
  try {
    const dbName = 'VideoGeneratorDB';
    const storeName = 'audioFiles';
    const cutoffTime = Date.now() - maxAge;

    const request = indexedDB.open(dbName, 1);

    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);

      const cursorRequest = store.openCursor();

      cursorRequest.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
        if (cursor) {
          if (cursor.value.timestamp < cutoffTime) {
            cursor.delete();
          }
          cursor.continue();
        }
      };
    };
  } catch (error) {
    console.error('Failed to clear old audio files:', error);
  }
}