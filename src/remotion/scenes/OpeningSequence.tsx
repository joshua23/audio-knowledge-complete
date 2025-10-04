import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { colors, typography } from '../design/theme';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Subtitle } from '../components/Subtitle';
import { Narration } from '../components/Narration';
import { springConfig } from '../utils/animations';

export const OpeningSequence: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = spring({
    frame: frame - fps * 0.5,
    fps,
    config: springConfig,
  });

  const subtitleProgress = spring({
    frame: frame - fps * 1.5,
    fps,
    config: springConfig,
  });

  const questionProgress = spring({
    frame: frame - fps * 2.5,
    fps,
    config: springConfig,
  });

  const titleScale = interpolate(titleProgress, [0, 1], [0.8, 1]);
  const titleOpacity = titleProgress;

  const particles = Array.from({ length: 100 }, (_, i) => {
    const angle = (i / 100) * Math.PI * 2;
    const distance = interpolate(frame, [0, fps * 2], [0, 400]);
    return {
      x: 960 + Math.cos(angle) * distance,
      y: 540 + Math.sin(angle) * distance,
      opacity: interpolate(frame, [0, fps * 1, fps * 2], [0, 1, 0]),
      size: 4 + (i % 3) * 2,
    };
  });

  return (
    <AbsoluteFill
      style={{
        background: colors.gradient.darkBlue,
      }}
    >
      <Narration
        audioFile="audio/narration/opening-1.mp3"
        startFrom={3}
        volume={0.8}
      />
      <BackgroundParticles count={80} />

      <svg
        width={1920}
        height={1080}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {particles.map((particle, i) => (
          <circle
            key={i}
            cx={particle.x}
            cy={particle.y}
            r={particle.size}
            fill={colors.primary.lightBlue}
            opacity={particle.opacity}
          />
        ))}
      </svg>

      <div
        style={{
          position: 'absolute',
          top: '35%',
          left: 0,
          right: 0,
          textAlign: 'center',
          transform: `scale(${titleScale})`,
          opacity: titleOpacity,
        }}
      >
        <h1
          style={{
            ...typography.title,
            color: colors.neutral.white,
            margin: 0,
            textShadow: `0 0 40px ${colors.primary.blue}, 0 4px 20px rgba(0,0,0,0.8)`,
            background: colors.gradient.blueGreen,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          可视化决策效能论
        </h1>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '52%',
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: subtitleProgress,
          transform: `translateY(${(1 - subtitleProgress) * 30}px)`,
        }}
      >
        <h2
          style={{
            ...typography.heading2,
            color: colors.secondary.lightGreen,
            margin: 0,
            fontWeight: 600,
            textShadow: '0 2px 20px rgba(16, 185, 129, 0.5)',
          }}
        >
          从认知到行动的最短路径
        </h2>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '70%',
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: questionProgress,
          transform: `translateY(${(1 - questionProgress) * 30}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            border: `2px solid ${colors.primary.blue}`,
            borderRadius: 20,
            padding: '24px 48px',
            backdropFilter: 'blur(10px)',
          }}
        >
          <p
            style={{
              ...typography.heading3,
              color: colors.neutral.white,
              margin: 0,
              fontWeight: 600,
            }}
          >
            核心困惑
          </p>
          <p
            style={{
              ...typography.body,
              color: colors.neutral.gray200,
              margin: '16px 0 0 0',
              maxWidth: 1200,
            }}
          >
            到底哪一个可视化最能直接帮助决策的结果输出？
          </p>
        </div>
      </div>

      <Subtitle
        text="从对人的决策帮助的最终效果角度来看"
        startFrame={fps * 3}
        endFrame={fps * 5}
        highlight={['决策帮助', '最终效果']}
      />
    </AbsoluteFill>
  );
};
