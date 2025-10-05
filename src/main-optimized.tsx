/**
 * 优化版的主入口文件
 * 实现渐进式加载策略
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// 快速渲染一个最小化的加载界面
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

const root = createRoot(rootElement);

// 先渲染一个简单的加载界面
root.render(
  <div
    style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(to bottom right, #111827, #1e3a8a, #111827)',
      color: 'white',
      fontFamily: 'system-ui, sans-serif',
    }}
  >
    <div style={{ textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>VideoGen AI</h1>
      <p style={{ opacity: 0.7 }}>正在初始化应用...</p>
    </div>
  </div>
);

// 延迟加载主应用
setTimeout(() => {
  import('./App').then(({ default: App }) => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  });
}, 50);