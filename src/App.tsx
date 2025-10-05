/**
 * Main Application Component
 * 集成所有模块的主应用入口 - 优化版本
 */

import { lazy, Suspense, useEffect } from 'react';
import { QuickLoadingScreen } from './components/QuickLoadingScreen';

// 延迟加载store和VideoPreview组件
const VideoPreview = lazy(() =>
  import('./pages/VideoPreview').then(module => ({
    default: module.VideoPreview
  }))
);

function App() {
  // Initialize with demo data if empty
  useEffect(() => {
    // 延迟导入store，避免阻塞初始渲染
    import('./stores').then(({ useProjectStore }) => {
      const state = useProjectStore.getState();

    // If no chapters exist, create a demo project
    if (state.chapters.length === 0) {
      // 延迟初始化演示数据，让页面先渲染
      setTimeout(() => {
        state.createProject('Demo Video Project');

        // Add sample chapters
        state.addChapter({
          id: 'ch1',
          title: '开场序列',
          durationInFrames: 300, // 5 seconds at 60fps
          scenes: [
            {
              id: 'scene1',
              type: 'fullscreen-title',
              durationInFrames: 300,
              content: {
                title: 'Remotion 视频演示',
                subtitle: '动态视频合成技术展示',
              },
            },
          ],
        });

        state.addChapter({
          id: 'ch2',
          title: '核心功能介绍',
          durationInFrames: 600, // 10 seconds
          scenes: [
            {
              id: 'scene2',
              type: 'title-content',
              durationInFrames: 600,
              content: {
                title: '核心功能',
                items: [
                  '动态场景生成',
                  '状态管理集成',
                  '播放器封装',
                  '数据转换层',
                ],
              },
            },
          ],
        });

        state.addChapter({
          id: 'ch3',
          title: '技术架构',
          durationInFrames: 600, // 10 seconds
          scenes: [
            {
              id: 'scene3',
              type: 'split-screen',
              durationInFrames: 600,
              content: {
                left: {
                  title: '前端技术',
                  items: ['React 18', 'TypeScript', 'Remotion 4.x', 'Tailwind CSS'],
                },
                right: {
                  title: '状态管理',
                  items: ['Zustand', 'Persist中间件', 'Optimized选择器', '键盘快捷键'],
                },
              },
            },
          ],
        });

        // Update video config
        state.updateVideoConfig({
          durationInFrames: 1500, // Total: 25 seconds
        });

        console.log('✅ Demo project initialized with sample chapters');
      }, 100);
    }
    });
  }, []);

  return (
    <Suspense fallback={<QuickLoadingScreen />}>
      <VideoPreview />
    </Suspense>
  );
}

export default App;