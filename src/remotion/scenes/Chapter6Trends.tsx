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
      color: colors.primary.neonGreen,
      delay: 1,
    },
    {
      icon: Glasses,
      title: '多模态决策支持',
      description: '结合VR/AR，空间化展示多维数据',
      color: colors.accent.cyan,
      delay: 2,
    },
    {
      icon: Users,
      title: '协作式可视化',
      description: '支持团队异步决策讨论和组织学习',
      color: colors.accent.yellow,
      delay: 3,
    },
    {
      icon: Cpu,
      title: '可解释AI的可视化',
      description: '将黑盒模型的决策逻辑可视化展现',
      color: colors.accent.magenta,
      delay: 4,
    },
  ];

  return (
    <AbsoluteFill style={{ background: colors.neutral.black }}>
            <Sequence from={fps * 0} durationInFrames={fps * 6}><Narration audioFile="/audio/narration/ch6-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 6} durationInFrames={fps * 10}><Narration audioFile="/audio/narration/ch6-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 16} durationInFrames={fps * 10}><Narration audioFile="/audio/narration/ch6-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 26} durationInFrames={fps * 15}><Narration audioFile="/audio/narration/ch6-4.mp3" startFrom={0} volume={0.8} /></Sequence><BackgroundParticles count={80} />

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
        <p style={{ ...typography.body, color: colors.secondary.lightGreen, margin: '16px 0 0 0' }}>
          下一代决策可视化系统
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '22%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '88%',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: spacing.md,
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
                  background: colors.neutral.mediumGray,
                  border: `4px solid ${trend.color}`,
                  borderRadius: 20,
                  padding: spacing.lg,
                  boxShadow: `0 0 40px ${trend.color}80, inset 0 0 20px ${trend.color}20`,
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
                    width: 180,
                    height: 180,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${trend.color}20, transparent)`,
                  }}
                />

                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: trend.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: spacing.md,
                    boxShadow: `0 0 40px ${trend.color}`,
                  }}
                >
                  <Icon size={48} color={colors.neutral.white} strokeWidth={2.5} />
                </div>

                <h3
                  style={{
                    ...typography.heading3,
                    fontSize: 32,
                    color: colors.neutral.white,
                    margin: '0 0 12px 0',
                  }}
                >
                  {trend.title}
                </h3>

                <p
                  style={{
                    ...typography.body,
                    fontSize: 24,
                    color: colors.neutral.white,
                    margin: 0,
                    lineHeight: 1.5,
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
          bottom: '3%',
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: spring({ frame: frame - fps * 5, fps, config: springConfig }),
        }}
      >
        <div
          style={{
            background: colors.neutral.mediumGray,
            border: `4px solid ${colors.primary.neonGreen}`,
            borderRadius: 16,
            padding: `${spacing.sm}px ${spacing.lg}px`,
            boxShadow: `0 0 40px ${colors.primary.neonGreen}80, inset 0 0 20px ${colors.primary.neonGreen}20`,
          }}
        >
          <p
            style={{
              fontSize: 28,
              fontWeight: 600,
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
        endFrame={fps * 5.8}
        highlight={['四大未来方向']}
      />

      <Subtitle
        text="AI学习用户习惯，动态调整可视化内容"
        startFrame={fps * 6}
        endFrame={fps * 15.8}
        highlight={['AI学习', '动态调整']}
      />

      <Subtitle
        text="VR/AR技术实现多维数据的空间化展示"
        startFrame={fps * 16}
        endFrame={fps * 25.8}
        highlight={['VR/AR', '空间化']}
      />

      <Subtitle
        text="团队协作和可解释AI让决策过程更透明、更协同"
        startFrame={fps * 26}
        endFrame={fps * 40.8}
        highlight={['团队协作', '可解释AI', '透明', '协同']}
      />
    </AbsoluteFill>
  );
};
