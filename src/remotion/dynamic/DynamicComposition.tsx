/**
 * DynamicComposition.tsx
 * 动态视频组合器，根据用户数据动态生成完整视频
 *
 * 功能：
 * - 接收 RemotionCompositionProps
 * - 动态生成 Sequence 序列
 * - 组合所有章节场景
 * - 添加背景音乐、Logo等全局元素
 */

import React from 'react';
import { Sequence, useVideoConfig } from 'remotion';
import type { RemotionCompositionProps } from '../../remotion-bridge';
import { BackgroundMusic } from '../components/BackgroundMusic';
import { Logo } from '../components/Logo';
import { DynamicChapter } from './DynamicChapter';
import { colors } from '../design/theme';

interface DynamicCompositionProps extends RemotionCompositionProps {
  // 可选的自定义配置
  showLogo?: boolean;
  enableBackgroundMusic?: boolean;
  customTheme?: {
    primaryColor?: string;
    backgroundColor?: string;
  };
}

/**
 * DynamicComposition 组件
 * 动态生成完整的视频组合
 */
export const DynamicComposition: React.FC<DynamicCompositionProps> = ({
  title,
  chapters,
  totalDurationInFrames,
  backgroundMusic,
  logoUrl,
  theme,
  showLogo = true,
  enableBackgroundMusic = true,
  customTheme,
}) => {
  const { width, height } = useVideoConfig();

  // 合并主题配置
  const finalTheme = {
    ...theme,
    ...customTheme,
  };

  // 背景样式
  const backgroundStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    height,
    background: finalTheme?.backgroundColor || colors.gradient.blackFade,
    zIndex: -1,
  };

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        fontFamily: finalTheme?.fontFamily || 'Inter, system-ui, sans-serif',
      }}
    >
      {/* 背景层 */}
      <div style={backgroundStyle} />

      {/* Logo层 - 始终显示在最上层 */}
      {showLogo && logoUrl && (
        <Sequence
          from={0}
          durationInFrames={totalDurationInFrames}
          name="Logo"
        >
          <Logo size={120} opacity={0.9} />
        </Sequence>
      )}

      {/* 背景音乐层 */}
      {enableBackgroundMusic && backgroundMusic && (
        <Sequence
          from={0}
          durationInFrames={totalDurationInFrames}
          name="Background Music"
        >
          <BackgroundMusic
            src={backgroundMusic}
            volume={0.2}
            loop={true}
          />
        </Sequence>
      )}

      {/* 章节序列 - 动态生成 */}
      {chapters.map((chapter) => (
        <Sequence
          key={chapter.id}
          from={chapter.startFrame}
          durationInFrames={chapter.durationInFrames}
          name={`Chapter: ${chapter.title}`}
        >
          <DynamicChapter
            chapter={chapter}
            theme={finalTheme}
            isFirstChapter={chapter.sequence === 0}
            isLastChapter={chapter.sequence === chapters.length - 1}
          />
        </Sequence>
      ))}

      {/* 标题序列 - 在开头显示主标题 */}
      {title && (
        <Sequence
          from={0}
          durationInFrames={Math.min(180, totalDurationInFrames)} // 3秒或总时长
          name="Title"
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              zIndex: 10,
            }}
          >
            <h1
              style={{
                fontSize: 80,
                fontWeight: 900,
                color: finalTheme?.primaryColor || colors.primary.neonGreen,
                textShadow: `0 0 30px ${finalTheme?.primaryColor || colors.primary.neonGreen}`,
                margin: 0,
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
              }}
            >
              {title}
            </h1>
          </div>
        </Sequence>
      )}

      {/* 结束画面 */}
      {chapters.length > 0 && (
        <Sequence
          from={Math.max(0, totalDurationInFrames - 120)} // 最后2秒
          durationInFrames={120}
          name="Ending"
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              zIndex: 10,
            }}
          >
            <p
              style={{
                fontSize: 48,
                fontWeight: 600,
                color: finalTheme?.textColor || colors.neutral.white,
                margin: 0,
                opacity: 0.9,
              }}
            >
              Thank You
            </p>
          </div>
        </Sequence>
      )}
    </div>
  );
};
export default DynamicComposition;
