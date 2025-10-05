import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { colors, typography } from '../design/theme';

interface SubtitleProps {
  text: string;
  startFrame: number;
  endFrame: number;
  highlight?: string[];
  position?: 'bottom' | 'top' | 'center';
}

export const Subtitle: React.FC<SubtitleProps> = ({
  text,
  startFrame,
  endFrame,
  highlight = [],
  position = 'bottom',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame || frame > endFrame) {
    return null;
  }

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + fps * 0.3, endFrame - fps * 0.3, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const positionStyles = {
    bottom: { bottom: 40, left: 0, right: 0 },
    top: { top: 120, left: 0, right: 0 },
    center: { top: '50%', left: 0, right: 0, transform: 'translateY(-50%)' },
  };

  const renderTextWithHighlight = () => {
    if (highlight.length === 0) {
      return text;
    }

    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    highlight.forEach((word, index) => {
      const wordIndex = text.indexOf(word, lastIndex);
      if (wordIndex !== -1) {
        if (wordIndex > lastIndex) {
          parts.push(text.substring(lastIndex, wordIndex));
        }
        parts.push(
          <span
            key={index}
            style={{
              color: colors.primary.neonGreen,
              fontWeight: 800,
              textShadow: `0 0 25px ${colors.primary.neonGreen}`,
            }}
          >
            {word}
          </span>
        );
        lastIndex = wordIndex + word.length;
      }
    });

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts;
  };

  return (
    <div
      style={{
        position: 'absolute',
        ...positionStyles[position],
        textAlign: 'center',
        padding: '0 120px',
        opacity,
        zIndex: 100,
      }}
    >
      <div
        style={{
          display: 'inline-block',
          backgroundColor: colors.neutral.mediumGray,
          padding: '24px 48px',
          borderRadius: 12,
          border: `2px solid ${colors.neutral.lightGray}`,
        }}
      >
        <p
          style={{
            ...typography.subtitle,
            color: colors.neutral.white,
            margin: 0,
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)',
          }}
        >
          {renderTextWithHighlight()}
        </p>
      </div>
    </div>
  );
};
