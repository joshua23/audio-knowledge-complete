import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Sequence } from 'remotion';
import { colors, typography, spacing } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { springConfig } from '../utils/animations';
import { Book, Code, Lightbulb } from 'lucide-react';

export const EndingCredits: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = spring({ frame, fps, config: springConfig });

  const sections = [
    {
      icon: Book,
      title: '学术基础',
      items: [
        'Pearl, J. (2009). Causality: Models, Reasoning and Inference',
        'Kahneman, D. (2011). Thinking, Fast and Slow',
        'Few, S. (2012). Information Dashboard Design',
      ],
      color: colors.primary.neonGreen,
      delay: 1,
    },
    {
      icon: Code,
      title: '工具与框架',
      items: [
        'DoWhy (Microsoft) - 因果推断',
        'Vensim - 系统动力学',
        'D3.js, Plotly - 交互式可视化',
      ],
      color: colors.accent.cyan,
      delay: 2,
    },
    {
      icon: Lightbulb,
      title: '核心启示',
      items: [
        '描述 → 诊断 → 预测 → 规范',
        '因果关系是决策的核心',
        '缩短认知到行动的路径',
      ],
      color: colors.primary.electricGreen,
      delay: 3,
    },
  ];

  const finalProgress = spring({
    frame: frame - fps * 4.5,
    fps,
    config: springConfig,
  });

  return (
    <AbsoluteFill style={{ background: colors.neutral.black }}>
      <Narration audioFile="/audio/narration/ending-1.mp3" startFrom={0} volume={0.8} />
      <BackgroundParticles count={120} />

      <div
        style={{
          position: 'absolute',
          top: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          opacity: titleProgress,
        }}
      >
        <h1
          style={{
            ...typography.title,
            fontSize: 100,
            color: colors.neutral.white,
            margin: 0,
            textShadow: `0 0 60px ${colors.primary.neonGreen}`,
          }}
        >
          可视化决策效能论
        </h1>
        <p
          style={{
            ...typography.heading3,
            color: colors.primary.neonGreen,
            margin: '24px 0 0 0',
            textShadow: `0 0 30px ${colors.primary.neonGreen}`,
          }}
        >
          从认知到行动的最短路径
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '35%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
          display: 'flex',
          justifyContent: 'space-between',
          gap: spacing.lg,
        }}
      >
        {sections.map((section, index) => {
          const sectionProgress = spring({
            frame: frame - fps * section.delay,
            fps,
            config: springConfig,
          });

          const Icon = section.icon;

          return (
            <div
              key={index}
              style={{
                flex: 1,
                opacity: sectionProgress,
                transform: `translateY(${(1 - sectionProgress) * 50}px)`,
              }}
            >
              <div
                style={{
                  background: colors.neutral.mediumGray,
                  border: `3px solid ${section.color}`,
                  borderRadius: 16,
                  padding: spacing.lg,
                  boxShadow: `0 0 40px ${section.color}60`,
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
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      background: section.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: spacing.md,
                      boxShadow: `0 0 20px ${section.color}`,
                    }}
                  >
                    <Icon size={36} color={colors.neutral.white} strokeWidth={2.5} />
                  </div>
                  <h3
                    style={{
                      ...typography.heading3,
                      fontSize: 36,
                      color: colors.neutral.white,
                      margin: 0,
                    }}
                  >
                    {section.title}
                  </h3>
                </div>

                {section.items.map((item, idx) => (
                  <p
                    key={idx}
                    style={{
                      fontSize: 22,
                      color: colors.neutral.white,
                      margin: '12px 0',
                      paddingLeft: 12,
                      lineHeight: 1.5,
                      fontWeight: 400,
                    }}
                  >
                    • {item}
                  </p>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '12%',
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          opacity: finalProgress,
        }}
      >
        <p
          style={{
            ...typography.heading2,
            fontSize: 52,
            color: colors.neutral.white,
            margin: 0,
            textShadow: `0 0 40px ${colors.primary.neonGreen}`,
          }}
        >
          感谢观看
        </p>
        <p
          style={{
            ...typography.body,
            fontSize: 32,
            color: colors.secondary.lightGreen,
            margin: '16px 0 0 0',
          }}
        >
          让每一个决策都有数据的支持，让每一个可视化都能指引行动
        </p>
      </div>

      <Subtitle
        text="让每一个决策都有数据支持，让每一个可视化都能指引行动"
        startFrame={0}
        endFrame={fps * 7.5}
        highlight={['数据支持', '指引行动']}
      />
    </AbsoluteFill>
  );
};
