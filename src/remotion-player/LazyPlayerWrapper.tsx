/**
 * LazyPlayerWrapper - 优化版的 Remotion Player 包装器
 * 实现延迟加载和渐进式初始化
 */

import React, { lazy, Suspense, useEffect, useState } from 'react';
import type { PlayerWrapperProps } from './PlayerWrapper';

// 延迟加载原始 PlayerWrapper
const PlayerWrapper = lazy(() => import('./PlayerWrapper'));

// 简单的加载占位符
const PlayerLoadingPlaceholder: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#000',
        color: '#fff',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            width: '50px',
            height: '50px',
            margin: '0 auto 16px',
            border: '3px solid rgba(255, 255, 255, 0.2)',
            borderTopColor: '#10b981',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
        <p style={{ margin: 0, opacity: 0.8 }}>正在加载播放器...</p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

/**
 * LazyPlayerWrapper - 带有延迟加载的播放器包装器
 */
export const LazyPlayerWrapper: React.FC<PlayerWrapperProps> = (props) => {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    // 延迟加载播放器，给页面初始化留出时间
    const timer = setTimeout(() => {
      setShouldLoad(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (!shouldLoad) {
    return <PlayerLoadingPlaceholder width={props.width} height={props.height} />;
  }

  return (
    <Suspense fallback={<PlayerLoadingPlaceholder width={props.width} height={props.height} />}>
      <PlayerWrapper {...props} />
    </Suspense>
  );
};

export default LazyPlayerWrapper;