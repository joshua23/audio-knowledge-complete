/**
 * QuickLoadingScreen - 超轻量级加载屏幕
 * 不依赖任何外部资源，内联所有样式
 */

import React from 'react';

export const QuickLoadingScreen: React.FC = () => {
  return (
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
        backgroundColor: '#0f172a',
        color: '#fff',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <svg
          width="60"
          height="60"
          viewBox="0 0 24 24"
          fill="none"
          style={{
            margin: '0 auto 20px',
            animation: 'spin 1s linear infinite',
          }}
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="2"
          />
          <path
            d="M12 2 A10 10 0 0 1 22 12"
            stroke="#10b981"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <h2 style={{
          fontSize: '24px',
          fontWeight: 600,
          margin: '0 0 8px 0',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}>
          VideoGen AI
        </h2>

        <p style={{
          fontSize: '14px',
          opacity: 0.7,
          margin: 0,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}>
          正在加载...
        </p>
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