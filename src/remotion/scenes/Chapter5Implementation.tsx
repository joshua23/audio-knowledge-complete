import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Sequence } from 'remotion';
import { colors, typography, spacing } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { springConfig } from '../utils/animations';
import { CheckCircle2, TrendingUp } from 'lucide-react';

export const Chapter5Implementation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chapterTitleProgress = spring({ frame, fps, config: springConfig });

  const phases = [
    { stage: '阶段1', title: '描述性基础', duration: '1-3个月', color: colors.primary.neonGreen, delay: 1 },
    { stage: '阶段2', title: '诊断性增强', duration: '3-6个月', color: colors.accent.cyan, delay: 2 },
    { stage: '阶段3', title: '预测性突破', duration: '6-12个月', color: colors.accent.yellow, delay: 3 },
    { stage: '阶段4', title: '规范性飞跃', duration: '12-24个月', color: colors.accent.magenta, delay: 4 },
  ];

  return (
    <AbsoluteFill style={{ background: colors.neutral.black }}>
            <Sequence from={fps * 0} durationInFrames={fps * 5}><Narration audioFile="/audio/narration/ch5-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 5} durationInFrames={fps * 9}><Narration audioFile="/audio/narration/ch5-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 14} durationInFrames={fps * 8}><Narration audioFile="/audio/narration/ch5-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 22} durationInFrames={fps * 9}><Narration audioFile="/audio/narration/ch5-4.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 31} durationInFrames={fps * 14}><Narration audioFile="/audio/narration/ch5-5.mp3" startFrom={0} volume={0.8} /></Sequence><BackgroundParticles count={60} />

      <div
        style={{
          position: 'absolute',
          top: spacing.xl,
          left: spacing.xl,
          opacity: chapterTitleProgress,
        }}
      >
        <h2 style={{ ...typography.heading1, color: colors.neutral.white, margin: 0 }}>
          实施建议框架
        </h2>
        <p style={{ ...typography.body, color: colors.secondary.lightGreen, margin: '16px 0 0 0' }}>
          构建高效决策可视化系统
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '28%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
        }}
      >
        <svg width="1600" height="280">
          <line
            x1="100"
            y1="100"
            x2="1500"
            y2="100"
            stroke={colors.neutral.mediumGray}
            strokeWidth="4"
            strokeDasharray="8,8"
          />

          {phases.map((phase, index) => {
            const phaseProgress = spring({
              frame: frame - fps * phase.delay,
              fps,
              config: springConfig,
            });

            const x = 200 + index * 350;
            const checkProgress = spring({
              frame: frame - fps * (phase.delay + 0.5),
              fps,
              config: springConfig,
            });

            return (
              <g key={index} opacity={phaseProgress}>
                <circle
                  cx={x}
                  cy="100"
                  r="50"
                  fill={phase.color}
                  filter="drop-shadow(0 0 20px rgba(37, 99, 235, 0.6))"
                />
                <text
                  x={x}
                  y="100"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={colors.neutral.white}
                  fontSize="28"
                  fontWeight="900"
                >
                  {index + 1}
                </text>

                {checkProgress > 0 && (
                  <g opacity={checkProgress}>
                    <circle cx={x + 38} cy="62" r="18" fill={colors.accent.cyan} />
                    <CheckCircle2
                      x={x + 23}
                      y="47"
                      size={30}
                      color={colors.neutral.white}
                      strokeWidth={3}
                    />
                  </g>
                )}

                <text
                  x={x}
                  y="175"
                  textAnchor="middle"
                  fill={phase.color}
                  fontSize="22"
                  fontWeight="800"
                >
                  {phase.stage}
                </text>
                <text
                  x={x}
                  y="205"
                  textAnchor="middle"
                  fill={colors.neutral.white}
                  fontSize="26"
                  fontWeight="700"
                >
                  {phase.title}
                </text>
                <text
                  x={x}
                  y="235"
                  textAnchor="middle"
                  fill={colors.secondary.lightGreen}
                  fontSize="20"
                  fontWeight="600"
                >
                  {phase.duration}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
          opacity: spring({ frame: frame - fps * 5, fps, config: springConfig }),
        }}
      >
        <div
          style={{
            background: colors.neutral.mediumGray,
            border: `4px solid ${colors.accent.cyan}`,
            borderRadius: 20,
            padding: spacing.lg,
            boxShadow: `0 0 40px ${colors.accent.cyan}80, inset 0 0 20px ${colors.accent.cyan}20`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <TrendingUp size={40} color={colors.accent.cyan} />
            <h3
              style={{
                ...typography.heading3,
                color: colors.neutral.white,
                margin: `0 0 0 ${spacing.md}px`,
              }}
            >
              评估指标
            </h3>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: spacing.md }}>
            <div style={{ flex: 1, marginRight: spacing.lg }}>
              <p
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: colors.secondary.lightGreen,
                  margin: '0 0 12px 0',
                }}
              >
                定量指标：
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.white, margin: '4px 0' }}>
                • 决策时间缩短率
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.white, margin: '4px 0' }}>
                • 决策质量准确度
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.white, margin: '4px 0' }}>
                • 推荐采纳率
              </p>
            </div>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: colors.secondary.lightGreen,
                  margin: '0 0 12px 0',
                }}
              >
                定性指标：
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.white, margin: '4px 0' }}>
                • 用户认知负荷
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.white, margin: '4px 0' }}>
                • 系统信任度
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.white, margin: '4px 0' }}>
                • 整体满意度
              </p>
            </div>
          </div>
        </div>
      </div>

      <Subtitle
        text="四阶段实施路线图：从基础到飞跃"
        startFrame={0}
        endFrame={fps * 4.8}
        highlight={['四阶段', '路线图']}
      />

      <Subtitle
        text="阶段1：建立数据基础和基础图表库（1-3个月）"
        startFrame={fps * 5}
        endFrame={fps * 13.8}
        highlight={['阶段1', '数据基础']}
      />

      <Subtitle
        text="阶段2：引入异常检测和智能标注（3-6个月）"
        startFrame={fps * 14}
        endFrame={fps * 21.8}
        highlight={['阶段2', '异常检测']}
      />

      <Subtitle
        text="阶段3：构建因果推断模型和交互模拟（6-12个月）"
        startFrame={fps * 22}
        endFrame={fps * 30.8}
        highlight={['阶段3', '因果推断']}
      />

      <Subtitle
        text="阶段4：整合优化算法和自动推荐（12-24个月）"
        startFrame={fps * 31}
        endFrame={fps * 44.8}
        highlight={['阶段4', '自动推荐']}
      />
    </AbsoluteFill>
  );
};
