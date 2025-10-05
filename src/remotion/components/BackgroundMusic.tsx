import { Audio, useCurrentFrame, useVideoConfig } from 'remotion';
import { audioVolume } from '../utils/audio';

interface BackgroundMusicProps {
  src: string;
  volume?: number;
  startFrom?: number;
  loop?: boolean;
}

export const BackgroundMusic: React.FC<BackgroundMusicProps> = ({
  src,
  volume = 0.3,
  startFrom = 0,
  loop = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const currentVolume = audioVolume(frame, durationInFrames, fps, volume);

  return (
    <Audio
      src={src}
      volume={currentVolume}
      startFrom={startFrom}
      loop={loop}
    />
  );
};
