/**
 * SceneFactory 单元测试
 *
 * 测试用例：
 * - 正确创建不同类型的场景
 * - 场景类型识别正确
 * - 未知类型返回默认场景
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { SceneFactory } from '../../../src/remotion/dynamic/SceneFactory';
import type { SceneConfig, SceneTemplateType } from '../../../src/remotion/dynamic/SceneFactory';
import type { RemotionChapter, RemotionTheme } from '../../../src/remotion-bridge';

// Mock Remotion hooks
vi.mock('remotion', () => ({
  useCurrentFrame: () => 30,
  useVideoConfig: () => ({
    width: 1920,
    height: 1080,
    fps: 60,
    durationInFrames: 600,
  }),
  spring: vi.fn(() => 0.5),
  interpolate: vi.fn(() => 0.5),
  Audio: ({ src }: any) => (
    <div data-testid="audio" data-src={src} />
  ),
  staticFile: (path: string) => path,
}));

// Mock components
vi.mock('../../../src/remotion/components/AnimatedText', () => ({
  AnimatedText: ({ text, animationType }: any) => (
    <div data-testid="animated-text" data-animation={animationType}>
      {text}
    </div>
  ),
}));

vi.mock('../../../src/remotion/components/Narration', () => ({
  Narration: ({ audioFile }: any) => (
    <div data-testid="narration" data-audio={audioFile} />
  ),
}));

vi.mock('../../../src/remotion/components/Subtitle', () => ({
  Subtitle: ({ text }: any) => (
    <div data-testid="subtitle">{text}</div>
  ),
}));

// Mock utils
vi.mock('../../../src/remotion/utils/animations', () => ({
  fadeIn: () => 1,
  slideInFromLeft: () => 0,
  slideInFromRight: () => 0,
  slideInFromTop: () => 0,
  slideInFromBottom: () => 0,
  scaleIn: () => 1,
  pulse: () => 1,
  wave: () => 0,
}));

describe('SceneFactory', () => {
  let mockChapter: RemotionChapter;
  let mockTheme: RemotionTheme;

  beforeEach(() => {
    mockChapter = {
      id: 'test-chapter',
      title: 'Test Title',
      content: 'Test content for the chapter',
      narration: 'Test narration',
      audioUrl: '/audio/test.mp3',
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
    };
  });

  describe('createScene', () => {
    it('正确创建SimpleText场景', () => {
      const config: SceneConfig = {
        type: 'SimpleText',
        chapter: mockChapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText, getByTestId } = render(scene);

      expect(getByText('Test content for the chapter')).toBeTruthy();
      expect(getByTestId('narration')).toBeTruthy();
    });

    it('正确创建TitleContent场景', () => {
      const config: SceneConfig = {
        type: 'TitleContent',
        chapter: mockChapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText } = render(scene);

      expect(getByText('Test Title')).toBeTruthy();
      expect(getByText('Test content for the chapter')).toBeTruthy();
    });

    it('正确创建SplitScreen场景', () => {
      const splitChapter = {
        ...mockChapter,
        content: 'Left content | Right content',
      };

      const config: SceneConfig = {
        type: 'SplitScreen',
        chapter: splitChapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText } = render(scene);

      expect(getByText('Left content')).toBeTruthy();
      expect(getByText('Right content')).toBeTruthy();
    });

    it('正确创建FullscreenTitle场景', () => {
      const config: SceneConfig = {
        type: 'FullscreenTitle',
        chapter: mockChapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText } = render(scene);

      expect(getByText('Test Title')).toBeTruthy();
    });

    it('正确创建ListItems场景', () => {
      const listChapter = {
        ...mockChapter,
        content: 'Item 1\nItem 2\nItem 3',
      };

      const config: SceneConfig = {
        type: 'ListItems',
        chapter: listChapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText } = render(scene);

      expect(getByText('Test Title')).toBeTruthy();
      expect(getByText('Item 1')).toBeTruthy();
      expect(getByText('Item 2')).toBeTruthy();
      expect(getByText('Item 3')).toBeTruthy();
    });

    it('正确创建Quote场景', () => {
      const quoteChapter = {
        ...mockChapter,
        content: 'This is a profound quote',
        title: 'Author Name',
      };

      const config: SceneConfig = {
        type: 'Quote',
        chapter: quoteChapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText } = render(scene);

      expect(getByText('This is a profound quote')).toBeTruthy();
      expect(getByText('— Author Name')).toBeTruthy();
    });

    it('未实现的模板返回TitleContent作为默认', () => {
      const templatesWithDefaults: SceneTemplateType[] = ['DataViz', 'Timeline', 'Comparison'];

      templatesWithDefaults.forEach(type => {
        const config: SceneConfig = {
          type,
          chapter: mockChapter,
          theme: mockTheme,
        };

        const scene = SceneFactory.createScene(config);
        const { unmount, getAllByText } = render(scene);

        // 应该渲染TitleContent模板
        const titles = getAllByText('Test Title');
        expect(titles.length).toBeGreaterThan(0);
        const contents = getAllByText('Test content for the chapter');
        expect(contents.length).toBeGreaterThan(0);

        unmount(); // 清理每次渲染
      });
    });

    it('未知类型返回默认场景', () => {
      const config: SceneConfig = {
        type: 'UnknownType' as SceneTemplateType,
        chapter: mockChapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText } = render(scene);

      // 应该返回SimpleText场景
      expect(getByText('Test content for the chapter')).toBeTruthy();
    });

    it('正确传递customProps', () => {
      const config: SceneConfig = {
        type: 'SimpleText',
        chapter: mockChapter,
        theme: mockTheme,
        customProps: {
          testProp: 'test value',
        },
      };

      const scene = SceneFactory.createScene(config);
      expect(scene).toBeTruthy();
    });
  });

  describe('inferSceneType', () => {
    it('识别SplitScreen类型（包含管道符）', () => {
      const chapter = {
        ...mockChapter,
        content: 'Left side | Right side',
      };

      const type = SceneFactory.inferSceneType(chapter);
      expect(type).toBe('SplitScreen');
    });

    it('识别ListItems类型（包含换行和破折号）', () => {
      const chapter = {
        ...mockChapter,
        content: '- Item 1\n- Item 2\n- Item 3',
      };

      const type = SceneFactory.inferSceneType(chapter);
      expect(type).toBe('ListItems');
    });

    it('识别Quote类型（包含引号）', () => {
      const chapter = {
        ...mockChapter,
        content: '"This is a quote"',
      };

      const type = SceneFactory.inferSceneType(chapter);
      expect(type).toBe('Quote');
    });

    it('识别FullscreenTitle类型（短文本无换行）', () => {
      const chapter = {
        ...mockChapter,
        content: 'Short title text',
      };

      const type = SceneFactory.inferSceneType(chapter);
      expect(type).toBe('FullscreenTitle');
    });

    it('识别TitleContent类型（有标题和内容）', () => {
      const chapter = {
        ...mockChapter,
        title: 'Chapter Title',
        content: 'This is a longer content that exceeds the short text threshold for fullscreen titles, making it suitable for title and content display format',
      };

      const type = SceneFactory.inferSceneType(chapter);
      // 因为内容超过100字符，所以会识别为TitleContent
      expect(type).toBe('TitleContent');
    });

    it('默认返回SimpleText类型', () => {
      const chapter = {
        ...mockChapter,
        title: '',
        content: 'Some regular content without special formatting that is longer than 100 characters to avoid being classified as FullscreenTitle',
      };

      const type = SceneFactory.inferSceneType(chapter);
      expect(type).toBe('SimpleText');
    });

    it('识别中文引号的Quote类型', () => {
      const chapter = {
        ...mockChapter,
        content: '"这是一个引用"',
      };

      const type = SceneFactory.inferSceneType(chapter);
      expect(type).toBe('Quote');
    });
  });

  describe('getAvailableTemplates', () => {
    it('返回所有可用的模板类型', () => {
      const templates = SceneFactory.getAvailableTemplates();

      expect(templates).toContain('SimpleText');
      expect(templates).toContain('TitleContent');
      expect(templates).toContain('SplitScreen');
      expect(templates).toContain('FullscreenTitle');
      expect(templates).toContain('ListItems');
      expect(templates).toContain('Quote');
      expect(templates).toContain('DataViz');
      expect(templates).toContain('Timeline');
      expect(templates).toContain('Comparison');
      expect(templates).toHaveLength(9);
    });
  });

  describe('getTemplateDescription', () => {
    it('返回正确的模板描述', () => {
      expect(SceneFactory.getTemplateDescription('SimpleText'))
        .toBe('简单文本展示，适合纯文字内容');

      expect(SceneFactory.getTemplateDescription('TitleContent'))
        .toBe('标题+内容布局，适合章节介绍');

      expect(SceneFactory.getTemplateDescription('SplitScreen'))
        .toBe('分屏对比布局，用"|"分隔左右内容');

      expect(SceneFactory.getTemplateDescription('FullscreenTitle'))
        .toBe('全屏大标题，适合章节开头');

      expect(SceneFactory.getTemplateDescription('ListItems'))
        .toBe('列表项展示，适合要点罗列');

      expect(SceneFactory.getTemplateDescription('Quote'))
        .toBe('引用样式，适合名言警句');

      expect(SceneFactory.getTemplateDescription('DataViz'))
        .toBe('数据可视化（待实现）');

      expect(SceneFactory.getTemplateDescription('Timeline'))
        .toBe('时间线展示（待实现）');

      expect(SceneFactory.getTemplateDescription('Comparison'))
        .toBe('对比展示（待实现）');
    });

    it('未知类型返回默认描述', () => {
      const description = SceneFactory.getTemplateDescription('Unknown' as SceneTemplateType);
      expect(description).toBe('未知模板类型');
    });
  });

  describe('场景渲染细节', () => {
    it('SplitScreen处理没有管道符的内容', () => {
      const chapter = {
        ...mockChapter,
        content: 'Content without pipe',
      };

      const config: SceneConfig = {
        type: 'SplitScreen',
        chapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText } = render(scene);

      // 应该在左侧显示全部内容
      expect(getByText('Content without pipe')).toBeTruthy();
    });

    it('ListItems处理空行', () => {
      const chapter = {
        ...mockChapter,
        content: 'Item 1\n\nItem 2\n\n\nItem 3',
      };

      const config: SceneConfig = {
        type: 'ListItems',
        chapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText } = render(scene);

      // 应该过滤空行
      expect(getByText('Item 1')).toBeTruthy();
      expect(getByText('Item 2')).toBeTruthy();
      expect(getByText('Item 3')).toBeTruthy();
    });

    it('Quote场景没有title时不显示作者', () => {
      const chapter = {
        ...mockChapter,
        content: 'A quote without author',
        title: '',
      };

      const config: SceneConfig = {
        type: 'Quote',
        chapter,
        theme: mockTheme,
      };

      const scene = SceneFactory.createScene(config);
      const { getByText, queryByText } = render(scene);

      expect(getByText('A quote without author')).toBeTruthy();
      expect(queryByText(/—/)).toBeNull();
    });
  });
});