/**
 * DynamicChapter 单元测试
 *
 * 测试用例：
 * - 正确渲染章节标题和内容
 * - 动画效果正常工作
 * - 旁白音频正确集成
 * - 主题样式正确应用
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { DynamicChapter } from '../../../src/remotion/dynamic/DynamicChapter';
import { CHAPTER_PRESETS } from '../../../src/remotion/dynamic/constants';
import type { RemotionChapter, RemotionTheme } from '../../../src/remotion-bridge';

// Mock Remotion hooks
vi.mock('remotion', () => ({
  useCurrentFrame: () => 30, // 0.5 second at 60fps
  useVideoConfig: () => ({
    width: 1920,
    height: 1080,
    fps: 60,
    durationInFrames: 600,
  }),
  spring: vi.fn((params: any) => {
    // 简单模拟spring动画
    const frame = params.frame || 0;
    return Math.min(1, Math.max(0, frame / 30));
  }),
  interpolate: vi.fn((value: number, input: number[], output: number[]) => {
    // 简单的线性插值模拟
    if (value <= input[0]) return output[0];
    if (value >= input[input.length - 1]) return output[output.length - 1];

    for (let i = 0; i < input.length - 1; i++) {
      if (value >= input[i] && value <= input[i + 1]) {
        const ratio = (value - input[i]) / (input[i + 1] - input[i]);
        return output[i] + ratio * (output[i + 1] - output[i]);
      }
    }
    return output[0];
  }),
  Audio: ({ src, volume }: any) => (
    <div data-testid="audio" data-src={src} data-volume={volume} />
  ),
  staticFile: (path: string) => path,
}));

// Mock components
vi.mock('../../../src/remotion/components/AnimatedText', () => ({
  AnimatedText: ({ text, fontSize, color, animationType }: any) => (
    <div
      data-testid="animated-text"
      data-text={text}
      data-font-size={fontSize}
      data-color={color}
      data-animation={animationType}
    >
      {text}
    </div>
  ),
}));

vi.mock('../../../src/remotion/components/Narration', () => ({
  Narration: ({ audioFile, volume }: any) => (
    <div data-testid="narration" data-audio={audioFile} data-volume={volume} />
  ),
}));

vi.mock('../../../src/remotion/components/Subtitle', () => ({
  Subtitle: ({ text, startFrame, endFrame, highlight }: any) => (
    <div
      data-testid="subtitle"
      data-text={text}
      data-start={startFrame}
      data-end={endFrame}
      data-highlight={highlight?.join(',')}
    >
      {text}
    </div>
  ),
}));

// Mock utils
vi.mock('../../../src/remotion/utils/animations', () => ({
  fadeIn: () => 0.5,
  slideInFromBottom: () => 25,
  scaleIn: () => 0.5,
  fadeOut: () => 0.5,
  slideInFromLeft: () => 0,
  slideInFromRight: () => 0,
  slideInFromTop: () => 0,
  pulse: () => 1,
  wave: () => 0,
}));

describe('DynamicChapter', () => {
  let mockChapter: RemotionChapter;
  let mockTheme: RemotionTheme;

  beforeEach(() => {
    mockChapter = {
      id: 'test-chapter',
      title: 'Test Chapter Title',
      content: 'This is the chapter content.\nWith multiple lines.',
      narration: 'This is the narration text.\nWith subtitles.',
      audioUrl: '/audio/chapter1.mp3',
      startFrame: 0,
      durationInFrames: 600,
      endFrame: 600,
      sequence: 0,
    };

    mockTheme = {
      primaryColor: '#00ff41',
      secondaryColor: '#39ff14',
      backgroundColor: '#000000',
      textColor: '#ffffff',
      fontFamily: 'Inter, sans-serif',
    };
  });

  it('正确渲染章节标题和内容', () => {
    const { getByText, getAllByTestId } = render(
      <DynamicChapter chapter={mockChapter} theme={mockTheme} />
    );

    // 检查标题
    expect(getByText('Test Chapter Title')).toBeTruthy();

    // 检查内容（分段渲染）
    const animatedTexts = getAllByTestId('animated-text');
    expect(animatedTexts.length).toBeGreaterThan(0);
    expect(getByText('This is the chapter content.')).toBeTruthy();
    expect(getByText('With multiple lines.')).toBeTruthy();
  });

  it('动画效果正常工作', () => {
    const { getAllByTestId } = render(
      <DynamicChapter
        chapter={mockChapter}
        theme={mockTheme}
        animationStyle="slide"
      />
    );

    // 检查动画类型是否正确应用
    const animatedTexts = getAllByTestId('animated-text');
    animatedTexts.forEach(text => {
      expect(text).toHaveAttribute('data-animation', 'slideUp');
    });
  });

  it('旁白音频正确集成', () => {
    const { getByTestId } = render(
      <DynamicChapter chapter={mockChapter} theme={mockTheme} />
    );

    // 检查旁白组件
    const narration = getByTestId('narration');
    expect(narration).toHaveAttribute('data-audio', '/audio/chapter1.mp3');
    expect(narration).toHaveAttribute('data-volume', '0.8');
  });

  it('主题样式正确应用', () => {
    const { getAllByTestId } = render(
      <DynamicChapter chapter={mockChapter} theme={mockTheme} />
    );

    // 检查文本颜色是否应用主题
    const animatedTexts = getAllByTestId('animated-text');
    animatedTexts.forEach(text => {
      expect(text).toHaveAttribute('data-color', '#ffffff');
    });
  });

  it('正确处理字幕显示', () => {
    const { getAllByTestId } = render(
      <DynamicChapter chapter={mockChapter} theme={mockTheme} showSubtitles={true} />
    );

    // 检查字幕组件
    const subtitles = getAllByTestId('subtitle');
    expect(subtitles.length).toBe(2); // 两行narration
    expect(subtitles[0]).toHaveAttribute('data-text', 'This is the narration text.');
    expect(subtitles[1]).toHaveAttribute('data-text', 'With subtitles.');
  });

  it('不显示字幕当showSubtitles为false', () => {
    const { queryByTestId } = render(
      <DynamicChapter chapter={mockChapter} theme={mockTheme} showSubtitles={false} />
    );

    // 不应该有字幕
    expect(queryByTestId('subtitle')).toBeNull();
  });

  it('正确处理第一章特殊样式', () => {
    const { container } = render(
      <DynamicChapter
        chapter={mockChapter}
        theme={mockTheme}
        isFirstChapter={true}
      />
    );

    // 检查是否应用了特殊的背景渐变
    const chapterDiv = container.querySelector('[style*="gradient"]');
    expect(chapterDiv).toBeTruthy();
  });

  it('正确处理最后一章特殊样式', () => {
    const { container } = render(
      <DynamicChapter
        chapter={{...mockChapter, sequence: 2}}
        theme={mockTheme}
        isLastChapter={true}
      />
    );

    // 检查是否应用了特殊的背景渐变
    const chapterDiv = container.querySelector('[style*="gradient"]');
    expect(chapterDiv).toBeTruthy();
  });

  it('处理没有音频的章节', () => {
    const chapterWithoutAudio = {
      ...mockChapter,
      audioUrl: undefined,
    };

    const { queryByTestId } = render(
      <DynamicChapter chapter={chapterWithoutAudio} theme={mockTheme} />
    );

    // 不应该有旁白组件
    expect(queryByTestId('narration')).toBeNull();
  });

  it('正确显示章节序号', () => {
    const { getByText } = render(
      <DynamicChapter chapter={mockChapter} theme={mockTheme} />
    );

    // 检查章节序号指示器
    expect(getByText('1 / Chapter')).toBeTruthy();
  });

  it('正确显示进度条', () => {
    const { container } = render(
      <DynamicChapter chapter={mockChapter} theme={mockTheme} />
    );

    // 检查进度条元素
    const progressBar = container.querySelector('[style*="width:"]');
    expect(progressBar).toBeTruthy();
  });

  it('使用不同的动画样式', () => {
    const testCases = [
      { style: 'fade' as const, expected: 'fadeIn' },
      { style: 'slide' as const, expected: 'slideUp' },
      { style: 'scale' as const, expected: 'scale' },
      { style: 'stagger' as const, expected: 'stagger' },
    ];

    testCases.forEach(({ style, expected }) => {
      const { unmount, getAllByTestId } = render(
        <DynamicChapter
          chapter={mockChapter}
          theme={mockTheme}
          animationStyle={style}
        />
      );

      const animatedTexts = getAllByTestId('animated-text');
      animatedTexts.forEach(text => {
        expect(text).toHaveAttribute('data-animation', expected);
      });

      unmount(); // 清理每次渲染
    });
  });

  it('验证章节预设配置', () => {
    expect(CHAPTER_PRESETS.opening).toEqual({
      animationStyle: 'scale',
      showSubtitles: false,
    });

    expect(CHAPTER_PRESETS.content).toEqual({
      animationStyle: 'fade',
      showSubtitles: true,
    });

    expect(CHAPTER_PRESETS.ending).toEqual({
      animationStyle: 'stagger',
      showSubtitles: false,
    });
  });

  it('处理空内容', () => {
    const emptyChapter = {
      ...mockChapter,
      content: '',
      narration: '',
    };

    const { queryByTestId } = render(
      <DynamicChapter chapter={emptyChapter} theme={mockTheme} />
    );

    // 应该仍然渲染但没有内容文本
    expect(queryByTestId('animated-text')).toBeNull();
    expect(queryByTestId('subtitle')).toBeNull();
  });
});