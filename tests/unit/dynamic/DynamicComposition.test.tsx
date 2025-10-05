/**
 * DynamicComposition 单元测试
 *
 * 测试用例：
 * - 正确渲染带有多个章节的组合
 * - 正确计算Sequence时间轴
 * - 包含背景音乐和Logo
 * - 处理空章节列表
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { DynamicComposition } from '../../../src/remotion/dynamic/DynamicComposition';
import { DEFAULT_COMPOSITION_CONFIG } from '../../../src/remotion/dynamic/constants';
import type { RemotionCompositionProps, RemotionChapter } from '../../../src/remotion-bridge';

// Mock Remotion hooks and components
vi.mock('remotion', () => ({
  Sequence: ({ children, from, durationInFrames, name }: any) => (
    <div data-testid="sequence" data-from={from} data-duration={durationInFrames} data-name={name}>
      {children}
    </div>
  ),
  useVideoConfig: () => ({
    width: 1920,
    height: 1080,
    fps: 60,
    durationInFrames: 3600,
  }),
  useCurrentFrame: () => 0,
  spring: () => 1,
  interpolate: () => 1,
  Audio: ({ src, volume }: any) => (
    <div data-testid="audio" data-src={src} data-volume={volume} />
  ),
  Img: ({ src, alt }: any) => (
    <img data-testid="logo" src={src} alt={alt} />
  ),
  staticFile: (path: string) => path,
}));

// Mock components
vi.mock('../../../src/remotion/components/BackgroundMusic', () => ({
  BackgroundMusic: ({ src, volume, loop }: any) => (
    <div data-testid="background-music" data-src={src} data-volume={volume} data-loop={loop} />
  ),
}));

vi.mock('../../../src/remotion/components/Logo', () => ({
  Logo: ({ size, opacity }: any) => (
    <div data-testid="logo-component" data-size={size} data-opacity={opacity} />
  ),
}));

vi.mock('../../../src/remotion/dynamic/DynamicChapter', () => ({
  DynamicChapter: ({ chapter, theme }: any) => (
    <div data-testid="dynamic-chapter" data-chapter-id={chapter.id}>
      {chapter.title}
    </div>
  ),
}));

describe('DynamicComposition', () => {
  let mockProps: RemotionCompositionProps;

  beforeEach(() => {
    // 准备测试数据
    const mockChapters: RemotionChapter[] = [
      {
        id: 'ch1',
        title: 'Chapter 1',
        content: 'Content 1',
        narration: 'Narration 1',
        startFrame: 0,
        durationInFrames: 600,
        endFrame: 600,
        sequence: 0,
      },
      {
        id: 'ch2',
        title: 'Chapter 2',
        content: 'Content 2',
        narration: 'Narration 2',
        startFrame: 600,
        durationInFrames: 600,
        endFrame: 1200,
        sequence: 1,
      },
      {
        id: 'ch3',
        title: 'Chapter 3',
        content: 'Content 3',
        narration: 'Narration 3',
        startFrame: 1200,
        durationInFrames: 600,
        endFrame: 1800,
        sequence: 2,
      },
    ];

    mockProps = {
      title: 'Test Video',
      chapters: mockChapters,
      totalDurationInFrames: 1800,
      fps: 60,
      width: 1920,
      height: 1080,
      backgroundMusic: '/audio/background.mp3',
      logoUrl: '/logo.png',
      theme: {
        primaryColor: '#00ff41',
        secondaryColor: '#39ff14',
        backgroundColor: '#000000',
        textColor: '#ffffff',
      },
    };
  });

  it('正确渲染带有多个章节的组合', () => {
    const { getAllByTestId, getByText } = render(
      <DynamicComposition {...mockProps} />
    );

    // 检查章节是否渲染
    const chapters = getAllByTestId('dynamic-chapter');
    expect(chapters).toHaveLength(3);

    // 检查标题是否渲染
    expect(getByText('Test Video')).toBeTruthy();

    // 检查章节标题
    expect(getByText('Chapter 1')).toBeTruthy();
    expect(getByText('Chapter 2')).toBeTruthy();
    expect(getByText('Chapter 3')).toBeTruthy();
  });

  it('正确计算Sequence时间轴', () => {
    const { getAllByTestId } = render(
      <DynamicComposition {...mockProps} />
    );

    const sequences = getAllByTestId('sequence');

    // 找到章节序列
    const chapterSequences = sequences.filter(seq =>
      seq.getAttribute('data-name')?.includes('Chapter:')
    );

    // 验证时间轴
    expect(chapterSequences[0]).toHaveAttribute('data-from', '0');
    expect(chapterSequences[0]).toHaveAttribute('data-duration', '600');

    expect(chapterSequences[1]).toHaveAttribute('data-from', '600');
    expect(chapterSequences[1]).toHaveAttribute('data-duration', '600');

    expect(chapterSequences[2]).toHaveAttribute('data-from', '1200');
    expect(chapterSequences[2]).toHaveAttribute('data-duration', '600');
  });

  it('包含背景音乐和Logo', () => {
    const { getByTestId } = render(
      <DynamicComposition {...mockProps} />
    );

    // 检查背景音乐
    const bgMusic = getByTestId('background-music');
    expect(bgMusic).toHaveAttribute('data-src', '/audio/background.mp3');
    expect(bgMusic).toHaveAttribute('data-volume', '0.2');
    expect(bgMusic).toHaveAttribute('data-loop', 'true');

    // 检查Logo
    const logo = getByTestId('logo-component');
    expect(logo).toHaveAttribute('data-size', '120');
    expect(logo).toHaveAttribute('data-opacity', '0.9');
  });

  it('处理空章节列表', () => {
    const emptyProps = {
      ...mockProps,
      chapters: [],
      totalDurationInFrames: 0,
    };

    const { queryByTestId, getByText } = render(
      <DynamicComposition {...emptyProps} />
    );

    // 不应该有章节渲染
    expect(queryByTestId('dynamic-chapter')).toBeNull();

    // 标题仍应显示
    expect(getByText('Test Video')).toBeTruthy();
  });

  it('正确处理可选配置', () => {
    const { queryByTestId } = render(
      <DynamicComposition
        {...mockProps}
        showLogo={false}
        enableBackgroundMusic={false}
      />
    );

    // 不应显示Logo和背景音乐
    expect(queryByTestId('logo-component')).toBeNull();
    expect(queryByTestId('background-music')).toBeNull();
  });

  it('应用自定义主题', () => {
    const customTheme = {
      primaryColor: '#ff0000',
      backgroundColor: '#ffffff',
    };

    const { container } = render(
      <DynamicComposition
        {...mockProps}
        customTheme={customTheme}
      />
    );

    // 检查主题是否应用（通过样式检查）
    const rootDiv = container.firstChild as HTMLElement;
    expect(rootDiv.style.fontFamily).toContain('Inter');
  });

  it('显示结束画面', () => {
    const { getAllByTestId } = render(
      <DynamicComposition {...mockProps} />
    );

    const sequences = getAllByTestId('sequence');
    const endingSequence = sequences.find(seq =>
      seq.getAttribute('data-name') === 'Ending'
    );

    expect(endingSequence).toBeTruthy();
    // 结束画面应在最后2秒（120帧）开始
    expect(endingSequence).toHaveAttribute('data-from', '1680'); // 1800 - 120
    expect(endingSequence).toHaveAttribute('data-duration', '120');
  });

  it('正确处理没有背景音乐的情况', () => {
    const propsWithoutMusic = {
      ...mockProps,
      backgroundMusic: undefined,
    };

    const { queryByTestId } = render(
      <DynamicComposition {...propsWithoutMusic} />
    );

    expect(queryByTestId('background-music')).toBeNull();
  });

  it('正确处理没有Logo的情况', () => {
    const propsWithoutLogo = {
      ...mockProps,
      logoUrl: undefined,
    };

    const { queryByTestId } = render(
      <DynamicComposition {...propsWithoutLogo} />
    );

    expect(queryByTestId('logo-component')).toBeNull();
  });

  it('使用默认配置', () => {
    expect(DEFAULT_COMPOSITION_CONFIG).toEqual({
      fps: 60,
      width: 1920,
      height: 1080,
      showLogo: true,
      enableBackgroundMusic: true,
    });
  });
});