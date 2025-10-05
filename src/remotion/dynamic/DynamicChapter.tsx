/**
 * DynamicChapter.tsx
 * 动态章节场景组件，渲染单个章节
 *
 * 功能：
 * - 接收章节数据props
 * - 渲染标题和内容
 * - 添加动画效果
 * - 集成旁白音频
 */

import React from 'react';
import { useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';
import type { RemotionChapter, RemotionTheme } from '../../remotion-bridge';
import { AnimatedText } from '../components/AnimatedText';
import { Narration } from '../components/Narration';
import { Subtitle } from '../components/Subtitle';
import { colors, typography } from '../design/theme';
import { fadeIn, slideInFromBottom, scaleIn } from '../utils/animations';

interface DynamicChapterProps {
  chapter: RemotionChapter;
  theme?: RemotionTheme;
  isFirstChapter?: boolean;
  isLastChapter?: boolean;
  showSubtitles?: boolean;
  animationStyle?: 'fade' | 'slide' | 'scale' | 'stagger';
}

/**
 * DynamicChapter 组件
 * 渲染单个章节的内容和动画
 */
export const DynamicChapter: React.FC<DynamicChapterProps> = ({
  chapter,
  theme,
  isFirstChapter = false,
  isLastChapter = false,
  showSubtitles = true,
  animationStyle = 'fade',
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // 计算章节进度
  const progress = interpolate(
    frame,
    [0, fps * 0.5, chapter.durationInFrames - fps * 0.5, chapter.durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // 标题动画
  const titleOpacity = fadeIn(frame, fps, 0.8);
  const titleScale = scaleIn(frame, fps, 0);
  const titleY = slideInFromBottom(frame, fps, 50);

  // 内容动画延迟
  const contentDelay = fps * 0.5; // 0.5秒延迟
  const contentOpacity = spring({
    frame: frame - contentDelay,
    fps,
    config: {
      damping: 100,
      stiffness: 100,
    },
  });

  // 获取动画样式
  const getAnimationType = () => {
    switch (animationStyle) {
      case 'slide':
        return 'slideUp';
      case 'scale':
        return 'scale';
      case 'stagger':
        return 'stagger';
      default:
        return 'fadeIn';
    }
  };

  // 特殊章节样式（第一章和最后一章）
  const getSpecialStyle = (): React.CSSProperties => {
    if (isFirstChapter) {
      return {
        background: `linear-gradient(135deg, ${theme?.backgroundColor || colors.neutral.black} 0%, ${theme?.primaryColor || colors.primary.darkGreen} 100%)`,
      };
    }
    if (isLastChapter) {
      return {
        background: `linear-gradient(135deg, ${theme?.primaryColor || colors.primary.darkGreen} 0%, ${theme?.backgroundColor || colors.neutral.black} 100%)`,
      };
    }
    return {};
  };

  // 分割内容为段落
  const contentParagraphs = chapter.content.split('\n').filter(p => p.trim());
  const narrationParagraphs = chapter.narration.split('\n').filter(p => p.trim());

  return (
    <div
      style={{
        position: 'absolute',
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '80px',
        opacity: progress,
        ...getSpecialStyle(),
      }}
    >
      {/* 章节标题 */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `scale(${titleScale}) translateY(${titleY}px)`,
          marginBottom: 60,
          textAlign: 'center',
        }}
      >
        <h2
          style={{
            ...typography.heading1,
            color: theme?.primaryColor || colors.primary.neonGreen,
            textShadow: `0 0 40px ${theme?.primaryColor || colors.primary.neonGreen}`,
            margin: 0,
          }}
        >
          {chapter.title}
        </h2>
      </div>

      {/* 章节内容 */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          maxWidth: 1200,
          opacity: contentOpacity,
        }}
      >
        {contentParagraphs.map((paragraph, index) => (
          <AnimatedText
            key={index}
            text={paragraph}
            delay={0.5 + index * 0.2}
            fontSize={typography.body.fontSize}
            fontWeight={typography.body.fontWeight}
            color={theme?.textColor || colors.neutral.white}
            animationType={getAnimationType()}
            style={{
              marginBottom: 32,
              textAlign: 'center',
              lineHeight: 1.6,
            }}
          />
        ))}
      </div>

      {/* 旁白音频 */}
      {chapter.audioUrl && (
        <Narration
          audioFile={chapter.audioUrl}
          volume={0.8}
          startFrom={0}
          endAt={chapter.durationInFrames}
        />
      )}

      {/* 字幕显示 */}
      {showSubtitles && narrationParagraphs.length > 0 && (
        <>
          {narrationParagraphs.map((paragraph, index) => {
            const subtitleDuration = chapter.durationInFrames / narrationParagraphs.length;
            const startFrame = index * subtitleDuration;
            const endFrame = (index + 1) * subtitleDuration;

            // 提取关键词高亮（简单示例：提取前3个词）
            const words = paragraph.split(' ');
            const highlights = words.slice(0, Math.min(3, Math.floor(words.length / 3)));

            return (
              <Subtitle
                key={index}
                text={paragraph}
                startFrame={Math.round(startFrame)}
                endFrame={Math.round(endFrame)}
                highlight={highlights}
                position="bottom"
              />
            );
          })}
        </>
      )}

      {/* 章节序号指示器 */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          right: 40,
          opacity: 0.6,
        }}
      >
        <p
          style={{
            fontSize: 24,
            color: theme?.secondaryColor || colors.secondary.lightGreen,
            margin: 0,
            fontWeight: 600,
          }}
        >
          {chapter.sequence + 1} / Chapter
        </p>
      </div>

      {/* 进度条 */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: 4,
          background: 'rgba(255, 255, 255, 0.1)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(frame / chapter.durationInFrames) * 100}%`,
            background: theme?.primaryColor || colors.primary.neonGreen,
            boxShadow: `0 0 10px ${theme?.primaryColor || colors.primary.neonGreen}`,
            transition: 'width 0.1s linear',
          }}
        />
      </div>
    </div>
  );
};