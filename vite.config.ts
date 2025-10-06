import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // 预构建 Remotion 相关依赖以加快加载速度
    include: [
      '@remotion/player',
      'remotion',
      'zustand',
      '@supabase/supabase-js',
    ],
    exclude: [
      'lucide-react',
      '@remotion/bundler',
      '@remotion/renderer',
      '@remotion/cli',
      '@remotion/compositor-darwin-arm64',
      '@remotion/compositor-darwin-x64',
      '@remotion/compositor-linux-arm64-gnu',
      '@remotion/compositor-linux-arm64-musl',
      '@remotion/compositor-linux-x64-gnu',
      '@remotion/compositor-linux-x64-musl',
      '@remotion/compositor-win32-x64-msvc'
    ],
  },
  build: {
    // 代码分割策略
    rollupOptions: {
      output: {
        manualChunks: {
          // 将 Remotion 相关包分离到独立的 chunk
          'remotion-vendor': [
            '@remotion/player',
            'remotion'
          ],
          // 将其他大型依赖分离
          'vendor': [
            'react',
            'react-dom',
            'zustand',
            '@supabase/supabase-js'
          ],
        },
      },
      // 外部化不需要在浏览器中运行的包
      external: [
        '@remotion/bundler',
        '@remotion/renderer',
        '@remotion/cli',
        'prettier',
        'uglify-js',
        '@swc/core'
      ]
    },
    // 提高 chunk 大小警告阈值
    chunkSizeWarningLimit: 1000,
  },
  resolve: {
    alias: {
      // Vite路径别名
      '@': path.resolve(__dirname, './src'),
      // 为可选依赖提供空模块
      'prettier': 'data:text/javascript,export default {}',
      'uglify-js': 'data:text/javascript,export default {}',
      '@swc/core': 'data:text/javascript,export default {}',
    }
  },
  server: {
    // 预加载配置
    warmup: {
      clientFiles: [
        './src/main.tsx',
        './src/App.tsx',
        './src/index.css'
      ]
    }
  }
});
