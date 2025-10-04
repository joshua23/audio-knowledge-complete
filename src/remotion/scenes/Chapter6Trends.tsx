import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, Sequence } from 'remotion';
import { colors, typography, spacing } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { springConfig } from '../utils/animations';
import { Brain, Glasses, Users, Cpu } from 'lucide-react';

export const Chapter6Trends: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chapterTitleProgress = spring({ frame, fps, config: springConfig });

  const trends = [
    {
      icon: Brain,
      title: 'AI增强的自适应可视化',
      description: '系统学习用户决策模式，自动调整展示内容',
      color: colors.primary.blue,
      delay: 1,
    },
    {
      icon: Glasses,
      title: '多模态决策支持',
      description: '结合VR/AR，空间化展示多维数据',
      color: colors.secondary.green,
      delay: 2,
    },
    {
      icon: Users,
      title: '协作式可视化',
      description: '支持团队异步决策讨论和组织学习',
      color: colors.accent.orange,
      delay: 3,
    },
    {
      icon: Cpu,
      title: '可解释AI的可视化',
      description: '将黑盒模型的决策逻辑可视化展现',
      color: colors.accent.red,
      delay: 4,
    },
  ];

  return (
    <AbsoluteFill style={{ background: colors.gradient.darkBlue }}>
      <Sequence from={0} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch6-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 2} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch6-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 4} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch6-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 6} durationInFrames={fps * 5}><Narration audioFile="audio/narration/ch6-4.mp3" startFrom={0} volume={0.8} /></Sequence>
      <BackgroundParticles count={80} />

      <div
        style={{
          position: 'absolute',
          top: spacing.xl,
          left: spacing.xl,
          opacity: chapterTitleProgress,
        }}
      >
        <h2 style={{ ...typography.heading1, color: colors.neutral.white, margin: 0 }}>
          前沿趋势与未来方向
        </h2>
        <p style={{ ...typography.body, color: colors.neutral.gray300, margin: '16px 0 0 0' }}>
          下一代决策可视化系统
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '28%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '88%',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: spacing.lg,
        }}
      >
        {trends.map((trend, index) => {
          const trendProgress = spring({
            frame: frame - fps * trend.delay,
            fps,
            config: springConfig,
          });

          const Icon = trend.icon;

          return (
            <div
              key={index}
              style={{
                opacity: trendProgress,
                transform: `scale(${trendProgress})`,
              }}
            >
              <div
                style={{
                  background: `linear-gradient(135deg, ${trend.color}20, ${trend.color}40)`,
                  border: `4px solid ${trend.color}`,
                  borderRadius: 24,
                  padding: spacing.xl,
                  backdropFilter: 'blur(10px)',
                  boxShadow: `0 8px 40px ${trend.color}50`,
                  height: '100%',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: -40,
                    right: -40,
                    width: 200,
                    height: 200,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${trend.color}20, transparent)`,
                  }}
                />

                <div
                  style={{
                    width: 100,
                    height: 100,
                    borderRadius: '50%',
                    background: trend.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: spacing.lg,
                    boxShadow: `0 0 40px ${trend.color}`,
                  }}
                >
                  <Icon size={60} color={colors.neutral.white} strokeWidth={2.5} />
                </div>

                <h3
                  style={{
                    ...typography.heading3,
                    fontSize: 42,
                    color: colors.neutral.white,
                    margin: '0 0 16px 0',
                  }}
                >
                  {trend.title}
                </h3>

                <p
                  style={{
                    ...typography.body,
                    fontSize: 30,
                    color: colors.neutral.gray200,
                    margin: 0,
                    lineHeight: 1.6,
                  }}
                >
                  {trend.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '8%',
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: spring({ frame: frame - fps * 5, fps, config: springConfig }),
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${colors.primary.blue}30, ${colors.accent.orange}30)`,
            border: `3px solid ${colors.primary.blue}`,
            borderRadius: 20,
            padding: `${spacing.md}px ${spacing.xl}px`,
            backdropFilter: 'blur(10px)',
          }}
        >
          <p
            style={{
              ...typography.heading3,
              color: colors.neutral.white,
              margin: 0,
              textAlign: 'center',
            }}
          >
            未来的可视化将更智能、更沉浸、更协作
          </p>
        </div>
      </div>

      <Subtitle
        text="前沿趋势：决策可视化的四大未来方向"
        startFrame={0}
        endFrame={fps * 2}
        highlight={['四大未来方向']}
      />

      <Subtitle
        text="AI学习用户习惯，动态调整可视化内容"
        startFrame={fps * 2}
        endFrame={fps * 4}
        highlight={['AI学习', '动态调整']}
      />

      <Subtitle
        text="VR/AR技术实现多维数据的空间化展示"
        startFrame={fps * 4}
        endFrame={fps * 6}
        highlight={['VR/AR', '空间化']}
      />

      <Subtitle
        text="团队协作式可视化支持异步决策讨论"
        startFrame={fps * 6}
        endFrame={fps * 8}
        highlight={['团队协作', '异步决策']}
      />

      <Subtitle
        text="可解释AI让黑盒算法的决策过程透明化"
        startFrame={fps * 8}
        endFrame={fps * 11}
        highlight={['可解释AI', '透明化']}
      />
    </AbsoluteFill>
  );
};
