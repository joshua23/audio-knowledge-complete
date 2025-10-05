/**
 * 渲染进度显示组件
 * 显示渲染进度、时间估算和状态信息
 */

import React from 'react';
import type { RenderProgress as RenderProgressType } from '../../types/render.types';
import { ProgressTracker } from '../../services/render/progress-tracker';

export interface RenderProgressProps {
  progress: RenderProgressType;
  showDetails?: boolean;
  className?: string;
}

export const RenderProgress: React.FC<RenderProgressProps> = ({
  progress,
  showDetails = true,
  className = '',
}) => {
  const {
    renderedFrames,
    totalFrames,
    percent,
    timeElapsed,
    timeRemaining,
    fps,
    stage,
  } = progress;

  // 获取阶段显示名称
  const stageName = ProgressTracker.getStageName(stage);

  // 格式化时间
  const elapsedStr = ProgressTracker.formatTime(timeElapsed);
  const remainingStr = ProgressTracker.formatTime(timeRemaining);

  // 获取进度条颜色
  const getProgressColor = () => {
    if (stage === 'failed') return 'bg-red-500';
    if (stage === 'completed') return 'bg-green-500';
    return 'bg-blue-500';
  };

  // 获取阶段图标
  const getStageIcon = () => {
    switch (stage) {
      case 'bundling':
        return '📦';
      case 'rendering':
        return '🎬';
      case 'encoding':
        return '⚙️';
      case 'finalizing':
        return '✨';
      case 'completed':
        return '✅';
      case 'failed':
        return '❌';
      default:
        return '⏳';
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {/* 阶段信息 */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getStageIcon()}</span>
          <span className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            {stageName}
          </span>
        </div>
        <span className="text-xl font-bold text-gray-900 dark:text-white">
          {percent.toFixed(1)}%
        </span>
      </div>

      {/* 进度条 */}
      <div className="w-full h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner mb-3">
        <div
          className={`h-full ${getProgressColor()} transition-all duration-300 ease-out rounded-full`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        >
          <div className="h-full w-full bg-gradient-to-r from-transparent to-white opacity-30 animate-pulse"></div>
        </div>
      </div>

      {/* 详细信息 */}
      {showDetails && (
        <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 dark:text-gray-400">
          {/* 帧数信息 */}
          <div className="flex flex-col">
            <span className="font-medium">渲染进度</span>
            <span className="text-gray-900 dark:text-gray-100">
              {renderedFrames.toLocaleString()} / {totalFrames.toLocaleString()} 帧
            </span>
          </div>

          {/* FPS */}
          <div className="flex flex-col">
            <span className="font-medium">渲染速度</span>
            <span className="text-gray-900 dark:text-gray-100">{fps.toFixed(1)} FPS</span>
          </div>

          {/* 已用时间 */}
          <div className="flex flex-col">
            <span className="font-medium">已用时间</span>
            <span className="text-gray-900 dark:text-gray-100">{elapsedStr}</span>
          </div>

          {/* 预计剩余时间 */}
          <div className="flex flex-col">
            <span className="font-medium">预计剩余</span>
            <span className="text-gray-900 dark:text-gray-100">
              {stage === 'completed' ? '完成' : remainingStr}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 简化版进度条（不显示详细信息）
 */
export const SimpleRenderProgress: React.FC<{
  progress: RenderProgressType;
  className?: string;
}> = ({ progress, className = '' }) => {
  return <RenderProgress progress={progress} showDetails={false} className={className} />;
};

/**
 * 环形进度指示器
 */
export const CircularRenderProgress: React.FC<{
  progress: RenderProgressType;
  size?: number;
  strokeWidth?: number;
  className?: string;
}> = ({ progress, size = 120, strokeWidth = 8, className = '' }) => {
  const { percent, stage } = progress;
  const stageName = ProgressTracker.getStageName(stage);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  const getStrokeColor = () => {
    if (stage === 'failed') return '#ef4444';
    if (stage === 'completed') return '#22c55e';
    return '#3b82f6';
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* 背景圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-gray-200 dark:text-gray-700"
        />
        {/* 进度圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getStrokeColor()}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300 ease-out"
        />
      </svg>
      {/* 中心文字 */}
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-gray-900 dark:text-white">
          {percent.toFixed(0)}%
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-400">{stageName}</span>
      </div>
    </div>
  );
};
