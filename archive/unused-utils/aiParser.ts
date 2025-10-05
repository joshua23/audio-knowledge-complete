// AI Text Parser utility using Claude API
import { ParsedText, AIParseRequest, AIParseResponse } from '../types/video.types';

// Note: In production, API key should be stored securely in environment variables
// For frontend demo, you can use a proxy server or input API key via UI
const CLAUDE_API_KEY = import.meta.env.VITE_CLAUDE_API_KEY || '';

export async function parseTextToChapters(request: AIParseRequest): Promise<AIParseResponse> {
  try {
    // For demo purposes, we'll simulate AI parsing
    // In production, this would call the actual Claude API

    if (!CLAUDE_API_KEY) {
      // Fallback to simple text parsing when API key is not available
      return fallbackParser(request.text, request.options);
    }

    const systemPrompt = `You are a video script analyzer. Parse the given text into a structured video format with chapters.
    Return a JSON object with the following structure:
    {
      "title": "Video title extracted from content",
      "chapters": [
        {
          "title": "Chapter title",
          "content": "Main content for this chapter",
          "duration": estimated duration in seconds (based on ~150 words per minute speaking rate),
          "narration": "Text to be narrated for this chapter"
        }
      ],
      "totalDuration": sum of all chapter durations
    }

    Guidelines:
    - Each chapter should be 30-180 seconds long
    - Extract clear section breaks from the text
    - Create engaging chapter titles
    - Narration should be conversational and clear
    ${request.options?.maxChapters ? `- Maximum ${request.options.maxChapters} chapters` : ''}
    ${request.options?.targetDuration ? `- Target total duration: ${request.options.targetDuration} seconds` : ''}
    `;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `Parse this text into video chapters:\n\n${request.text}`
          }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    const parsedContent = JSON.parse(data.content[0].text);

    return {
      success: true,
      data: parsedContent as ParsedText,
    };
  } catch (error) {
    console.error('AI parsing error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to parse text',
    };
  }
}

// Fallback parser for when API is not available
function fallbackParser(text: string, options?: AIParseRequest['options']): AIParseResponse {
  try {
    // Split text into paragraphs
    const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0);

    // Try to detect title (first line or first paragraph if short)
    let title = 'Untitled Video';
    let contentStart = 0;

    if (paragraphs.length > 0) {
      const firstPara = paragraphs[0];
      if (firstPara.length < 100) {
        title = firstPara;
        contentStart = 1;
      } else {
        const lines = firstPara.split('\n');
        if (lines.length > 0) {
          title = lines[0].substring(0, 100);
        }
      }
    }

    // Group paragraphs into chapters
    const chapters = [];
    const wordsPerMinute = 150;
    const maxChapters = options?.maxChapters || 10;
    const targetDuration = options?.targetDuration || 600; // 10 minutes default

    let currentChapter = {
      title: '',
      content: '',
      narration: '',
      wordCount: 0,
    };

    for (let i = contentStart; i < paragraphs.length; i++) {
      const para = paragraphs[i];
      const words = para.split(/\s+/).length;

      // Check if this looks like a chapter heading
      const isHeading = para.length < 100 &&
                       (para.match(/^(Chapter|Section|\d+\.|Part)/i) ||
                        para.endsWith(':') ||
                        para === para.toUpperCase());

      if (isHeading && currentChapter.content) {
        // Save current chapter and start new one
        const duration = Math.round((currentChapter.wordCount / wordsPerMinute) * 60);
        chapters.push({
          title: currentChapter.title || `Chapter ${chapters.length + 1}`,
          content: currentChapter.content.trim(),
          narration: currentChapter.narration.trim(),
          duration: Math.max(30, Math.min(180, duration)), // Clamp between 30-180 seconds
        });

        currentChapter = {
          title: para.replace(/[:\.]$/, ''),
          content: '',
          narration: '',
          wordCount: 0,
        };
      } else {
        // Add to current chapter
        if (!currentChapter.title) {
          // Use first few words as title if no title yet
          const firstWords = para.split(/\s+/).slice(0, 5).join(' ');
          currentChapter.title = firstWords + '...';
        }

        currentChapter.content += para + '\n\n';
        currentChapter.narration += para + ' ';
        currentChapter.wordCount += words;

        // Check if chapter is getting too long
        const currentDuration = (currentChapter.wordCount / wordsPerMinute) * 60;
        if (currentDuration >= 150 && chapters.length < maxChapters - 1) {
          const duration = Math.round(currentDuration);
          chapters.push({
            title: currentChapter.title || `Chapter ${chapters.length + 1}`,
            content: currentChapter.content.trim(),
            narration: currentChapter.narration.trim(),
            duration: Math.min(180, duration),
          });

          currentChapter = {
            title: '',
            content: '',
            narration: '',
            wordCount: 0,
          };
        }
      }
    }

    // Add final chapter if there's content
    if (currentChapter.content) {
      const duration = Math.round((currentChapter.wordCount / wordsPerMinute) * 60);
      chapters.push({
        title: currentChapter.title || `Chapter ${chapters.length + 1}`,
        content: currentChapter.content.trim(),
        narration: currentChapter.narration.trim(),
        duration: Math.max(30, Math.min(180, duration)),
      });
    }

    // If no chapters were created, create one from all content
    if (chapters.length === 0 && paragraphs.length > 0) {
      const allContent = paragraphs.slice(contentStart).join('\n\n');
      const wordCount = allContent.split(/\s+/).length;
      const duration = Math.round((wordCount / wordsPerMinute) * 60);

      chapters.push({
        title: 'Main Content',
        content: allContent,
        narration: allContent,
        duration: Math.min(300, duration),
      });
    }

    // Calculate total duration
    const totalDuration = chapters.reduce((sum, ch) => sum + ch.duration, 0);

    // Add intro and outro if we have room
    const finalChapters = [];

    // Add opening
    finalChapters.push({
      title: 'Opening',
      content: title,
      narration: `Welcome to this presentation about ${title}.`,
      duration: 10,
    });

    // Add main chapters
    finalChapters.push(...chapters);

    // Add ending
    finalChapters.push({
      title: 'Conclusion',
      content: 'Thank you for watching',
      narration: 'Thank you for watching this presentation. We hope you found it informative and valuable.',
      duration: 10,
    });

    const finalDuration = finalChapters.reduce((sum, ch) => sum + ch.duration, 0);

    return {
      success: true,
      data: {
        title,
        chapters: finalChapters,
        totalDuration: finalDuration,
      },
    };
  } catch (error) {
    console.error('Fallback parser error:', error);
    return {
      success: false,
      error: 'Failed to parse text with fallback parser',
    };
  }
}

// Helper function to estimate reading time
export function estimateReadingTime(text: string): number {
  const wordsPerMinute = 150; // Average speaking rate
  const words = text.split(/\s+/).length;
  return Math.round((words / wordsPerMinute) * 60); // Return in seconds
}

// Helper function to split text into sentences
export function splitIntoSentences(text: string): string[] {
  // Simple sentence splitting (can be improved with NLP libraries)
  return text.match(/[^.!?]+[.!?]+/g) || [text];
}

// Helper function to create chapter summaries
export function summarizeChapter(content: string, maxLength: number = 100): string {
  const sentences = splitIntoSentences(content);
  let summary = '';

  for (const sentence of sentences) {
    if (summary.length + sentence.length <= maxLength) {
      summary += sentence + ' ';
    } else {
      break;
    }
  }

  return summary.trim() || content.substring(0, maxLength) + '...';
}