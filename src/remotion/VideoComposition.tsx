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

export const VideoComposition: React.FC = () => {
  const fps = 60;

  const timing = {
    opening: { start: 0, duration: 60 * fps },
    chapter1: { start: 60 * fps, duration: 180 * fps },
    chapter2: { start: 240 * fps, duration: 360 * fps },
    chapter3: { start: 600 * fps, duration: 300 * fps },
    chapter4: { start: 900 * fps, duration: 240 * fps },
    chapter5: { start: 1140 * fps, duration: 240 * fps },
    chapter6: { start: 1380 * fps, duration: 180 * fps },
    chapter7: { start: 1560 * fps, duration: 120 * fps },
    ending: { start: 1680 * fps, duration: 120 * fps },
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0e27' }}>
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
          src={staticFile(audioConfig.backgroundMusic.opening.url)}
          volume={audioConfig.backgroundMusic.opening.volume}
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
          timing.chapter7.duration
        }
      >
        <BackgroundMusic
          src={staticFile(audioConfig.backgroundMusic.chapters.url)}
          volume={audioConfig.backgroundMusic.chapters.volume}
          loop={true}
        />
      </Sequence>

      <Sequence from={timing.ending.start} durationInFrames={timing.ending.duration}>
        <BackgroundMusic
          src={staticFile(audioConfig.backgroundMusic.conclusion.url)}
          volume={audioConfig.backgroundMusic.conclusion.volume}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
