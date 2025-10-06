import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Sequence } from 'remotion';
import { colors, typography, spacing } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { AnimatedText } from '../components/AnimatedText';
import { springConfig } from '../utils/animations';
import { ArrowRight, Brain, Eye, Lightbulb, Target } from 'lucide-react';

export const Chapter1Decision: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stages = [
    {
      icon: Eye,
      title: '情境感知',
      subtitle: 'Situation Awareness',
      description: '我在哪里？发生了什么？',
      color: colors.primary.neonGreen,
      delay: 1,
    },
    {
      icon: Brain,
      title: '因果理解',
      subtitle: 'Causal Understanding',
      description: '为什么会这样？',
      color: colors.accent.cyan,
      delay: 2,
    },
    {
      icon: Lightbulb,
      title: '未来推演',
      subtitle: 'Projection',
      description: '如果我做X，会发生什么？',
      color: colors.primary.electricGreen,
      delay: 3,
    },
    {
      icon: Target,
      title: '行动选择',
      subtitle: 'Action Selection',
      description: '我应该做什么？',
      color: colors.accent.yellow,
      delay: 4,
    },
  ];

  const chapterTitleProgress = spring({
    frame: frame,
    fps,
    config: springConfig,
  });

  const insightProgress = spring({
    frame: frame - fps * 5,
    fps,
    config: springConfig,
  });

  return (
    <AbsoluteFill style={{ background: colors.neutral.black }}>
            <Sequence from={fps * 0} durationInFrames={fps * 5}><Narration audioFile="/audio/narration/ch1-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 5} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch1-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 12} durationInFrames={fps * 6}><Narration audioFile="/audio/narration/ch1-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 18} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch1-4.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 25} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch1-5.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 32} durationInFrames={fps * 10}><Narration audioFile="/audio/narration/ch1-6.mp3" startFrom={0} volume={0.8} /></Sequence><BackgroundParticles count={60} />

      <div
        style={{
          position: 'absolute',
          top: spacing.xl,
          left: spacing.xl,
          opacity: chapterTitleProgress,
        }}
      >
        <h2
          style={{
            ...typography.heading1,
            color: colors.neutral.white,
            margin: 0,
          }}
        >
          决策的本质
        </h2>
        <p
          style={{
            ...typography.body,
            color: colors.secondary.lightGreen,
            margin: '16px 0 0 0',
          }}
        >
          预测与选择
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '24%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {stages.map((stage, index) => {
          const stageProgress = spring({
            frame: frame - fps * stage.delay,
            fps,
            config: springConfig,
          });

          const Icon = stage.icon;
          const scale = interpolate(stageProgress, [0, 1], [0.5, 1]);
          const rotate = interpolate(stageProgress, [0, 1], [180, 0]);

          return (
            <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
              <div
                style={{
                  opacity: stageProgress,
                  transform: `scale(${scale}) rotate(${rotate}deg)`,
                }}
              >
                <div
                  style={{
                    width: 240,
                    height: 280,
                    background: colors.neutral.mediumGray,
                    border: `4px solid ${stage.color}`,
                    borderRadius: 16,
                    padding: spacing.sm,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 0 40px ${stage.color}80, inset 0 0 20px ${stage.color}20`,
                  }}
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: '50%',
                      background: stage.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: spacing.sm,
                      boxShadow: `0 0 30px ${stage.color}`,
                    }}
                  >
                    <Icon size={36} color={colors.neutral.white} strokeWidth={2.5} />
                  </div>

                  <h3
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: colors.neutral.white,
                      margin: 0,
                      textAlign: 'center',
                    }}
                  >
                    {stage.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 18,
                      color: colors.secondary.lightGreen,
                      margin: '4px 0',
                      textAlign: 'center',
                      fontWeight: 500,
                    }}
                  >
                    {stage.subtitle}
                  </p>
                  <p
                    style={{
                      fontSize: 22,
                      color: colors.neutral.white,
                      margin: '12px 0 0 0',
                      textAlign: 'center',
                      lineHeight: 1.3,
                      fontWeight: 600,
                    }}
                  >
                    {stage.description}
                  </p>
                </div>
              </div>

              {index < stages.length - 1 && (
                <div
                  style={{
                    opacity: spring({
                      frame: frame - fps * (stage.delay + 0.5),
                      fps,
                      config: springConfig,
                    }),
                    flex: '0 0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 80,
                  }}
                >
                  <ArrowRight size={40} color={colors.secondary.lightGreen} strokeWidth={3} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
          opacity: insightProgress,
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${colors.accent.yellow}20, ${colors.accent.magenta}20)`,
            border: `3px solid ${colors.accent.yellow}`,
            borderRadius: 20,
            padding: spacing.lg,
            backdropFilter: 'blur(10px)',
            boxShadow: `0 8px 32px ${colors.accent.yellow}40`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: spacing.md }}>
            <Lightbulb size={48} color={colors.accent.yellow} />
            <h3
              style={{
                ...typography.heading3,
                color: colors.neutral.white,
                margin: `0 0 0 ${spacing.md}px`,
              }}
            >
              关键洞察
            </h3>
          </div>
          <p
            style={{
              ...typography.subtitle,
              color: colors.neutral.white,
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            大多数可视化停留在阶段1-2（描述性），真正支持决策的可视化必须触达阶段3-4（预测性和规范性）
          </p>
        </div>
      </div>

      <Subtitle
        text="决策的四个阶段：从感知到行动"
        startFrame={0}
        endFrame={fps * 4.8}
        highlight={['四个阶段', '感知', '行动']}
      />

      <Subtitle
        text="第一阶段：情境感知。了解当前状态和环境信息。"
        startFrame={fps * 5}
        endFrame={fps * 11.8}
        highlight={['第一阶段', '情境感知', '当前状态']}
      />

      <Subtitle
        text="第二阶段：因果理解。分析问题的根本原因。"
        startFrame={fps * 12}
        endFrame={fps * 17.8}
        highlight={['第二阶段', '因果理解', '根本原因']}
      />

      <Subtitle
        text="第三阶段：未来推演。预测不同行动可能产生的后果。"
        startFrame={fps * 18}
        endFrame={fps * 24.8}
        highlight={['第三阶段', '未来推演', '预测']}
      />

      <Subtitle
        text="第四阶段：行动选择。做出最优决策并执行。"
        startFrame={fps * 25}
        endFrame={fps * 31.8}
        highlight={['第四阶段', '行动选择', '最优决策']}
      />

      <Subtitle
        text="关键洞察：大多数可视化停留在描述性阶段，真正有效的可视化必须支持预测和行动。"
        startFrame={fps * 32}
        endFrame={fps * 41.8}
        highlight={['关键洞察', '预测和行动']}
      />
    </AbsoluteFill>
  );
};
