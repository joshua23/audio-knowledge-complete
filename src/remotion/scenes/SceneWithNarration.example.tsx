import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion';
import { Narration } from '../components/Narration';
import { Subtitle } from '../components/Subtitle';

export const SceneWithNarrationExample: React.FC = () => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={2 * fps}>
        <Narration
          audioFile="/audio/narration/ch1-1.mp3"
          startFrom={0}
          volume={0.8}
          endAt={2}
        />
        <Subtitle
          text="决策的四个阶段：从感知到行动"
          startFrame={0}
          endFrame={2 * fps}
          highlight={['四个阶段', '感知', '行动']}
        />
      </Sequence>

      <Sequence from={2 * fps} durationInFrames={2 * fps}>
        <Narration
          audioFile="/audio/narration/ch1-2.mp3"
          startFrom={0}
          volume={0.8}
          endAt={2}
        />
        <Subtitle
          text="情境感知：了解当前状态和环境信息"
          startFrame={0}
          endFrame={2 * fps}
          highlight={['情境感知', '当前状态']}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
