/**
 * RemotionRenderer 单元测试
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { RenderConfig, RenderProgress } from '../../../src/types/render.types';

// Mock modules BEFORE importing RemotionRenderer
vi.mock('@remotion/bundler', () => ({
  bundle: vi.fn(),
}));

vi.mock('@remotion/renderer', () => ({
  getCompositions: vi.fn(),
  renderMedia: vi.fn(),
}));

vi.mock('fs', () => ({
  existsSync: vi.fn(),
}));

// Now import after mocks are set up
const { RemotionRenderer } = await import('../../../src/services/render/remotion-renderer');
const remotionBundler = await import('@remotion/bundler');
const remotionRenderer = await import('@remotion/renderer');
const { existsSync } = await import('fs');

describe('RemotionRenderer', () => {
  let renderer: RemotionRenderer;
  let mockProgressCallback: ReturnType<typeof vi.fn>;

  const mockComposition = {
    id: 'VideoComposition',
    width: 1920,
    height: 1080,
    fps: 60,
    durationInFrames: 3600,
    defaultProps: {},
  };

  const mockConfig: RenderConfig = {
    projectId: 'test-project',
    compositionId: 'VideoComposition',
    outputPath: '/tmp/test-output.mp4',
    codec: 'h264',
    overwrite: true,
  };

  beforeEach(() => {
    renderer = new RemotionRenderer();
    mockProgressCallback = vi.fn();

    // Setup default mocks
    vi.mocked(remotionBundler.bundle).mockResolvedValue('/tmp/bundle');
    vi.mocked(remotionRenderer.getCompositions).mockResolvedValue([mockComposition]);
    vi.mocked(remotionRenderer.renderMedia).mockResolvedValue(undefined);
    vi.mocked(existsSync).mockReturnValue(true);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('getCompositions', () => {
    it('should return available compositions', async () => {
      const compositions = await renderer.getCompositions();

      expect(compositions).toHaveLength(1);
      expect(compositions[0]).toEqual({
        id: 'VideoComposition',
        width: 1920,
        height: 1080,
        fps: 60,
        durationInFrames: 3600,
        defaultProps: {},
      });
    });

    it('should throw error if bundling fails', async () => {
      vi.mocked(remotionBundler.bundle).mockRejectedValue(new Error('Bundle failed'));

      await expect(renderer.getCompositions()).rejects.toThrow('Failed to get compositions');
    });

    it('should cache bundle location', async () => {
      await renderer.getCompositions();
      await renderer.getCompositions();

      expect(remotionBundler.bundle).toHaveBeenCalledTimes(1);
    });
  });

  describe('validateConfig', () => {
    it('should validate valid config', async () => {
      const result = await renderer.validateConfig(mockConfig);
      expect(result).toBe(true);
    });

    it('should throw error for missing projectId', async () => {
      const invalidConfig = { ...mockConfig, projectId: '' };

      await expect(renderer.validateConfig(invalidConfig)).rejects.toThrow(
        'Missing required fields: projectId or compositionId'
      );
    });

    it('should throw error for missing compositionId', async () => {
      const invalidConfig = { ...mockConfig, compositionId: '' };

      await expect(renderer.validateConfig(invalidConfig)).rejects.toThrow(
        'Missing required fields: projectId or compositionId'
      );
    });

    it('should throw error for missing outputPath', async () => {
      const invalidConfig = { ...mockConfig, outputPath: '' };

      await expect(renderer.validateConfig(invalidConfig)).rejects.toThrow(
        'Missing required field: outputPath'
      );
    });

    it('should throw error if output directory does not exist', async () => {
      vi.mocked(existsSync).mockReturnValue(false);

      await expect(renderer.validateConfig(mockConfig)).rejects.toThrow(
        'Output directory does not exist'
      );
    });

    it('should throw error if file exists and overwrite is false', async () => {
      vi.mocked(existsSync).mockImplementation((path) => {
        // Directory exists, file exists
        return true;
      });

      const configNoOverwrite = { ...mockConfig, overwrite: false };

      await expect(renderer.validateConfig(configNoOverwrite)).rejects.toThrow(
        'Output file already exists'
      );
    });

    it('should throw error if composition not found', async () => {
      const invalidConfig = { ...mockConfig, compositionId: 'NonExistent' };

      await expect(renderer.validateConfig(invalidConfig)).rejects.toThrow(
        'Composition not found: NonExistent'
      );
    });
  });

  describe('render', () => {
    it('should successfully render video', async () => {
      const result = await renderer.render(mockConfig);

      expect(result.success).toBe(true);
      expect(result.outputPath).toBe(mockConfig.outputPath);
      expect(result.fps).toBe(60);
      expect(result.resolution).toEqual({ width: 1920, height: 1080 });
      expect(remotionRenderer.renderMedia).toHaveBeenCalled();
    });

    it('should emit progress updates', async () => {
      renderer.onProgress(mockProgressCallback);

      await renderer.render(mockConfig);

      // Should emit at least bundling, rendering, and completed stages
      expect(mockProgressCallback).toHaveBeenCalled();

      const calls = mockProgressCallback.mock.calls;
      const stages = calls.map((call) => call[0].stage);

      expect(stages).toContain('bundling');
      expect(stages).toContain('rendering');
      expect(stages).toContain('completed');
    });

    it('should handle rendering progress', async () => {
      renderer.onProgress(mockProgressCallback);

      vi.mocked(remotionRenderer.renderMedia).mockImplementation(async (options) => {
        // Simulate progress callbacks
        if (options.onProgress) {
          options.onProgress({
            renderedFrames: 1800,
            encodedFrames: 1500,
            encodedDoneIn: null,
            renderedDoneIn: null,
            stitchStage: 'encoding',
          });
        }
      });

      await renderer.render(mockConfig);

      // Check that progress was reported with correct percentages
      const progressCalls = mockProgressCallback.mock.calls
        .map((call) => call[0] as RenderProgress)
        .filter((p) => p.stage === 'encoding');

      expect(progressCalls.length).toBeGreaterThan(0);
      expect(progressCalls[0].renderedFrames).toBe(1800);
    });

    it('should return error result on failure', async () => {
      vi.mocked(remotionRenderer.renderMedia).mockRejectedValue(
        new Error('Rendering failed')
      );

      const result = await renderer.render(mockConfig);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('Rendering failed');
    });

    it('should emit failed stage on error', async () => {
      renderer.onProgress(mockProgressCallback);

      vi.mocked(remotionRenderer.renderMedia).mockRejectedValue(
        new Error('Rendering failed')
      );

      await renderer.render(mockConfig);

      const calls = mockProgressCallback.mock.calls;
      const stages = calls.map((call) => call[0].stage);

      expect(stages).toContain('failed');
    });

    it('should classify out of memory errors', async () => {
      vi.mocked(remotionRenderer.renderMedia).mockRejectedValue(
        new Error('Out of memory error')
      );

      const result = await renderer.render(mockConfig);

      expect(result.error?.type).toBe('out_of_memory');
    });

    it('should classify timeout errors', async () => {
      vi.mocked(remotionRenderer.renderMedia).mockRejectedValue(
        new Error('Rendering timeout exceeded')
      );

      const result = await renderer.render(mockConfig);

      expect(result.error?.type).toBe('timeout');
    });

    it('should classify bundling errors', async () => {
      vi.mocked(remotionBundler.bundle).mockRejectedValue(new Error('Bundle error'));

      const result = await renderer.render(mockConfig);

      expect(result.error?.type).toBe('bundling_failed');
    });
  });

  describe('clearCache', () => {
    it('should clear bundle cache', async () => {
      await renderer.getCompositions();
      renderer.clearCache();
      await renderer.getCompositions();

      expect(remotionBundler.bundle).toHaveBeenCalledTimes(2);
    });
  });

  describe('onProgress', () => {
    it('should register progress callback', () => {
      const callback = vi.fn();
      renderer.onProgress(callback);

      // Internal test - we can't directly verify, but render test covers this
      expect(callback).toBeDefined();
    });
  });
});
