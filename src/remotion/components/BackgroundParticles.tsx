import { useCurrentFrame, useVideoConfig } from 'remotion';
import { colors } from '../design/theme';

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  color: string;
}

export const BackgroundParticles: React.FC<{ count?: number }> = ({ count = 50 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
    x: (i * 123456) % width,
    y: (i * 789012) % height,
    size: 2 + (i % 4),
    speed: 0.2 + (i % 10) * 0.1,
    color: [colors.primary.neonGreen, colors.accent.cyan, colors.primary.electricGreen][i % 3],
  }));

  return (
    <svg width={width} height={height} style={{ position: 'absolute', top: 0, left: 0 }}>
      {particles.map((particle, i) => {
        const y = (particle.y + frame * particle.speed) % height;
        const opacity = 0.2 + Math.sin(frame * 0.02 + i) * 0.1;

        return (
          <circle
            key={i}
            cx={particle.x}
            cy={y}
            r={particle.size}
            fill={particle.color}
            opacity={opacity}
          />
        );
      })}
    </svg>
  );
};
