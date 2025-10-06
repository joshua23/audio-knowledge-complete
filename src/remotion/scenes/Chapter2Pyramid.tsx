import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Sequence } from 'remotion';
import { colors, typography, spacing } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { springConfig } from '../utils/animations';
import { BarChart3, Activity, TrendingUp, Sparkles, Clock } from 'lucide-react';

export const Chapter2Pyramid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const levels = [
    {
      number: 4,
      title: '规范性可视化',
      subtitle: 'Prescriptive',
      description: '直接建议"你应该做什么"',
      example: '优化结果、推荐系统、自动化决策',
      color: colors.accent.magenta,
      icon: Sparkles,
      efficiency: '最高效能',
      delay: 1,
      height: 140,
      width: 500,
    },
    {
      number: 3,
      title: '预测性可视化',
      subtitle: 'Predictive',
      description: '展现"如果-那么"关系',
      example: '情景模拟、敏感性分析、决策树',
      color: colors.accent.yellow,
      icon: TrendingUp,
      efficiency: '高效能',
      delay: 2.5,
      height: 150,
      width: 650,
    },
    {
      number: 2,
      title: '诊断性可视化',
      subtitle: 'Diagnostic',
      description: '告诉你"问题在哪"',
      example: '热力图、异常检测、对比分析',
      color: colors.accent.cyan,
      icon: Activity,
      efficiency: '中等效能',
      delay: 4,
      height: 160,
      width: 850,
    },
    {
      number: 1,
      title: '描述性可视化',
      subtitle: 'Descriptive',
      description: '仅展示数据本身',
      example: '柱状图、饼图、折线图',
      color: colors.primary.neonGreen,
      icon: BarChart3,
      efficiency: '最低效能',
      delay: 5.5,
      height: 170,
      width: 1000,
    },
  ];

  const chapterTitleProgress = spring({
    frame,
    fps,
    config: springConfig,
  });

  const decisionTimeProgress = spring({
    frame: frame - fps * 7,
    fps,
    config: springConfig,
  });

  return (
    <AbsoluteFill style={{ background: colors.neutral.black }}>
            <Sequence from={fps * 0} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch2-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 7} durationInFrames={fps * 8}><Narration audioFile="/audio/narration/ch2-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 15} durationInFrames={fps * 9}><Narration audioFile="/audio/narration/ch2-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 24} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch2-4.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 31} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch2-5.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 38} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch2-6.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 45} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch2-7.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 52} durationInFrames={fps * 7}><Narration audioFile="/audio/narration/ch2-8.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 59} durationInFrames={fps * 8}><Narration audioFile="/audio/narration/ch2-9.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 67} durationInFrames={fps * 11}><Narration audioFile="/audio/narration/ch2-10.mp3" startFrom={0} volume={0.8} /></Sequence><BackgroundParticles count={60} />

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
          可视化决策效能金字塔
        </h2>
        <p
          style={{
            ...typography.body,
            color: colors.secondary.lightGreen,
            margin: '16px 0 0 0',
          }}
        >
          从描述到规范：认知负荷递减，决策效率递增
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '22%',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {levels.map((level, index) => {
          const levelProgress = spring({
            frame: frame - fps * level.delay,
            fps,
            config: springConfig,
          });

          const Icon = level.icon;

          return (
            <div
              key={index}
              style={{
                opacity: levelProgress,
                transform: `translateY(${(1 - levelProgress) * 30}px) scale(${levelProgress})`,
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  width: level.width,
                  height: level.height,
                  background: colors.neutral.mediumGray,
                  border: `4px solid ${level.color}`,
                  borderRadius: 20,
                  padding: `${spacing.sm}px ${spacing.md}px`,
                  boxShadow: `0 0 40px ${level.color}80, inset 0 0 20px ${level.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: spacing.sm,
                    right: spacing.sm,
                    backgroundColor: level.color,
                    borderRadius: 12,
                    padding: '8px 16px',
                    fontSize: 24,
                    fontWeight: 700,
                    color: colors.neutral.white,
                  }}
                >
                  Level {level.number}
                </div>

                <div
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: '50%',
                    background: level.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: spacing.md,
                    boxShadow: `0 0 30px ${level.color}`,
                    flexShrink: 0,
                  }}
                >
                  <Icon size={40} color={colors.neutral.white} strokeWidth={2.5} />
                </div>

                <div style={{ flex: 1 }}>
                  <h3
                    style={{
                      fontSize: 32,
                      fontWeight: 700,
                      color: colors.neutral.white,
                      margin: 0,
                    }}
                  >
                    {level.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 16,
                      color: colors.secondary.lightGreen,
                      margin: '2px 0 4px 0',
                      fontWeight: 600,
                    }}
                  >
                    {level.subtitle} · {level.efficiency}
                  </p>
                  <p
                    style={{
                      fontSize: 22,
                      color: colors.neutral.white,
                      margin: '0 0 4px 0',
                    }}
                  >
                    {level.description}
                  </p>
                  <p
                    style={{
                      fontSize: 16,
                      color: colors.secondary.lightGreen,
                      margin: 0,
                      fontStyle: 'italic',
                      lineHeight: 1.3,
                      wordBreak: 'keep-all',
                      fontWeight: 600,
                    }}
                  >
                    {level.example}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: spacing.lg,
          left: spacing.xl,
          opacity: decisionTimeProgress,
          display: 'flex',
          alignItems: 'center',
          background: colors.neutral.mediumGray,
          borderRadius: 16,
          padding: spacing.md,
          border: `4px solid ${colors.accent.yellow}`,
          boxShadow: `0 0 40px ${colors.accent.yellow}80, inset 0 0 20px ${colors.accent.yellow}20`,
        }}
      >
        <Clock size={40} color={colors.accent.yellow} />
        <div style={{ marginLeft: spacing.md }}>
          <p
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: colors.secondary.lightGreen,
              margin: 0,
            }}
          >
            决策时间对比
          </p>
          <p
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: colors.neutral.white,
              margin: '8px 0 0 0',
            }}
          >
            Level 1: 30-60分钟 → Level 4: 2-5分钟
          </p>
        </div>
      </div>

      <Subtitle
        text="可视化的决策效能金字塔：从低效到高效的四个层级"
        startFrame={0}
        endFrame={fps * 6.8}
        highlight={['效能金字塔', '四个层级']}
      />

      <Subtitle
        text="Level 1：描述性可视化。用户需要自己完成全部认知链条。"
        startFrame={fps * 7}
        endFrame={fps * 14.8}
        highlight={['描述性可视化', '全部认知链条']}
      />

      <Subtitle
        text="柱状图和饼图只展示数据本身，决策者需要自己分析原因、推测后果。"
        startFrame={fps * 15}
        endFrame={fps * 23.8}
        highlight={['只展示数据本身', '自己分析原因']}
      />

      <Subtitle
        text="Level 2：诊断性可视化。自动标注需要注意的地方。"
        startFrame={fps * 24}
        endFrame={fps * 30.8}
        highlight={['诊断性可视化', '自动标注']}
      />

      <Subtitle
        text="热力图可以高亮问题区域，但仍然需要用户自己设计解决方案。"
        startFrame={fps * 31}
        endFrame={fps * 37.8}
        highlight={['高亮问题区域', '用户自己设计']}
      />

      <Subtitle
        text="Level 3：预测性可视化。展现不同行动的后果。"
        startFrame={fps * 38}
        endFrame={fps * 44.8}
        highlight={['预测性可视化', '行动后果']}
      />

      <Subtitle
        text="交互式模拟器让用户能够探索如果我这样做会发生什么的关系。"
        startFrame={fps * 45}
        endFrame={fps * 51.8}
        highlight={['交互式模拟器', '如果我这样做']}
      />

      <Subtitle
        text="Level 4：规范性可视化。直接推荐最优行动方案。"
        startFrame={fps * 52}
        endFrame={fps * 58.8}
        highlight={['规范性可视化', '最优行动方案']}
      />

      <Subtitle
        text="AI驱动的推荐系统，决策者只需要确认或微调，大幅缩短决策时间。"
        startFrame={fps * 59}
        endFrame={fps * 66.8}
        highlight={['AI驱动', '确认或微调']}
      />

      <Subtitle
        text="层级越高，用户的认知负荷越低，决策速度越快。从60分钟缩短到5分钟，效率提升10倍以上。"
        startFrame={fps * 67}
        endFrame={fps * 77.8}
        highlight={['认知负荷越低', '效率提升10倍']}
      />
    </AbsoluteFill>
  );
};
