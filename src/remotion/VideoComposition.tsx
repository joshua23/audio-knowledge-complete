import { AbsoluteFill, Sequence, staticFile } from 'remotion';
import { OpeningSequence } from './scenes/OpeningSequence';
import { Chapter1Decision } from './scenes/Chapter1Decision';
import { Chapter2Pyramid } from './scenes/Chapter2Pyramid';
import { Chapter3Causal } from './scenes/Chapter3Causal';
import { Chapter4CaseStudy } from './scenes/Chapter4CaseStudy';
import { Chapter5Implementation } from './scenes/Chapter5Implementation';
import { Chapter6Trends } from './scenes/Chapter6Trends';
import { Chapter7Conclusion } from './scenes/Chapter7Conclusion';
import { EndingCredits } from './scenes/EndingCredits';
import { BackgroundMusic } from './components/BackgroundMusic';
import { audioConfig } from './design/audioConfig';
import { Logo } from './components/Logo';

export const VideoComposition: React.FC = () => {
  const fps = 60;

  const timing = {
    opening: { start: 0 * fps, duration: 12 * fps },
    chapter1: { start: 12 * fps, duration: 42 * fps },
    chapter2: { start: 54 * fps, duration: 78 * fps },
    chapter3: { start: 132 * fps, duration: 48 * fps },
    chapter4: { start: 180 * fps, duration: 52 * fps },
    chapter5: { start: 232 * fps, duration: 45 * fps },
    chapter6: { start: 277 * fps, duration: 41 * fps },
    chapter7: { start: 318 * fps, duration: 36 * fps },
    ending: { start: 354 * fps, duration: 9 * fps },
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Logo size={120} opacity={0.85} />

      <Sequence from={timing.opening.start} durationInFrames={timing.opening.duration}>
        <OpeningSequence />
      </Sequence>

      <Sequence from={timing.chapter1.start} durationInFrames={timing.chapter1.duration}>
        <Chapter1Decision />
      </Sequence>

      <Sequence from={timing.chapter2.start} durationInFrames={timing.chapter2.duration}>
        <Chapter2Pyramid />
      </Sequence>

      <Sequence from={timing.chapter3.start} durationInFrames={timing.chapter3.duration}>
        <Chapter3Causal />
      </Sequence>

      <Sequence from={timing.chapter4.start} durationInFrames={timing.chapter4.duration}>
        <Chapter4CaseStudy />
      </Sequence>

      <Sequence from={timing.chapter5.start} durationInFrames={timing.chapter5.duration}>
        <Chapter5Implementation />
      </Sequence>

      <Sequence from={timing.chapter6.start} durationInFrames={timing.chapter6.duration}>
        <Chapter6Trends />
      </Sequence>

      <Sequence from={timing.chapter7.start} durationInFrames={timing.chapter7.duration}>
        <Chapter7Conclusion />
      </Sequence>

      <Sequence from={timing.ending.start} durationInFrames={timing.ending.duration}>
        <EndingCredits />
      </Sequence>

      <Sequence from={timing.opening.start} durationInFrames={timing.opening.duration}>
        <BackgroundMusic
          src={staticFile('/audio/opening.mp3')}
          volume={0.25}
          startFrom={0}
        />
      </Sequence>

      <Sequence
        from={timing.chapter1.start}
        durationInFrames={
          timing.chapter1.duration +
          timing.chapter2.duration +
          timing.chapter3.duration +
          timing.chapter4.duration +
          timing.chapter5.duration +
          timing.chapter6.duration +
          timing.chapter7.duration - fps * 20
        }
      >
        <BackgroundMusic
          src={staticFile('/audio/chapters.mp3')}
          volume={0.15}
          startFrom={0}
          loop={true}
        />
      </Sequence>

      <Sequence from={timing.chapter7.start + timing.chapter7.duration - fps * 20} durationInFrames={fps * 20 + timing.ending.duration}>
        <BackgroundMusic
          src={staticFile('/audio/conclusion.mp3')}
          volume={0.25}
          startFrom={0}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
