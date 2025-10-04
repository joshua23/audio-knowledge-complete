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
      color: colors.primary.blue,
      delay: 1,
    },
    {
      icon: MousePointer,
      title: '交互性',
      description: '允许探索"如果...会怎样"',
      color: colors.secondary.green,
      delay: 1.5,
    },
    {
      icon: TrendingUp,
      title: '预测性',
      description: '展现行动的后果',
      color: colors.accent.orange,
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
    <AbsoluteFill style={{ background: colors.gradient.darkBlue }}>
      <Sequence from={0} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch7-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 2} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch7-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 4} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch7-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 6} durationInFrames={fps * 3}><Narration audioFile="audio/narration/ch7-4.mp3" startFrom={0} volume={0.8} /></Sequence>
      <BackgroundParticles count={100} />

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
        <p style={{ ...typography.body, color: colors.neutral.gray300, margin: '16px 0 0 0' }}>
          最直接帮助决策的可视化
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '28%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
          display: 'flex',
          justifyContent: 'space-between',
          gap: spacing.lg,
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
                  background: `linear-gradient(135deg, ${feature.color}20, ${feature.color}40)`,
                  border: `4px solid ${feature.color}`,
                  borderRadius: 24,
                  padding: spacing.xl,
                  backdropFilter: 'blur(10px)',
                  boxShadow: `0 8px 40px ${feature.color}60`,
                  textAlign: 'center',
                  height: '100%',
                }}
              >
                <div
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: '50%',
                    background: feature.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: `0 auto ${spacing.lg}px`,
                    boxShadow: `0 0 40px ${feature.color}`,
                  }}
                >
                  <Icon size={72} color={colors.neutral.white} strokeWidth={2.5} />
                </div>

                <h3
                  style={{
                    ...typography.heading2,
                    fontSize: 52,
                    color: colors.neutral.white,
                    margin: '0 0 16px 0',
                  }}
                >
                  {feature.title}
                </h3>

                <p
                  style={{
                    ...typography.body,
                    fontSize: 32,
                    color: colors.neutral.gray200,
                    margin: 0,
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
          top: '58%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '88%',
          opacity: goldenRuleProgress,
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${colors.accent.orange}30, ${colors.accent.red}30)`,
            border: `5px solid ${colors.accent.orange}`,
            borderRadius: 28,
            padding: spacing.xl,
            backdropFilter: 'blur(10px)',
            boxShadow: `0 12px 60px ${colors.accent.orange}${Math.floor(glowIntensity * 100)}`,
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md }}>
            <Award size={64} color={colors.accent.orange} />
            <h3
              style={{
                ...typography.heading2,
                fontSize: 56,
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
              fontSize: 48,
              color: colors.neutral.white,
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            可视化的价值 = 缩短从"看到信息"到"知道怎么做"的距离
          </p>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '8%',
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: finalProgress,
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${colors.primary.blue}40, ${colors.secondary.green}40)`,
            border: `4px solid ${colors.secondary.green}`,
            borderRadius: 24,
            padding: `${spacing.lg}px ${spacing.xxl}px`,
            backdropFilter: 'blur(10px)',
            boxShadow: `0 8px 40px ${colors.secondary.green}60`,
          }}
        >
          <p
            style={{
              ...typography.heading3,
              fontSize: 44,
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
        endFrame={fps * 2}
        highlight={['三大核心特征']}
      />

      <Subtitle
        text="因果性、交互性、预测性缺一不可"
        startFrame={fps * 2}
        endFrame={fps * 4}
        highlight={['因果性', '交互性', '预测性']}
      />

      <Subtitle
        text="黄金法则：缩短从感知到行动的认知距离"
        startFrame={fps * 4}
        endFrame={fps * 6}
        highlight={['黄金法则', '认知距离']}
      />

      <Subtitle
        text="贝叶斯网络和系统动力学是最佳实践"
        startFrame={fps * 6}
        endFrame={fps * 9}
        highlight={['贝叶斯网络', '系统动力学', '最佳实践']}
      />
    </AbsoluteFill>
  );
};
