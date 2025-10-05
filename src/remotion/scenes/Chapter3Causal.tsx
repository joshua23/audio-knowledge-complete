import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Sequence } from 'remotion';
import { colors, typography, spacing } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { springConfig } from '../utils/animations';
import { GitBranch, Network, Zap, CheckCircle } from 'lucide-react';

export const Chapter3Causal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chapterTitleProgress = spring({ frame, fps, config: springConfig });

  const nodes = [
    { id: 'weather', label: '天气', x: 300, y: 200, color: colors.primary.neonGreen },
    { id: 'clothing', label: '穿衣选择', x: 700, y: 200, color: colors.accent.cyan },
    { id: 'comfort', label: '体感舒适度', x: 1100, y: 200, color: colors.accent.yellow },
    { id: 'traffic', label: '交通状况', x: 500, y: 400, color: colors.primary.electricGreen },
    { id: 'mood', label: '心情', x: 900, y: 400, color: colors.accent.magenta },
  ];

  const edges = [
    { from: 'weather', to: 'clothing', delay: 1 },
    { from: 'clothing', to: 'comfort', delay: 1.5 },
    { from: 'weather', to: 'traffic', delay: 2 },
    { from: 'clothing', to: 'mood', delay: 2.5 },
    { from: 'traffic', to: 'mood', delay: 3 },
  ];

  const benefits = [
    {
      icon: CheckCircle,
      title: '符合人类心智模型',
      description: '人类天生用因果关系理解世界',
      delay: 4,
      color: colors.primary.neonGreen,
    },
    {
      icon: Zap,
      title: '支持反事实推理',
      description: '可以切断因果链，观察后果',
      delay: 4.5,
      color: colors.accent.cyan,
    },
    {
      icon: GitBranch,
      title: '减少推理步骤',
      description: '从5步简化到2步，每步都可能出错',
      delay: 5,
      color: colors.accent.yellow,
    },
  ];

  return (
    <AbsoluteFill style={{ background: colors.neutral.black }}>
            <Sequence from={fps * 0} durationInFrames={fps * 6}><Narration audioFile="/audio/narration/ch3-1.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 6} durationInFrames={fps * 10}><Narration audioFile="/audio/narration/ch3-2.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 16} durationInFrames={fps * 6}><Narration audioFile="/audio/narration/ch3-3.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 22} durationInFrames={fps * 6}><Narration audioFile="/audio/narration/ch3-4.mp3" startFrom={0} volume={0.8} /></Sequence>
      <Sequence from={fps * 28} durationInFrames={fps * 20}><Narration audioFile="/audio/narration/ch3-5.mp3" startFrom={0} volume={0.8} /></Sequence><BackgroundParticles count={60} />

      <div
        style={{
          position: 'absolute',
          top: spacing.xl,
          left: spacing.xl,
          opacity: chapterTitleProgress,
        }}
      >
        <h2 style={{ ...typography.heading1, color: colors.neutral.white, margin: 0 }}>
          因果关系图的优势
        </h2>
        <p style={{ ...typography.body, color: colors.secondary.lightGreen, margin: '16px 0 0 0' }}>
          最有效的可视化类型
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '18%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 1400,
          height: 500,
        }}
      >
        <svg width="1400" height="500">
          {edges.map((edge, index) => {
            const edgeProgress = spring({
              frame: frame - fps * edge.delay,
              fps,
              config: springConfig,
            });

            const fromNode = nodes.find((n) => n.id === edge.from)!;
            const toNode = nodes.find((n) => n.id === edge.to)!;

            const pathLength = Math.sqrt(
              Math.pow(toNode.x - fromNode.x, 2) + Math.pow(toNode.y - fromNode.y, 2)
            );

            return (
              <g key={index}>
                <defs>
                  <marker
                    id={`arrowhead-${index}`}
                    markerWidth="10"
                    markerHeight="10"
                    refX="9"
                    refY="3"
                    orient="auto"
                  >
                    <polygon
                      points="0 0, 10 3, 0 6"
                      fill={colors.secondary.lightGreen}
                      opacity={edgeProgress}
                    />
                  </marker>
                </defs>
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={colors.secondary.lightGreen}
                  strokeWidth="4"
                  markerEnd={`url(#arrowhead-${index})`}
                  opacity={edgeProgress}
                  strokeDasharray={pathLength}
                  strokeDashoffset={pathLength * (1 - edgeProgress)}
                />

                <circle
                  cx={fromNode.x + (toNode.x - fromNode.x) * edgeProgress}
                  cy={fromNode.y + (toNode.y - fromNode.y) * edgeProgress}
                  r="6"
                  fill={colors.accent.yellow}
                  opacity={edgeProgress}
                >
                  <animate
                    attributeName="opacity"
                    values="1;0.3;1"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            );
          })}

          {nodes.map((node, index) => {
            const nodeProgress = spring({
              frame: frame - fps * (0.5 + index * 0.3),
              fps,
              config: springConfig,
            });

            return (
              <g key={node.id} opacity={nodeProgress}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="70"
                  fill={node.color}
                  filter="drop-shadow(0 0 20px rgba(37, 99, 235, 0.6))"
                />
                <text
                  x={node.x}
                  y={node.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={colors.neutral.white}
                  fontSize="28"
                  fontWeight="700"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '12%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        {benefits.map((benefit, index) => {
          const benefitProgress = spring({
            frame: frame - fps * benefit.delay,
            fps,
            config: springConfig,
          });

          const Icon = benefit.icon;

          return (
            <div
              key={index}
              style={{
                opacity: benefitProgress,
                transform: `translateY(${(1 - benefitProgress) * 50}px) scale(${benefitProgress})`,
                width: '30%',
              }}
            >
              <div
                style={{
                  background: colors.neutral.mediumGray,
                  border: `4px solid ${benefit.color}`,
                  borderRadius: 20,
                  padding: spacing.lg,
                  boxShadow: `0 0 40px ${benefit.color}80, inset 0 0 20px ${benefit.color}20`,
                  height: '100%',
                }}
              >
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: benefit.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: spacing.md,
                    boxShadow: `0 0 30px ${benefit.color}`,
                  }}
                >
                  <Icon size={48} color={colors.neutral.white} strokeWidth={2.5} />
                </div>
                <h3
                  style={{
                    ...typography.heading3,
                    fontSize: 36,
                    color: colors.neutral.white,
                    margin: '0 0 12px 0',
                  }}
                >
                  {benefit.title}
                </h3>
                <p
                  style={{
                    ...typography.body,
                    fontSize: 28,
                    color: colors.neutral.white,
                    margin: 0,
                  }}
                >
                  {benefit.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <Subtitle
        text="因果关系图是最高效的决策可视化方式"
        startFrame={0}
        endFrame={fps * 5.8}
        highlight={['因果关系图', '最高效']}
      />

      <Subtitle
        text="贝叶斯网络展示变量之间的因果关系"
        startFrame={fps * 6}
        endFrame={fps * 15.8}
        highlight={['贝叶斯网络', '因果关系']}
      />

      <Subtitle
        text="为什么因果图最有效？三大核心优势"
        startFrame={fps * 16}
        endFrame={fps * 21.8}
        highlight={['三大核心优势']}
      />

      <Subtitle
        text="优势1：符合人类天生的因果思维模式"
        startFrame={fps * 22}
        endFrame={fps * 27.8}
        highlight={['因果思维模式']}
      />

      <Subtitle
        text="优势2：支持反事实推理，探索'如果...会怎样'"
        startFrame={fps * 28}
        endFrame={fps * 34.8}
        highlight={['反事实推理']}
      />

      <Subtitle
        text="优势3：大幅减少推理步骤，从5步简化到2步"
        startFrame={fps * 35}
        endFrame={fps * 47.8}
        highlight={['5步简化到2步']}
      />
    </AbsoluteFill>
  );
};
