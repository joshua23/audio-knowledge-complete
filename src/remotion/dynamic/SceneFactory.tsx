/**
 * SceneFactory.tsx
 * 场景工厂，提供多种场景模板
 *
 * 功能：
 * - 定义场景模板类型
 * - 根据类型创建对应的场景组件
 * - 支持扩展新模板
 */

import React from 'react';
import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import type { RemotionChapter, RemotionTheme } from '../../remotion-bridge';
import { AnimatedText } from '../components/AnimatedText';
import { Narration } from '../components/Narration';
import { colors, typography, spacing } from '../design/theme';
import { fadeIn, slideInFromLeft, slideInFromRight, scaleIn, pulse, wave } from '../utils/animations';

/**
 * 场景模板类型定义
 */
export type SceneTemplateType =
  | 'SimpleText'        // 简单文本
  | 'TitleContent'      // 标题+内容
  | 'SplitScreen'       // 分屏布局
  | 'FullscreenTitle'   // 全屏标题
  | 'ListItems'         // 列表项
  | 'Quote'             // 引用
  | 'DataViz'           // 数据可视化
  | 'Timeline'          // 时间线
  | 'Comparison';       // 对比

/**
 * 场景配置接口
 */
export interface SceneConfig {
  type: SceneTemplateType;
  chapter: RemotionChapter;
  theme?: RemotionTheme;
  customProps?: Record<string, unknown>;
}

/**
 * 场景组件Props基础接口
 */
interface BaseSceneProps {
  chapter: RemotionChapter;
  theme?: RemotionTheme;
}

/**
 * 简单文本场景组件
 */
const SimpleTextScene: React.FC<BaseSceneProps> = ({ chapter, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const opacity = fadeIn(frame, fps, 1);

  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xxl,
        opacity,
      }}
    >
      <AnimatedText
        text={chapter.content}
        fontSize={typography.heading2.fontSize}
        fontWeight={typography.heading2.fontWeight}
        color={theme?.textColor || colors.neutral.white}
        animationType="fadeIn"
        style={{ textAlign: 'center', maxWidth: 900 }}
      />
      {chapter.audioUrl && <Narration audioFile={chapter.audioUrl} />}
    </div>
  );
};

/**
 * 标题+内容场景组件
 */
const TitleContentScene: React.FC<BaseSceneProps> = ({ chapter, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const titleAnimation = scaleIn(frame, fps, 0);
  const contentAnimation = fadeIn(frame, fps * 0.5, 0.8);

  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
      }}
    >
      <div style={{ transform: `scale(${titleAnimation})`, marginBottom: spacing.lg }}>
        <h2
          style={{
            ...typography.heading1,
            color: theme?.primaryColor || colors.primary.neonGreen,
            textShadow: `0 0 30px ${theme?.primaryColor || colors.primary.neonGreen}`,
            textAlign: 'center',
            margin: 0,
          }}
        >
          {chapter.title}
        </h2>
      </div>
      <div style={{ opacity: contentAnimation, maxWidth: 1000 }}>
        <p
          style={{
            ...typography.body,
            color: theme?.textColor || colors.neutral.white,
            textAlign: 'center',
            lineHeight: 1.8,
          }}
        >
          {chapter.content}
        </p>
      </div>
      {chapter.audioUrl && <Narration audioFile={chapter.audioUrl} />}
    </div>
  );
};

/**
 * 分屏布局场景组件
 */
const SplitScreenScene: React.FC<BaseSceneProps> = ({ chapter, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const leftSlide = slideInFromLeft(frame, fps, 300);
  const rightSlide = slideInFromRight(frame, fps, 300);

  const [leftContent, rightContent] = chapter.content.split('|').map(s => s.trim());

  return (
    <div style={{ width, height, display: 'flex' }}>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: spacing.xl,
          background: 'rgba(0, 255, 65, 0.05)',
          transform: `translateX(${leftSlide}px)`,
        }}
      >
        <AnimatedText
          text={leftContent || chapter.content}
          fontSize={typography.heading3.fontSize}
          color={theme?.primaryColor || colors.primary.neonGreen}
          animationType="slideUp"
        />
      </div>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: spacing.xl,
          background: 'rgba(255, 255, 255, 0.02)',
          transform: `translateX(${rightSlide}px)`,
        }}
      >
        <AnimatedText
          text={rightContent || ''}
          fontSize={typography.body.fontSize}
          color={theme?.textColor || colors.neutral.white}
          animationType="fadeIn"
          delay={0.3}
        />
      </div>
      {chapter.audioUrl && <Narration audioFile={chapter.audioUrl} />}
    </div>
  );
};

/**
 * 全屏标题场景组件
 */
const FullscreenTitleScene: React.FC<BaseSceneProps> = ({ chapter, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const scale = scaleIn(frame, fps, 0);
  const glow = pulse(frame, fps, 2);

  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: colors.gradient.darkNeon,
      }}
    >
      <h1
        style={{
          ...typography.title,
          fontSize: typography.title.fontSize * 1.5,
          color: theme?.primaryColor || colors.primary.neonGreen,
          textShadow: `0 0 ${50 * glow}px ${theme?.primaryColor || colors.primary.neonGreen}`,
          transform: `scale(${scale})`,
          textAlign: 'center',
          margin: 0,
        }}
      >
        {chapter.title}
      </h1>
      {chapter.audioUrl && <Narration audioFile={chapter.audioUrl} />}
    </div>
  );
};

/**
 * 列表项场景组件
 */
const ListItemsScene: React.FC<BaseSceneProps> = ({ chapter, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const items = chapter.content.split('\n').filter(item => item.trim());

  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xxl,
      }}
    >
      <h2
        style={{
          ...typography.heading2,
          color: theme?.primaryColor || colors.primary.neonGreen,
          marginBottom: spacing.lg,
        }}
      >
        {chapter.title}
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, maxWidth: 800 }}>
        {items.map((item, index) => {
          const itemProgress = spring({
            frame: frame - index * fps * 0.2,
            fps,
            config: { damping: 100, stiffness: 200 },
          });

          return (
            <li
              key={index}
              style={{
                opacity: itemProgress,
                transform: `translateX(${(1 - itemProgress) * 50}px)`,
                marginBottom: spacing.md,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: theme?.primaryColor || colors.primary.neonGreen,
                  marginRight: spacing.md,
                  boxShadow: `0 0 20px ${theme?.primaryColor || colors.primary.neonGreen}`,
                }}
              />
              <span
                style={{
                  ...typography.body,
                  color: theme?.textColor || colors.neutral.white,
                }}
              >
                {item}
              </span>
            </li>
          );
        })}
      </ul>
      {chapter.audioUrl && <Narration audioFile={chapter.audioUrl} />}
    </div>
  );
};

/**
 * 引用场景组件
 */
const QuoteScene: React.FC<BaseSceneProps> = ({ chapter, theme }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const opacity = fadeIn(frame, fps, 1.5);
  const waveY = wave(frame, fps, 10, 0.5);

  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xxl,
        background: colors.gradient.blackFade,
      }}
    >
      <div
        style={{
          maxWidth: 900,
          textAlign: 'center',
          opacity,
          transform: `translateY(${waveY}px)`,
        }}
      >
        <span
          style={{
            fontSize: 120,
            color: theme?.primaryColor || colors.primary.neonGreen,
            lineHeight: 0,
          }}
        >
          "
        </span>
        <p
          style={{
            ...typography.heading2,
            color: theme?.textColor || colors.neutral.white,
            fontStyle: 'italic',
            margin: `${spacing.md}px 0`,
            lineHeight: 1.6,
          }}
        >
          {chapter.content}
        </p>
        <span
          style={{
            fontSize: 120,
            color: theme?.primaryColor || colors.primary.neonGreen,
            lineHeight: 0,
          }}
        >
          "
        </span>
        {chapter.title && (
          <p
            style={{
              ...typography.caption,
              color: theme?.secondaryColor || colors.secondary.lightGreen,
              marginTop: spacing.lg,
            }}
          >
            — {chapter.title}
          </p>
        )}
      </div>
      {chapter.audioUrl && <Narration audioFile={chapter.audioUrl} />}
    </div>
  );
};

/**
 * 场景工厂类
 */
export class SceneFactory {
  /**
   * 创建场景组件
   * @param config 场景配置
   * @returns React组件
   */
  static createScene(config: SceneConfig): React.ReactElement {
    const { type, chapter, theme, customProps } = config;

    const props: BaseSceneProps = {
      chapter,
      theme,
      ...customProps,
    };

    switch (type) {
      case 'SimpleText':
        return <SimpleTextScene {...props} />;
      case 'TitleContent':
        return <TitleContentScene {...props} />;
      case 'SplitScreen':
        return <SplitScreenScene {...props} />;
      case 'FullscreenTitle':
        return <FullscreenTitleScene {...props} />;
      case 'ListItems':
        return <ListItemsScene {...props} />;
      case 'Quote':
        return <QuoteScene {...props} />;
      case 'DataViz':
      case 'Timeline':
      case 'Comparison':
        // 这些复杂模板可以在未来扩展
        // 目前返回默认的TitleContent模板
        return <TitleContentScene {...props} />;
      default:
        // 默认返回SimpleText场景
        return <SimpleTextScene {...props} />;
    }
  }

  /**
   * 根据章节内容自动推断场景类型
   * @param chapter 章节数据
   * @returns 推荐的场景类型
   */
  static inferSceneType(chapter: RemotionChapter): SceneTemplateType {
    const content = chapter.content.toLowerCase();
    const hasNewlines = chapter.content.includes('\n');
    const hasPipe = chapter.content.includes('|');
    const isShort = chapter.content.length < 100;

    // 推断规则
    if (hasPipe) return 'SplitScreen';
    if (hasNewlines && content.includes('-')) return 'ListItems';
    if (content.includes('"') || content.includes('"')) return 'Quote';
    if (isShort && !hasNewlines) return 'FullscreenTitle';
    if (chapter.title && chapter.content) return 'TitleContent';

    return 'SimpleText';
  }

  /**
   * 获取所有可用的场景模板类型
   * @returns 场景模板类型数组
   */
  static getAvailableTemplates(): SceneTemplateType[] {
    return [
      'SimpleText',
      'TitleContent',
      'SplitScreen',
      'FullscreenTitle',
      'ListItems',
      'Quote',
      'DataViz',
      'Timeline',
      'Comparison',
    ];
  }

  /**
   * 获取场景模板的描述信息
   * @param type 场景类型
   * @returns 描述信息
   */
  static getTemplateDescription(type: SceneTemplateType): string {
    const descriptions: Record<SceneTemplateType, string> = {
      'SimpleText': '简单文本展示，适合纯文字内容',
      'TitleContent': '标题+内容布局，适合章节介绍',
      'SplitScreen': '分屏对比布局，用"|"分隔左右内容',
      'FullscreenTitle': '全屏大标题，适合章节开头',
      'ListItems': '列表项展示，适合要点罗列',
      'Quote': '引用样式，适合名言警句',
      'DataViz': '数据可视化（待实现）',
      'Timeline': '时间线展示（待实现）',
      'Comparison': '对比展示（待实现）',
    };
    return descriptions[type] || '未知模板类型';
  }
}