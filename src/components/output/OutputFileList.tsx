/**
 * 输出文件列表组件
 * 显示和管理渲染输出的视频文件
 */

import React, { useState, useEffect } from 'react';
import {
  File,
  Trash2,
  FolderOpen,
  Copy,
  Tag,
  Search,
  Play,
} from 'lucide-react';
import { OutputManager, type OutputFile } from '../../services/output/output-manager';

interface OutputFileListProps {
  outputManager: OutputManager;
}

export const OutputFileList: React.FC<OutputFileListProps> = ({ outputManager }) => {
  const [files, setFiles] = useState<OutputFile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  // 加载文件列表
  useEffect(() => {
    loadFiles();
  }, [searchQuery, selectedTags]);

  const loadFiles = () => {
    let result: OutputFile[];

    if (searchQuery) {
      result = outputManager.searchFiles(searchQuery);
    } else if (selectedTags.length > 0) {
      result = outputManager.filterByTags(selectedTags);
    } else {
      result = outputManager.getAllFiles();
    }

    setFiles(result);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这个文件吗？')) {
      await outputManager.removeFile(id);
      loadFiles();
    }
  };

  const handleCopyPath = async (id: string) => {
    const success = await outputManager.copyPathToClipboard(id);
    if (success) {
      alert('路径已复制到剪贴板');
    }
  };

  const handleOpenLocation = async (id: string) => {
    await outputManager.openFileLocation(id);
  };

  const stats = outputManager.getStats();
  const allTags = outputManager.getAllTags();

  return (
    <div className="space-y-4">
      {/* 统计信息 */}
      <div className="bg-gray-800 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-3">文件统计</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">{stats.totalFiles}</div>
            <div className="text-sm text-gray-400">总文件数</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">
              {OutputManager.formatFileSize(stats.totalSize)}
            </div>
            <div className="text-sm text-gray-400">总大小</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">
              {OutputManager.formatDuration(stats.totalDuration)}
            </div>
            <div className="text-sm text-gray-400">总时长</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400">
              {OutputManager.formatFileSize(stats.avgFileSize)}
            </div>
            <div className="text-sm text-gray-400">平均大小</div>
          </div>
        </div>
      </div>

      {/* 搜索和过滤 */}
      <div className="bg-gray-800 rounded-lg p-4">
        <div className="flex gap-3">
          {/* 搜索框 */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索文件名、标签或备注..."
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 标签过滤 */}
          {allTags.length > 0 && (
            <div className="flex gap-2 items-center">
              <Tag className="w-5 h-5 text-gray-400" />
              <select
                value=""
                onChange={(e) => {
                  const tag = e.target.value;
                  if (tag && !selectedTags.includes(tag)) {
                    setSelectedTags([...selectedTags, tag]);
                  }
                }}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">选择标签</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* 已选标签 */}
        {selectedTags.length > 0 && (
          <div className="flex gap-2 mt-3">
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-1 bg-blue-600 rounded text-sm"
              >
                {tag}
                <button
                  onClick={() => setSelectedTags(selectedTags.filter((t) => t !== tag))}
                  className="hover:bg-blue-700 rounded-full p-0.5"
                >
                  ×
                </button>
              </span>
            ))}
            <button
              onClick={() => setSelectedTags([])}
              className="text-sm text-gray-400 hover:text-white"
            >
              清除全部
            </button>
          </div>
        )}
      </div>

      {/* 文件列表 */}
      {files.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((file) => (
            <div
              key={file.id}
              className={`bg-gray-800 rounded-lg overflow-hidden border-2 transition-colors ${
                selectedFile === file.id
                  ? 'border-blue-500'
                  : 'border-transparent hover:border-gray-600'
              }`}
              onClick={() => setSelectedFile(file.id)}
            >
              {/* 缩略图区域 */}
              <div className="aspect-video bg-gray-900 relative group">
                <div className="w-full h-full flex items-center justify-center">
                  <File className="w-16 h-16 text-gray-600" />
                </div>
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <button className="p-3 bg-blue-600 rounded-full hover:bg-blue-700 transition-colors">
                    <Play className="w-6 h-6" />
                  </button>
                </div>
                <div className="absolute top-2 right-2 px-2 py-1 bg-black bg-opacity-75 rounded text-xs">
                  {OutputManager.formatDuration(file.info.duration)}
                </div>
              </div>

              {/* 文件信息 */}
              <div className="p-3">
                <h4 className="font-medium text-sm truncate mb-2">{file.info.filename}</h4>

                <div className="text-xs text-gray-400 space-y-1 mb-3">
                  <div className="flex justify-between">
                    <span>大小:</span>
                    <span>{OutputManager.formatFileSize(file.info.size)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>分辨率:</span>
                    <span>
                      {file.info.width}x{file.info.height}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>编码:</span>
                    <span>{file.info.codec.toUpperCase()}</span>
                  </div>
                </div>

                {/* 标签 */}
                {file.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {file.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* 操作按钮 */}
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyPath(file.id);
                    }}
                    className="flex-1 p-2 bg-gray-700 hover:bg-gray-600 rounded text-xs flex items-center justify-center gap-1"
                    title="复制路径"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenLocation(file.id);
                    }}
                    className="flex-1 p-2 bg-gray-700 hover:bg-gray-600 rounded text-xs flex items-center justify-center gap-1"
                    title="打开位置"
                  >
                    <FolderOpen className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(file.id);
                    }}
                    className="flex-1 p-2 bg-red-600 hover:bg-red-700 rounded text-xs flex items-center justify-center gap-1"
                    title="删除"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <File className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400">暂无输出文件</p>
          <p className="text-sm text-gray-500 mt-1">
            渲染完成后，文件将显示在这里
          </p>
        </div>
      )}
    </div>
  );
};
