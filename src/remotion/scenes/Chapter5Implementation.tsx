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
    { stage: '阶段1', title: '描述性基础', duration: '1-3个月', color: colors.primary.blue, delay: 1 },
    { stage: '阶段2', title: '诊断性增强', duration: '3-6个月', color: colors.secondary.green, delay: 2 },
    { stage: '阶段3', title: '预测性突破', duration: '6-12个月', color: colors.accent.orange, delay: 3 },
    { stage: '阶段4', title: '规范性飞跃', duration: '12-24个月', color: colors.accent.red, delay: 4 },
  ];

  return (
    <AbsoluteFill style={{ background: colors.gradient.darkBlue }}>
      <Sequence from={0} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch5-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 2} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch5-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 4} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch5-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 6} durationInFrames={fps * 2}><Narration audioFile="audio/narration/ch5-4.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 8} durationInFrames={fps * 5}><Narration audioFile="audio/narration/ch5-5.mp3" startFrom={0} volume={0.8} /></Sequence>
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
          实施建议框架
        </h2>
        <p style={{ ...typography.body, color: colors.neutral.gray300, margin: '16px 0 0 0' }}>
          构建高效决策可视化系统
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '85%',
        }}
      >
        <svg width="1600" height="400">
          <line
            x1="100"
            y1="200"
            x2="1500"
            y2="200"
            stroke={colors.neutral.gray700}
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
                  cy="200"
                  r="60"
                  fill={phase.color}
                  filter="drop-shadow(0 0 20px rgba(37, 99, 235, 0.6))"
                />
                <text
                  x={x}
                  y="200"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={colors.neutral.white}
                  fontSize="32"
                  fontWeight="900"
                >
                  {index + 1}
                </text>

                {checkProgress > 0 && (
                  <g opacity={checkProgress}>
                    <circle cx={x + 45} cy="155" r="20" fill={colors.secondary.green} />
                    <CheckCircle2
                      x={x + 28}
                      y="138"
                      size={34}
                      color={colors.neutral.white}
                      strokeWidth={3}
                    />
                  </g>
                )}

                <text
                  x={x}
                  y="290"
                  textAnchor="middle"
                  fill={phase.color}
                  fontSize="26"
                  fontWeight="700"
                >
                  {phase.stage}
                </text>
                <text
                  x={x}
                  y="325"
                  textAnchor="middle"
                  fill={colors.neutral.white}
                  fontSize="32"
                  fontWeight="700"
                >
                  {phase.title}
                </text>
                <text
                  x={x}
                  y="360"
                  textAnchor="middle"
                  fill={colors.neutral.gray300}
                  fontSize="24"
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
            background: `linear-gradient(135deg, ${colors.secondary.green}20, ${colors.primary.blue}20)`,
            border: `3px solid ${colors.secondary.green}`,
            borderRadius: 20,
            padding: spacing.lg,
            backdropFilter: 'blur(10px)',
            boxShadow: `0 8px 32px ${colors.secondary.green}40`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <TrendingUp size={56} color={colors.secondary.green} />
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
                  color: colors.neutral.gray300,
                  margin: '0 0 12px 0',
                }}
              >
                定量指标：
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.gray200, margin: '4px 0' }}>
                • 决策时间缩短率
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.gray200, margin: '4px 0' }}>
                • 决策质量准确度
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.gray200, margin: '4px 0' }}>
                • 推荐采纳率
              </p>
            </div>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: colors.neutral.gray300,
                  margin: '0 0 12px 0',
                }}
              >
                定性指标：
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.gray200, margin: '4px 0' }}>
                • 用户认知负荷
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.gray200, margin: '4px 0' }}>
                • 系统信任度
              </p>
              <p style={{ fontSize: 24, color: colors.neutral.gray200, margin: '4px 0' }}>
                • 整体满意度
              </p>
            </div>
          </div>
        </div>
      </div>

      <Subtitle
        text="四阶段实施路线图：从基础到飞跃"
        startFrame={0}
        endFrame={fps * 2}
        highlight={['四阶段', '路线图']}
      />

      <Subtitle
        text="阶段1：建立数据基础和基础图表库（1-3个月）"
        startFrame={fps * 2}
        endFrame={fps * 4}
        highlight={['阶段1', '数据基础']}
      />

      <Subtitle
        text="阶段2：引入异常检测和智能标注（3-6个月）"
        startFrame={fps * 4}
        endFrame={fps * 6}
        highlight={['阶段2', '异常检测']}
      />

      <Subtitle
        text="阶段3：构建因果推断模型和交互模拟（6-12个月）"
        startFrame={fps * 6}
        endFrame={fps * 8}
        highlight={['阶段3', '因果推断']}
      />

      <Subtitle
        text="阶段4：整合优化算法和自动推荐（12-24个月）"
        startFrame={fps * 8}
        endFrame={fps * 10}
        highlight={['阶段4', '自动推荐']}
      />

      <Subtitle
        text="持续评估决策时间、质量和用户满意度"
        startFrame={fps * 10}
        endFrame={fps * 13}
        highlight={['持续评估', '质量', '满意度']}
      />
    </AbsoluteFill>
  );
};
