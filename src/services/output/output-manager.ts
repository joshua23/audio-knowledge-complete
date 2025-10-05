/**
 * 输出文件管理器
 * 管理渲染输出的视频文件
 */

import type { RenderResult } from '../../types/render.types';

export interface VideoInfo {
  path: string;
  filename: string;
  size: number; // bytes
  duration: number; // seconds
  width: number;
  height: number;
  fps: number;
  codec: string;
  bitrate: number; // kbps
  createdAt: Date;
  thumbnail?: string; // base64 or URL
}

export interface OutputFile {
  id: string;
  info: VideoInfo;
  renderResult: RenderResult;
  tags: string[];
  notes?: string;
}

export class OutputManager {
  private files: Map<string, OutputFile> = new Map();
  private thumbnailCache: Map<string, string> = new Map();

  /**
   * 添加输出文件
   */
  addFile(renderResult: RenderResult): OutputFile | null {
    if (!renderResult.success || !renderResult.outputPath) {
      return null;
    }

    const id = `output-${Date.now()}`;
    const filename = this.extractFilename(renderResult.outputPath);

    const outputFile: OutputFile = {
      id,
      info: {
        path: renderResult.outputPath,
        filename,
        size: renderResult.size || 0,
        duration: renderResult.duration || 0,
        width: 1920, // Default, should be from actual video
        height: 1080,
        fps: 60,
        codec: 'h264', // Should be from config
        bitrate: 0,
        createdAt: new Date(),
      },
      renderResult,
      tags: [],
    };

    this.files.set(id, outputFile);
    return outputFile;
  }

  /**
   * 获取所有文件
   */
  getAllFiles(): OutputFile[] {
    return Array.from(this.files.values()).sort(
      (a, b) => b.info.createdAt.getTime() - a.info.createdAt.getTime()
    );
  }

  /**
   * 获取文件信息
   */
  getFile(id: string): OutputFile | undefined {
    return this.files.get(id);
  }

  /**
   * 删除文件
   */
  async removeFile(id: string): Promise<boolean> {
    const file = this.files.get(id);
    if (!file) return false;

    // TODO: 实际删除文件系统中的文件
    // 这需要在 Electron 或 Node 环境中实现
    console.log('[OutputManager] Would delete file:', file.info.path);

    this.files.delete(id);
    this.thumbnailCache.delete(id);
    return true;
  }

  /**
   * 更新文件元数据
   */
  updateMetadata(id: string, updates: Partial<Pick<OutputFile, 'tags' | 'notes'>>): boolean {
    const file = this.files.get(id);
    if (!file) return false;

    if (updates.tags !== undefined) {
      file.tags = updates.tags;
    }
    if (updates.notes !== undefined) {
      file.notes = updates.notes;
    }

    this.files.set(id, file);
    return true;
  }

  /**
   * 生成缩略图（模拟）
   */
  async generateThumbnail(id: string): Promise<string | null> {
    const file = this.files.get(id);
    if (!file) return null;

    // 检查缓存
    const cached = this.thumbnailCache.get(id);
    if (cached) return cached;

    // TODO: 使用 ffmpeg 提取实际的缩略图
    // 这需要在 Node 环境中使用 fluent-ffmpeg
    // 目前返回占位符
    const placeholder = this.generatePlaceholderThumbnail(file.info.filename);

    this.thumbnailCache.set(id, placeholder);
    return placeholder;
  }

  /**
   * 生成占位符缩略图（SVG）
   */
  private generatePlaceholderThumbnail(filename: string): string {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
        <rect width="320" height="180" fill="#1f2937"/>
        <text x="160" y="90" font-family="Arial" font-size="14" fill="#9ca3af" text-anchor="middle">
          ${filename}
        </text>
        <circle cx="160" cy="120" r="20" fill="none" stroke="#3b82f6" stroke-width="2"/>
        <polygon points="155,115 155,125 165,120" fill="#3b82f6"/>
      </svg>
    `;
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  /**
   * 提取文件名
   */
  private extractFilename(path: string): string {
    const parts = path.split('/');
    return parts[parts.length - 1] || 'unknown.mp4';
  }

  /**
   * 格式化文件大小
   */
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  }

  /**
   * 格式化时长
   */
  static formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * 复制文件路径到剪贴板（浏览器环境）
   */
  async copyPathToClipboard(id: string): Promise<boolean> {
    const file = this.files.get(id);
    if (!file) return false;

    try {
      await navigator.clipboard.writeText(file.info.path);
      return true;
    } catch (error) {
      console.error('[OutputManager] Failed to copy path:', error);
      return false;
    }
  }

  /**
   * 打开文件位置（需要 Electron 或 Node 环境）
   */
  async openFileLocation(id: string): Promise<boolean> {
    const file = this.files.get(id);
    if (!file) return false;

    // TODO: 在 Electron 环境中实现
    console.log('[OutputManager] Would open location:', file.info.path);
    return true;
  }

  /**
   * 搜索文件
   */
  searchFiles(query: string): OutputFile[] {
    const lowerQuery = query.toLowerCase();
    return this.getAllFiles().filter(file =>
      file.info.filename.toLowerCase().includes(lowerQuery) ||
      file.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      file.notes?.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * 按标签过滤
   */
  filterByTags(tags: string[]): OutputFile[] {
    if (tags.length === 0) return this.getAllFiles();

    return this.getAllFiles().filter(file =>
      tags.some(tag => file.tags.includes(tag))
    );
  }

  /**
   * 获取所有标签
   */
  getAllTags(): string[] {
    const tagSet = new Set<string>();
    this.files.forEach(file => {
      file.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }

  /**
   * 获取统计信息
   */
  getStats() {
    const files = this.getAllFiles();
    const totalSize = files.reduce((sum, file) => sum + file.info.size, 0);
    const totalDuration = files.reduce((sum, file) => sum + file.info.duration, 0);

    return {
      totalFiles: files.length,
      totalSize,
      totalDuration,
      avgFileSize: files.length > 0 ? totalSize / files.length : 0,
      avgDuration: files.length > 0 ? totalDuration / files.length : 0,
    };
  }

  /**
   * 清空所有文件
   */
  clear(): void {
    this.files.clear();
    this.thumbnailCache.clear();
  }
}
