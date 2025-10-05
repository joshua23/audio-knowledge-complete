/**
 * Video Preview Page - 视频预览页面
 * 集成所有模块：Player、Project Store、Dynamic Composition
 */

import React, { useEffect, useRef, lazy, Suspense, useState } from 'react';
import { buildPlayerConfig } from '@/remotion-player';
import { LazyPlayerWrapper } from '@/remotion-player/LazyPlayerWrapper';
import { useProjectStore, usePlayerStore, usePlayerKeyboardShortcuts, useOutputManager } from '@/stores';
import type { PlayerRef } from '@remotion/player';
import { RenderPanel } from '@/components/render/RenderPanel';
import { OutputFileList } from '@/components/output/OutputFileList';

// 延迟加载 DynamicComposition
const DynamicComposition = lazy(() =>
  import('@/remotion/dynamic').then(module => ({
    default: module.DynamicComposition
  }))
);

export const VideoPreview: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'render' | 'output'>('preview');

  // Project data from store
  const remotionProps = useProjectStore(state => state.exportToRemotionProps());
  const outputManager = useOutputManager();
  const videoConfig = useProjectStore(state => ({
    fps: state.fps,
    width: state.width,
    height: state.height,
    durationInFrames: state.durationInFrames || state.calculateTotalDuration(),
  }));

  // Player store
  const setPlayerRef = usePlayerStore(state => state.setPlayerRef);
  const playbackState = usePlayerStore(state => state.playbackState);
  const currentTime = usePlayerStore(state => state.currentTime);
  const duration = usePlayerStore(state => state.duration);
  const volume = usePlayerStore(state => state.volume);
  const isMuted = usePlayerStore(state => state.isMuted);
  const playbackRate = usePlayerStore(state => state.playbackRate);

  // Player actions
  const updateCurrentFrame = usePlayerStore(state => state.updateCurrentFrame);
  const updateDuration = usePlayerStore(state => state.updateDuration);
  const updatePlaybackState = usePlayerStore(state => state.updatePlaybackState);

  // Enable keyboard shortcuts
  usePlayerKeyboardShortcuts(true);

  // Set player ref on mount
  useEffect(() => {
    if (playerRef.current) {
      setPlayerRef(playerRef);
    }
  }, [setPlayerRef]);

  // Update duration on mount
  useEffect(() => {
    updateDuration(videoConfig.durationInFrames, videoConfig.fps);
  }, [videoConfig.durationInFrames, videoConfig.fps, updateDuration]);

  // Build player config
  const playerConfig = buildPlayerConfig(
    'DynamicComposition',
    videoConfig.fps,
    videoConfig.durationInFrames,
    {
      loop: false,
      autoPlay: false,
      playbackRate: 1,
      initialVolume: 0.7,
      initiallyMuted: false,
    }
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            🎬 Remotion 视频预览
          </h1>
          <p className="text-xl text-gray-300">
            动态视频合成预览 - 集成 Player、State Management 和 Dynamic Composition
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 justify-center">
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'preview'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            📺 预览
          </button>
          <button
            onClick={() => setActiveTab('render')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'render'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            🎬 渲染
          </button>
          <button
            onClick={() => setActiveTab('output')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'output'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            📁 输出文件
          </button>
        </div>

        {/* Preview Tab */}
        {activeTab === 'preview' && (
          <>
            {/* Main Player Section */}
            <div className="bg-gray-800 rounded-2xl shadow-2xl overflow-hidden mb-8">
          <div className="aspect-video bg-black">
            <Suspense fallback={
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#000',
              }}>
                <div style={{ color: '#fff' }}>加载组件中...</div>
              </div>
            }>
              <LazyPlayerWrapper
                config={playerConfig}
                component={DynamicComposition}
                inputProps={remotionProps}
                width={videoConfig.width}
                height={videoConfig.height}
                callbacks={{
                  onPlay: () => updatePlaybackState('playing' as any),
                  onPause: () => updatePlaybackState('paused' as any),
                  onEnded: () => updatePlaybackState('ended' as any),
                  onTimeUpdate: (frame: number) => updateCurrentFrame(frame, videoConfig.fps),
                }}
              />
            </Suspense>
          </div>

          {/* Player Info Bar */}
          <div className="bg-gray-700 px-6 py-4">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-6">
                <div>
                  <span className="text-gray-400">状态: </span>
                  <span className="text-white font-semibold capitalize">{playbackState}</span>
                </div>
                <div>
                  <span className="text-gray-400">时间: </span>
                  <span className="text-white font-mono">
                    {Math.floor(currentTime)}s / {Math.floor(duration)}s
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">音量: </span>
                  <span className="text-white font-mono">
                    {isMuted ? '🔇 静音' : `🔊 ${Math.round(volume * 100)}%`}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">速率: </span>
                  <span className="text-white font-mono">{playbackRate}x</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Video Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="text-2xl mr-2">📊</span>
              视频配置
            </h3>
            <div className="space-y-2 text-gray-300">
              <div className="flex justify-between">
                <span>分辨率:</span>
                <span className="font-mono">{videoConfig.width}×{videoConfig.height}</span>
              </div>
              <div className="flex justify-between">
                <span>帧率:</span>
                <span className="font-mono">{videoConfig.fps} FPS</span>
              </div>
              <div className="flex justify-between">
                <span>总帧数:</span>
                <span className="font-mono">{videoConfig.durationInFrames}</span>
              </div>
              <div className="flex justify-between">
                <span>时长:</span>
                <span className="font-mono">
                  {Math.floor(videoConfig.durationInFrames / videoConfig.fps)}s
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="text-2xl mr-2">🎭</span>
              章节信息
            </h3>
            <div className="space-y-2 text-gray-300">
              <div className="flex justify-between">
                <span>章节数:</span>
                <span className="font-mono">{remotionProps.chapters.length}</span>
              </div>
              <div className="flex justify-between">
                <span>主题:</span>
                <span className="capitalize">{remotionProps.theme?.name || 'Dark'}</span>
              </div>
              <div className="flex justify-between">
                <span>背景音乐:</span>
                <span>{remotionProps.backgroundMusic ? '✓ 已配置' : '✗ 未配置'}</span>
              </div>
              <div className="flex justify-between">
                <span>Logo:</span>
                <span>{remotionProps.logoUrl ? '✓ 已配置' : '✗ 未配置'}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="text-2xl mr-2">⌨️</span>
              快捷键
            </h3>
            <div className="space-y-2 text-sm text-gray-300">
              <div><kbd className="kbd">Space</kbd> 播放/暂停</div>
              <div><kbd className="kbd">←/→</kbd> 后退/前进 5s</div>
              <div><kbd className="kbd">M</kbd> 静音</div>
              <div><kbd className="kbd">F</kbd> 全屏</div>
              <div><kbd className="kbd">↑/↓</kbd> 音量调节</div>
            </div>
          </div>
        </div>

        {/* Chapters List */}
        {remotionProps.chapters.length > 0 && (
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center">
              <span className="text-2xl mr-2">📑</span>
              章节列表
            </h3>
            <div className="space-y-3">
              {remotionProps.chapters.map((chapter: any, index: number) => (
                <div
                  key={chapter.id}
                  className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-white">{chapter.title}</h4>
                        <p className="text-sm text-gray-400">
                          {chapter.scenes.length} 个场景
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-mono">
                        {Math.floor(chapter.durationInFrames / videoConfig.fps)}s
                      </div>
                      <div className="text-xs text-gray-400">
                        {chapter.durationInFrames} 帧
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {remotionProps.chapters.length === 0 && (
          <div className="bg-yellow-900/30 border-2 border-yellow-600 rounded-xl p-8 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold text-yellow-400 mb-2">暂无章节数据</h3>
            <p className="text-gray-300 mb-4">
              项目中还没有添加任何章节。请使用 Project Store 添加章节数据。
            </p>
            <p className="text-sm text-gray-400">
              提示: 使用 <code className="bg-gray-800 px-2 py-1 rounded">useProjectStore.getState().addChapter()</code> 添加章节
            </p>
          </div>
        )}

        {/* Integration Info */}
        <div className="mt-8 bg-green-900/30 border border-green-600 rounded-xl p-6">
          <h3 className="text-xl font-bold text-green-400 mb-3 flex items-center">
            <span className="text-2xl mr-2">✅</span>
            模块集成状态
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <span className="text-green-400 mr-2">✓</span>
                <span className="text-white font-semibold">Data Conversion Layer</span>
              </div>
              <p className="text-gray-400 text-xs">数据转换层已集成</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <span className="text-green-400 mr-2">✓</span>
                <span className="text-white font-semibold">Dynamic Composition</span>
              </div>
              <p className="text-gray-400 text-xs">动态场景组件已集成</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <span className="text-green-400 mr-2">✓</span>
                <span className="text-white font-semibold">Player Integration</span>
              </div>
              <p className="text-gray-400 text-xs">播放器封装已集成</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <span className="text-green-400 mr-2">✓</span>
                <span className="text-white font-semibold">State Management</span>
              </div>
              <p className="text-gray-400 text-xs">Zustand 状态管理已集成</p>
            </div>
          </div>
        </div>
          </>
        )}

        {/* Render Tab */}
        {activeTab === 'render' && (
          <div className="max-w-5xl mx-auto">
            <RenderPanel />
          </div>
        )}

        {/* Output Tab */}
        {activeTab === 'output' && (
          <div className="max-w-6xl mx-auto">
            <OutputFileList outputManager={outputManager} />
          </div>
        )}
      </div>

      <style>{`
        .kbd {
          background-color: #374151;
          border: 1px solid #4b5563;
          border-radius: 4px;
          padding: 2px 6px;
          font-family: monospace;
          font-size: 0.875rem;
          color: #f3f4f6;
        }
      `}</style>
    </div>
  );
};

export default VideoPreview;
