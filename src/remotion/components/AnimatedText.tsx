import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { colors } from '../design/theme';
import { springConfig } from '../utils/animations';

interface AnimatedTextProps {
  text: string;
  delay?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  style?: React.CSSProperties;
  animationType?: 'fadeIn' | 'slideUp' | 'scale' | 'stagger';
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  delay = 0,
  fontSize = 48,
  fontWeight = 700,
  color = colors.neutral.white,
  style = {},
  animationType = 'fadeIn',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay * fps,
    fps,
    config: springConfig,
  });

  const getAnimationStyle = (): React.CSSProperties => {
    switch (animationType) {
      case 'fadeIn':
        return {
          opacity: progress,
        };
      case 'slideUp':
        return {
          opacity: progress,
          transform: `translateY(${(1 - progress) * 50}px)`,
        };
      case 'scale':
        return {
          opacity: progress,
          transform: `scale(${progress})`,
        };
      default:
        return { opacity: progress };
    }
  };

  if (animationType === 'stagger') {
    const words = text.split(' ');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3em', ...style }}>
        {words.map((word, index) => {
          const wordProgress = spring({
            frame: frame - (delay + index * 0.05) * fps,
            fps,
            config: springConfig,
          });
          return (
            <span
              key={index}
              style={{
                fontSize,
                fontWeight,
                color,
                opacity: wordProgress,
                transform: `translateY(${(1 - wordProgress) * 30}px)`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div
      style={{
        fontSize,
        fontWeight,
        color,
        ...getAnimationStyle(),
        ...style,
      }}
    >
      {text}
    </div>
  );
};
