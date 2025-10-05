import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Sequence } from 'remotion';
import { colors, typography, spacing } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { springConfig } from '../utils/animations';
import { GitBranch, MousePointer, TrendingUp, Award } from 'lucide-react';

export const Chapter7Conclusion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chapterTitleProgress = spring({ frame, fps, config: springConfig });

  const keyFeatures = [
    {
      icon: GitBranch,
      title: '因果性',
      description: '明确显示变量间的因果关系',
      color: colors.primary.neonGreen,
      delay: 1,
    },
    {
      icon: MousePointer,
      title: '交互性',
      description: '允许探索"如果...会怎样"',
      color: colors.accent.cyan,
      delay: 1.5,
    },
    {
      icon: TrendingUp,
      title: '预测性',
      description: '展现行动的后果',
      color: colors.accent.yellow,
      delay: 2,
    },
  ];

  const goldenRuleProgress = spring({
    frame: frame - fps * 3,
    fps,
    config: springConfig,
  });

  const finalProgress = spring({
    frame: frame - fps * 4.5,
    fps,
    config: springConfig,
  });

  const glowIntensity = interpolate(
    Math.sin((frame / fps) * Math.PI * 2),
    [-1, 1],
    [0.6, 1]
  );

  return (
    <AbsoluteFill style={{ background: colors.neutral.black }}>
            <Sequence from={fps * 0} durationInFrames={fps * 6}><Narration audioFile="/audio/narration/ch7-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 6} durationInFrames={fps * 14}><Narration audioFile="/audio/narration/ch7-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 20} durationInFrames={fps * 8}><Narration audioFile="/audio/narration/ch7-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 28} durationInFrames={fps * 8}><Narration audioFile="/audio/narration/ch7-4.mp3" startFrom={0} volume={0.8} /></Sequence><BackgroundParticles count={100} />

      <div
        style={{
          position: 'absolute',
          top: spacing.xl,
          left: spacing.xl,
          opacity: chapterTitleProgress,
        }}
      >
        <h2 style={{ ...typography.heading1, color: colors.neutral.white, margin: 0 }}>
          核心结论
        </h2>
        <p style={{ ...typography.body, color: colors.secondary.lightGreen, margin: '16px 0 0 0' }}>
          最直接帮助决策的可视化
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '22%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
          display: 'flex',
          justifyContent: 'space-between',
          gap: spacing.md,
        }}
      >
        {keyFeatures.map((feature, index) => {
          const featureProgress = spring({
            frame: frame - fps * feature.delay,
            fps,
            config: springConfig,
          });

          const Icon = feature.icon;

          return (
            <div
              key={index}
              style={{
                flex: 1,
                opacity: featureProgress,
                transform: `translateY(${(1 - featureProgress) * 50}px) scale(${featureProgress})`,
              }}
            >
              <div
                style={{
                  background: colors.neutral.mediumGray,
                  border: `4px solid ${feature.color}`,
                  borderRadius: 16,
                  padding: spacing.md,
                  boxShadow: `0 0 40px ${feature.color}80, inset 0 0 20px ${feature.color}20`,
                  textAlign: 'center',
                  height: '100%',
                }}
              >
                <div
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: '50%',
                    background: feature.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: `0 auto ${spacing.sm}px`,
                    boxShadow: `0 0 40px ${feature.color}`,
                  }}
                >
                  <Icon size={42} color={colors.neutral.white} strokeWidth={2.5} />
                </div>

                <h3
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: colors.neutral.white,
                    margin: '0 0 8px 0',
                  }}
                >
                  {feature.title}
                </h3>

                <p
                  style={{
                    fontSize: 22,
                    color: colors.neutral.white,
                    margin: 0,
                    lineHeight: 1.3,
                    fontWeight: 600,
                  }}
                >
                  {feature.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          top: '52%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '88%',
          opacity: goldenRuleProgress,
        }}
      >
        <div
          style={{
            background: colors.neutral.mediumGray,
            border: `4px solid ${colors.accent.yellow}`,
            borderRadius: 20,
            padding: spacing.lg,
            boxShadow: `0 0 60px ${colors.accent.yellow}${Math.floor(glowIntensity * 100)}, inset 0 0 20px ${colors.accent.yellow}20`,
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
            <Award size={48} color={colors.accent.yellow} />
            <h3
              style={{
                ...typography.heading2,
                fontSize: 42,
                color: colors.neutral.white,
                margin: `0 0 0 ${spacing.md}px`,
              }}
            >
              黄金法则
            </h3>
          </div>
          <p
            style={{
              ...typography.heading3,
              fontSize: 36,
              color: colors.neutral.white,
              margin: 0,
              lineHeight: 1.4,
            }}
          >
            可视化的价值 = 缩短从"看到信息"到"知道怎么做"的距离
          </p>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '3%',
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: finalProgress,
        }}
      >
        <div
          style={{
            background: colors.neutral.mediumGray,
            border: `4px solid ${colors.accent.cyan}`,
            borderRadius: 16,
            padding: `${spacing.md}px ${spacing.xl}px`,
            boxShadow: `0 0 40px ${colors.accent.cyan}80, inset 0 0 20px ${colors.accent.cyan}20`,
          }}
        >
          <p
            style={{
              fontSize: 32,
              fontWeight: 600,
              color: colors.neutral.white,
              margin: 0,
              textAlign: 'center',
            }}
          >
            贝叶斯网络 · 系统动力学 · 交互式因果模拟
          </p>
        </div>
      </div>

      <Subtitle
        text="最直接帮助决策的可视化：三大核心特征"
        startFrame={0}
        endFrame={fps * 5.8}
        highlight={['三大核心特征']}
      />

      <Subtitle
        text="因果性、交互性、预测性缺一不可"
        startFrame={fps * 6}
        endFrame={fps * 19.8}
        highlight={['因果性', '交互性', '预测性']}
      />

      <Subtitle
        text="黄金法则：缩短从感知到行动的认知距离"
        startFrame={fps * 20}
        endFrame={fps * 27.8}
        highlight={['黄金法则', '认知距离']}
      />

      <Subtitle
        text="贝叶斯网络和系统动力学是最佳实践"
        startFrame={fps * 28}
        endFrame={fps * 35.8}
        highlight={['贝叶斯网络', '系统动力学', '最佳实践']}
      />
    </AbsoluteFill>
  );
};
