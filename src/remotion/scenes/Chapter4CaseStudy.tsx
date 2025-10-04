import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, Sequence } from 'remotion';
import { colors, typography, spacing } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { springConfig } from '../utils/animations';
import { BarChart3, Sliders, Sparkles, Clock } from 'lucide-react';

export const Chapter4CaseStudy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chapterTitleProgress = spring({ frame, fps, config: springConfig });

  const approaches = [
    {
      letter: 'A',
      title: '描述性仪表盘',
      icon: BarChart3,
      features: ['近30天销量趋势', '各品类占比', '竞争对手价格'],
      userThinking: ['销量下降原因？', '降价带来多少销量？', '竞争对手会跟进吗？'],
      decisionTime: '30-60分钟',
      color: colors.primary.blue,
      delay: 1,
    },
    {
      letter: 'B',
      title: '预测性模拟器',
      icon: Sliders,
      features: ['交互式价格调整', '实时预测曲线', '敏感性分析'],
      userThinking: ['直接看到降价后果', '快速尝试多个方案'],
      decisionTime: '5-10分钟',
      color: colors.secondary.green,
      delay: 2,
    },
    {
      letter: 'C',
      title: '规范性推荐',
      icon: Sparkles,
      features: ['AI推荐方案', '历史效果分布', '风险提示'],
      userThinking: ['推荐是否合理？', '特殊情况考虑？'],
      decisionTime: '2-5分钟',
      color: colors.accent.orange,
      delay: 3,
    },
  ];

  return (
    <AbsoluteFill style={{ background: colors.gradient.darkBlue }}>
      <Sequence from={0} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch4-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 2} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch4-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 4} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch4-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 6} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch4-4.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 8} durationInFrames={fps * 3}><Narration audioFile="audio/narration/ch4-5.mp3" startFrom={0} volume={0.8} /></Sequence>
      <BackgroundParticles count={60} />

      <div
        style={{
          position: 'absolute',
          top: spacing.xl,
          left: spacing.xl,
          opacity: chapterTitleProgress,
        }}
      >
        <h2 style={{ ...typography.heading1, color: colors.neutral.white, margin: 0 }}>
          案例研究
        </h2>
        <p style={{ ...typography.body, color: colors.neutral.gray300, margin: '16px 0 0 0' }}>
          电商平台降价促销决策对比
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          display: 'flex',
          justifyContent: 'space-between',
          gap: spacing.md,
        }}
      >
        {approaches.map((approach, index) => {
          const progress = spring({
            frame: frame - fps * approach.delay,
            fps,
            config: springConfig,
          });

          const Icon = approach.icon;

          return (
            <div
              key={index}
              style={{
                flex: 1,
                opacity: progress,
                transform: `translateY(${(1 - progress) * 50}px) scale(${progress})`,
              }}
            >
              <div
                style={{
                  background: `linear-gradient(135deg, ${approach.color}20, ${approach.color}40)`,
                  border: `4px solid ${approach.color}`,
                  borderRadius: 20,
                  padding: spacing.lg,
                  backdropFilter: 'blur(10px)',
                  boxShadow: `0 8px 32px ${approach.color}40`,
                  height: '100%',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: spacing.md,
                  }}
                >
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      background: approach.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: spacing.md,
                      boxShadow: `0 0 30px ${approach.color}`,
                    }}
                  >
                    <Icon size={48} color={colors.neutral.white} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: approach.color,
                        marginBottom: 4,
                      }}
                    >
                      方案 {approach.letter}
                    </div>
                    <h3
                      style={{
                        ...typography.heading3,
                        fontSize: 36,
                        color: colors.neutral.white,
                        margin: 0,
                      }}
                    >
                      {approach.title}
                    </h3>
                  </div>
                </div>

                <div style={{ marginBottom: spacing.md }}>
                  <p
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: colors.neutral.gray300,
                      marginBottom: 8,
                    }}
                  >
                    展示内容：
                  </p>
                  {approach.features.map((feature, idx) => (
                    <p
                      key={idx}
                      style={{
                        fontSize: 24,
                        color: colors.neutral.gray200,
                        margin: '4px 0',
                        paddingLeft: 12,
                      }}
                    >
                      • {feature}
                    </p>
                  ))}
                </div>

                <div style={{ marginBottom: spacing.md }}>
                  <p
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: colors.neutral.gray300,
                      marginBottom: 8,
                    }}
                  >
                    用户思考：
                  </p>
                  {approach.userThinking.map((thought, idx) => (
                    <p
                      key={idx}
                      style={{
                        fontSize: 24,
                        color: colors.neutral.gray200,
                        margin: '4px 0',
                        paddingLeft: 12,
                        fontStyle: 'italic',
                      }}
                    >
                      → {thought}
                    </p>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                    borderRadius: 12,
                    padding: spacing.sm,
                  }}
                >
                  <Clock size={32} color={approach.color} />
                  <div style={{ marginLeft: spacing.sm }}>
                    <p style={{ fontSize: 20, color: colors.neutral.gray400, margin: 0 }}>
                      决策时间
                    </p>
                    <p
                      style={{
                        fontSize: 28,
                        fontWeight: 700,
                        color: colors.neutral.white,
                        margin: 0,
                      }}
                    >
                      {approach.decisionTime}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Subtitle
        text="电商降价决策：三种可视化方案对比"
        startFrame={0}
        endFrame={fps * 2}
        highlight={['三种方案']}
      />

      <Subtitle
        text="方案A：传统仪表盘，用户需要大量人工分析"
        startFrame={fps * 2}
        endFrame={fps * 4}
        highlight={['方案A', '人工分析']}
      />

      <Subtitle
        text="方案B：交互模拟器，直接看到行动后果"
        startFrame={fps * 4}
        endFrame={fps * 6}
        highlight={['方案B', '行动后果']}
      />

      <Subtitle
        text="方案C：AI推荐系统，直接给出最优方案"
        startFrame={fps * 6}
        endFrame={fps * 8}
        highlight={['方案C', '最优方案']}
      />

      <Subtitle
        text="决策时间从60分钟缩短到5分钟，效率提升10倍"
        startFrame={fps * 8}
        endFrame={fps * 11}
        highlight={['60分钟', '5分钟', '效率提升10倍']}
      />
    </AbsoluteFill>
  );
};
