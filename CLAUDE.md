# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a 25-minute animated infographic video project built with Remotion. The video explains decision-making visualization effectiveness across 9 chapters (opening, 7 main chapters, ending). The project uses React + TypeScript + Remotion to create a professional data-driven presentation video at 1920x1080, 60 FPS.

## Essential Commands

### Development
```bash
npm run dev              # Start dev server at http://localhost:5173
npm run build            # Build for production
npm run preview          # Preview production build
npm run typecheck        # Run TypeScript type checking
npm run lint             # Lint code with ESLint
```

### Audio Generation
```bash
python3 generate_narration.py  # Generate all 41 narration audio files using Azure TTS
```

### Video Rendering (Remotion CLI)
```bash
# Render full video
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4

# Render specific frame range (for testing)
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4 --frames=0-600

# High quality render
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4 --codec=h264 --quality=100
```

## Architecture

### Scene-Based Structure
The video is composed of 9 sequential scenes, each defined in `src/remotion/scenes/`. Each scene component is added to `VideoComposition.tsx` as a `<Sequence>` with specific timing:

- **Opening** (0-60s): Intro sequence
- **Chapter 1** (60-240s): Decision-making stages (180s)
- **Chapter 2** (240-600s): Effectiveness pyramid (360s)
- **Chapter 3** (600-900s): Causal relationships (300s)
- **Chapter 4** (900-1140s): Case study comparison (240s)
- **Chapter 5** (1140-1380s): Implementation roadmap (240s)
- **Chapter 6** (1380-1560s): Future trends (180s)
- **Chapter 7** (1560-1680s): Conclusion (120s)
- **Ending** (1680-1800s): Credits (120s)

### Audio System Architecture
Audio is managed through a centralized configuration system:

1. **Narration Config** (`src/remotion/design/narrationConfig.ts`): Defines 41 narration segments with timing, text, and audio file paths
2. **Audio Config** (`src/remotion/design/audioConfig.ts`): Configures background music for different sections
3. **Narration Component** (`src/remotion/components/Narration.tsx`): Reusable component for audio playback with fade in/out
4. **Audio Utils** (`src/remotion/utils/audio.ts`): Helper functions for volume control and fading

### Design System
Centralized in `src/remotion/design/theme.ts`:
- Color palette (blues for tech, greens for positive, oranges/reds for emphasis)
- Typography settings (fonts, sizes, weights)
- Spacing and layout constants
- Dark gradient backgrounds

### Reusable Components
All in `src/remotion/components/`:
- `AnimatedText.tsx`: Text animations with spring physics
- `BackgroundMusic.tsx`: Background music with volume control
- `BackgroundParticles.tsx`: Animated particle effects
- `Narration.tsx`: Narration audio with fade effects
- `Subtitle.tsx`: Subtitle display component

## Critical Implementation Details

### Adding New Scenes
1. Create scene component in `src/remotion/scenes/[SceneName].tsx`
2. Add `<Sequence>` to `VideoComposition.tsx` with proper timing
3. Add corresponding narration segments to `narrationConfig.ts`
4. Generate audio files for the narration (see Audio Workflow)

### Audio Workflow
**IMPORTANT**: Audio files are NOT included in the repository due to size constraints. They must be generated locally.

1. Configure Azure TTS credentials in `.env`:
   ```
   AZURE_SPEECH_KEY=your_key
   AZURE_SPEECH_REGION=eastus
   ```
2. Run `python3 generate_narration.py` to generate all 41 narration MP3 files
3. Files are saved to `public/audio/narration/` with naming pattern: `opening-1.mp3`, `ch1-1.mp3`, etc.
4. See `NARRATION_GUIDE.md` for complete narration scripts

### Timing Calculations
All timing uses frames at 60 FPS:
- Convert seconds to frames: `seconds * 60`
- Scene starts are cumulative (each starts where previous ends)
- Example: Chapter 2 starts at frame 3600 (60s * 60fps) and lasts 21600 frames (360s * 60fps)

### Modifying Video Duration
To change total video length or scene durations:
1. Update timing object in `VideoComposition.tsx`
2. Adjust corresponding narration timings in `narrationConfig.ts`
3. Ensure sequence `from` and `durationInFrames` align correctly

### Animation Patterns
Animations use Remotion's `spring()` and `interpolate()` utilities from `src/remotion/utils/animations.ts`:
- Spring-based entrance animations (elastic feel)
- Interpolate for opacity/position transitions
- Particle systems for background atmosphere

## Important Notes

### Audio Files Status
- The repository does NOT contain actual audio files (only placeholders)
- This is intentional - binary files are auto-replaced to save space
- Always regenerate audio locally using `python3 generate_narration.py`
- Requires Azure Speech Services API key (free tier available)

### Performance Considerations
- Full render = 90,000 frames (25 min × 60 fps × 60 sec/min)
- Rendering can take hours - test with frame ranges first
- Use `--frames=0-600` to render first 10 seconds for testing
- Consider cloud rendering services for production

### Development Tips
- Preview individual scenes by commenting others in `VideoComposition.tsx`
- Use browser dev tools to debug audio 404s (Network tab → filter "narration")
- Check `AUDIO_GUIDE.md` and `HOW_TO_ADD_AUDIO.md` for detailed audio setup
- All narration scripts available in `NARRATION_GUIDE.md`

## Tech Stack
- **Framework**: React 18 + TypeScript
- **Video**: Remotion 4.x
- **Build**: Vite
- **Styling**: Tailwind CSS (via PostCSS)
- **Icons**: Lucide React
- **Audio**: Azure Text-to-Speech (for generation)    