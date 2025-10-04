import { Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { interpolate } from 'remotion';

interface NarrationProps {
  audioFile: string;
  startFrom?: number;
  volume?: number;
  endAt?: number;
}

export const Narration: React.FC<NarrationProps> = ({
  audioFile,
  startFrom = 0,
  volume = 0.8,
  endAt,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeInDuration = fps * 0.1;
  const fadeOutDuration = fps * 0.1;
  const effectiveEndAt = endAt || durationInFrames;

  const currentVolume = interpolate(
    frame,
    [0, fadeInDuration, effectiveEndAt - fadeOutDuration, effectiveEndAt],
    [0, volume, volume, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <Audio
      src={staticFile(audioFile)}
      startFrom={startFrom * fps}
      volume={currentVolume}
    />
  );
};
