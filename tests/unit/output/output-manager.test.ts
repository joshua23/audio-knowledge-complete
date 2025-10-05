/**
 * OutputManager 单元测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { OutputManager } from '@/services/output/output-manager';
import type { RenderResult } from '@/types/render.types';

describe('OutputManager', () => {
  let outputManager: OutputManager;

  beforeEach(() => {
    outputManager = new OutputManager();
  });

  describe('addFile', () => {
    it('should add a successful render result', () => {
      const renderResult: RenderResult = {
        success: true,
        outputPath: '/tmp/video.mp4',
        size: 1024000,
        duration: 30,
      };

      const file = outputManager.addFile(renderResult);

      expect(file).toBeDefined();
      expect(file?.info.filename).toBe('video.mp4');
      expect(file?.info.size).toBe(1024000);
      expect(file?.info.duration).toBe(30);
    });

    it('should not add a failed render result', () => {
      const renderResult: RenderResult = {
        success: false,
        error: {
          type: 'unknown',
          message: 'Test error',
        },
      };

      const file = outputManager.addFile(renderResult);

      expect(file).toBeNull();
      expect(outputManager.getAllFiles()).toHaveLength(0);
    });

    it('should not add a result without output path', () => {
      const renderResult: RenderResult = {
        success: true,
      };

      const file = outputManager.addFile(renderResult);

      expect(file).toBeNull();
    });
  });

  describe('getAllFiles', () => {
    it('should return empty array initially', () => {
      expect(outputManager.getAllFiles()).toEqual([]);
    });

    it('should return all files sorted by creation date (newest first)', async () => {
      const result1: RenderResult = {
        success: true,
        outputPath: '/tmp/video1.mp4',
        size: 1024,
        duration: 10,
      };

      outputManager.addFile(result1);

      // Wait to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 2));

      const result2: RenderResult = {
        success: true,
        outputPath: '/tmp/video2.mp4',
        size: 2048,
        duration: 20,
      };

      outputManager.addFile(result2);

      const files = outputManager.getAllFiles();
      expect(files).toHaveLength(2);
      // Newer files should come first
      expect(files[0].info.filename).toBe('video2.mp4');
    });
  });

  describe('getFile', () => {
    it('should get file by id', () => {
      const renderResult: RenderResult = {
        success: true,
        outputPath: '/tmp/test.mp4',
        size: 1024,
        duration: 10,
      };

      const addedFile = outputManager.addFile(renderResult);
      const retrievedFile = outputManager.getFile(addedFile!.id);

      expect(retrievedFile).toEqual(addedFile);
    });

    it('should return undefined for non-existent id', () => {
      const file = outputManager.getFile('non-existent');
      expect(file).toBeUndefined();
    });
  });

  describe('removeFile', () => {
    it('should remove file by id', async () => {
      const renderResult: RenderResult = {
        success: true,
        outputPath: '/tmp/test.mp4',
        size: 1024,
        duration: 10,
      };

      const file = outputManager.addFile(renderResult);
      const removed = await outputManager.removeFile(file!.id);

      expect(removed).toBe(true);
      expect(outputManager.getAllFiles()).toHaveLength(0);
    });

    it('should return false for non-existent file', async () => {
      const removed = await outputManager.removeFile('non-existent');
      expect(removed).toBe(false);
    });
  });

  describe('updateMetadata', () => {
    it('should update tags', () => {
      const renderResult: RenderResult = {
        success: true,
        outputPath: '/tmp/test.mp4',
        size: 1024,
        duration: 10,
      };

      const file = outputManager.addFile(renderResult);
      const updated = outputManager.updateMetadata(file!.id, {
        tags: ['important', 'demo'],
      });

      expect(updated).toBe(true);
      expect(outputManager.getFile(file!.id)?.tags).toEqual(['important', 'demo']);
    });

    it('should update notes', () => {
      const renderResult: RenderResult = {
        success: true,
        outputPath: '/tmp/test.mp4',
        size: 1024,
        duration: 10,
      };

      const file = outputManager.addFile(renderResult);
      const updated = outputManager.updateMetadata(file!.id, {
        notes: 'Test notes',
      });

      expect(updated).toBe(true);
      expect(outputManager.getFile(file!.id)?.notes).toBe('Test notes');
    });

    it('should return false for non-existent file', () => {
      const updated = outputManager.updateMetadata('non-existent', {
        tags: ['test'],
      });
      expect(updated).toBe(false);
    });
  });

  describe('searchFiles', () => {
    beforeEach(async () => {
      outputManager.addFile({
        success: true,
        outputPath: '/tmp/project-alpha.mp4',
        size: 1024,
        duration: 10,
      });

      await new Promise(resolve => setTimeout(resolve, 2));

      const file = outputManager.addFile({
        success: true,
        outputPath: '/tmp/project-beta.mp4',
        size: 2048,
        duration: 20,
      });

      outputManager.updateMetadata(file!.id, {
        tags: ['important'],
        notes: 'Special video',
      });
    });

    it('should search by filename', () => {
      const results = outputManager.searchFiles('alpha');
      expect(results).toHaveLength(1);
      expect(results[0].info.filename).toBe('project-alpha.mp4');
    });

    it('should search by tag', () => {
      const results = outputManager.searchFiles('important');
      expect(results).toHaveLength(1);
      expect(results[0].info.filename).toBe('project-beta.mp4');
    });

    it('should search by notes', () => {
      const results = outputManager.searchFiles('special');
      expect(results).toHaveLength(1);
      expect(results[0].info.filename).toBe('project-beta.mp4');
    });

    it('should be case insensitive', () => {
      const results = outputManager.searchFiles('ALPHA');
      expect(results).toHaveLength(1);
    });

    it('should return empty array for no matches', () => {
      const results = outputManager.searchFiles('nonexistent');
      expect(results).toHaveLength(0);
    });
  });

  describe('filterByTags', () => {
    beforeEach(async () => {
      const file1 = outputManager.addFile({
        success: true,
        outputPath: '/tmp/video1.mp4',
        size: 1024,
        duration: 10,
      });
      outputManager.updateMetadata(file1!.id, { tags: ['tutorial', 'demo'] });

      await new Promise(resolve => setTimeout(resolve, 2));

      const file2 = outputManager.addFile({
        success: true,
        outputPath: '/tmp/video2.mp4',
        size: 2048,
        duration: 20,
      });
      outputManager.updateMetadata(file2!.id, { tags: ['demo'] });
    });

    it('should filter by single tag', () => {
      const results = outputManager.filterByTags(['tutorial']);
      expect(results).toHaveLength(1);
      expect(results[0].info.filename).toBe('video1.mp4');
    });

    it('should filter by multiple tags (OR logic)', () => {
      const results = outputManager.filterByTags(['tutorial', 'demo']);
      expect(results).toHaveLength(2);
    });

    it('should return all files for empty tag array', () => {
      const results = outputManager.filterByTags([]);
      expect(results).toHaveLength(2);
    });
  });

  describe('getAllTags', () => {
    it('should return empty array initially', () => {
      expect(outputManager.getAllTags()).toEqual([]);
    });

    it('should return all unique tags sorted', async () => {
      const file1 = outputManager.addFile({
        success: true,
        outputPath: '/tmp/video1.mp4',
        size: 1024,
        duration: 10,
      });
      outputManager.updateMetadata(file1!.id, { tags: ['zebra', 'alpha'] });

      await new Promise(resolve => setTimeout(resolve, 2));

      const file2 = outputManager.addFile({
        success: true,
        outputPath: '/tmp/video2.mp4',
        size: 2048,
        duration: 20,
      });
      outputManager.updateMetadata(file2!.id, { tags: ['alpha', 'beta'] });

      const tags = outputManager.getAllTags();
      expect(tags).toEqual(['alpha', 'beta', 'zebra']);
    });
  });

  describe('getStats', () => {
    it('should return zero stats for empty manager', () => {
      const stats = outputManager.getStats();

      expect(stats.totalFiles).toBe(0);
      expect(stats.totalSize).toBe(0);
      expect(stats.totalDuration).toBe(0);
      expect(stats.avgFileSize).toBe(0);
      expect(stats.avgDuration).toBe(0);
    });

    it('should calculate correct stats', async () => {
      outputManager.addFile({
        success: true,
        outputPath: '/tmp/video1.mp4',
        size: 1000,
        duration: 10,
      });

      await new Promise(resolve => setTimeout(resolve, 2));

      outputManager.addFile({
        success: true,
        outputPath: '/tmp/video2.mp4',
        size: 2000,
        duration: 20,
      });

      const stats = outputManager.getStats();

      expect(stats.totalFiles).toBe(2);
      expect(stats.totalSize).toBe(3000);
      expect(stats.totalDuration).toBe(30);
      expect(stats.avgFileSize).toBe(1500);
      expect(stats.avgDuration).toBe(15);
    });
  });

  describe('clear', () => {
    it('should clear all files', () => {
      outputManager.addFile({
        success: true,
        outputPath: '/tmp/video1.mp4',
        size: 1024,
        duration: 10,
      });

      outputManager.addFile({
        success: true,
        outputPath: '/tmp/video2.mp4',
        size: 2048,
        duration: 20,
      });

      outputManager.clear();

      expect(outputManager.getAllFiles()).toHaveLength(0);
      expect(outputManager.getAllTags()).toHaveLength(0);
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(OutputManager.formatFileSize(0)).toBe('0 B');
      expect(OutputManager.formatFileSize(500)).toBe('500.00 B');
      expect(OutputManager.formatFileSize(1024)).toBe('1.00 KB');
      expect(OutputManager.formatFileSize(1024 * 1024)).toBe('1.00 MB');
      expect(OutputManager.formatFileSize(1024 * 1024 * 1024)).toBe('1.00 GB');
    });
  });

  describe('formatDuration', () => {
    it('should format seconds correctly', () => {
      expect(OutputManager.formatDuration(0)).toBe('0:00');
      expect(OutputManager.formatDuration(45)).toBe('0:45');
      expect(OutputManager.formatDuration(90)).toBe('1:30');
      expect(OutputManager.formatDuration(3661)).toBe('1:01:01');
    });
  });
});
