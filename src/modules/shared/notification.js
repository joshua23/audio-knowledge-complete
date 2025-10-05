/**
 * 通知提示功能
 * 提供统一的消息通知UI组件
 */

import { createElement, setStyles } from './dom-utils.js';

// 通知类型样式配置
const NOTIFICATION_STYLES = {
  success: {
    background: '#00FF88',
    color: '#0A0A0B'
  },
  error: {
    background: '#FF3B30',
    color: '#FFFFFF'
  },
  warning: {
    background: '#FFB800',
    color: '#0A0A0B'
  },
  info: {
    background: '#0A84FF',
    color: '#FFFFFF'
  }
};

// 动画样式
const ANIMATIONS = `
  @keyframes notificationSlideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes notificationSlideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;

// 注入动画样式（只执行一次）
let animationStylesInjected = false;

function injectAnimationStyles() {
  if (animationStylesInjected) return;

  const style = createElement('style');
  style.textContent = ANIMATIONS;
  document.head.appendChild(style);
  animationStylesInjected = true;
}

/**
 * 显示通知消息
 * @param {string} message - 消息内容
 * @param {string} type - 消息类型 (success, error, warning, info)
 * @param {number} duration - 显示时长（毫秒）
 * @returns {HTMLElement} 通知元素
 */
export function showNotification(message, type = 'info', duration = 3000) {
  // 确保动画样式已注入
  injectAnimationStyles();

  const styles = NOTIFICATION_STYLES[type] || NOTIFICATION_STYLES.info;

  // 创建通知元素
  const notification = createElement('div', 'notification', {
    role: 'alert',
    'aria-live': 'polite'
  });

  setStyles(notification, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    background: styles.background,
    color: styles.color,
    padding: '16px 24px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    zIndex: '10000',
    animation: 'notificationSlideIn 0.3s ease',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    maxWidth: '400px',
    wordBreak: 'break-word'
  });

  notification.textContent = message;

  // 添加到页面
  document.body.appendChild(notification);

  // 自动移除
  if (duration > 0) {
    setTimeout(() => {
      dismissNotification(notification);
    }, duration);
  }

  return notification;
}

/**
 * 移除通知消息
 * @param {HTMLElement} notification - 通知元素
 */
export function dismissNotification(notification) {
  if (!notification || !notification.parentNode) return;

  // 添加退出动画
  notification.style.animation = 'notificationSlideOut 0.3s ease';

  // 动画结束后移除元素
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 300);
}

/**
 * 显示加载提示
 * @param {string} message - 加载消息
 * @returns {Object} 包含更新和关闭方法的对象
 */
export function showLoading(message = '加载中...') {
  const loadingOverlay = createElement('div', 'loading-overlay', {
    id: 'globalLoadingOverlay'
  });

  setStyles(loadingOverlay, {
    position: 'fixed',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    background: 'rgba(10, 10, 11, 0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: '9999'
  });

  const loadingContent = createElement('div', 'loading-content');
  setStyles(loadingContent, {
    textAlign: 'center',
    color: '#FFFFFF'
  });

  // 创建加载动画
  const spinner = createElement('div', 'loading-spinner');
  setStyles(spinner, {
    width: '48px',
    height: '48px',
    border: '3px solid rgba(255, 255, 255, 0.1)',
    borderTop: '3px solid #00FF88',
    borderRadius: '50%',
    margin: '0 auto 20px',
    animation: 'spin 1s linear infinite'
  });

  // 创建加载文字
  const loadingText = createElement('p', 'loading-text');
  setStyles(loadingText, {
    margin: '0',
    fontSize: '16px',
    fontWeight: '500'
  });
  loadingText.textContent = message;

  // 创建副标题（可选）
  const loadingSubtext = createElement('p', 'loading-subtext');
  setStyles(loadingSubtext, {
    margin: '10px 0 0',
    fontSize: '14px',
    color: '#A8A8A8'
  });

  loadingContent.appendChild(spinner);
  loadingContent.appendChild(loadingText);
  loadingContent.appendChild(loadingSubtext);
  loadingOverlay.appendChild(loadingContent);

  // 添加旋转动画样式
  if (!document.querySelector('#spinnerAnimation')) {
    const style = createElement('style', null, { id: 'spinnerAnimation' });
    style.textContent = `
      @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(loadingOverlay);

  // 返回控制对象
  return {
    updateText(text) {
      loadingText.textContent = text;
    },
    updateSubtext(text) {
      loadingSubtext.textContent = text;
    },
    hide() {
      if (loadingOverlay.parentNode) {
        loadingOverlay.parentNode.removeChild(loadingOverlay);
      }
    }
  };
}

/**
 * 隐藏全局加载提示
 */
export function hideLoading() {
  const overlay = document.getElementById('globalLoadingOverlay');
  if (overlay && overlay.parentNode) {
    overlay.parentNode.removeChild(overlay);
  }
}

/**
 * 显示确认对话框
 * @param {string} message - 确认消息
 * @param {string} confirmText - 确认按钮文字
 * @param {string} cancelText - 取消按钮文字
 * @returns {Promise<boolean>} 用户选择结果
 */
export function showConfirm(message, confirmText = '确定', cancelText = '取消') {
  return new Promise((resolve) => {
    // 使用原生confirm作为临时方案
    // 在实际项目中应该实现自定义的确认框UI
    const result = window.confirm(message);
    resolve(result);
  });
}

/**
 * 显示输入对话框
 * @param {string} message - 提示消息
 * @param {string} defaultValue - 默认值
 * @returns {Promise<string|null>} 用户输入的值
 */
export function showPrompt(message, defaultValue = '') {
  return new Promise((resolve) => {
    // 使用原生prompt作为临时方案
    // 在实际项目中应该实现自定义的输入框UI
    const result = window.prompt(message, defaultValue);
    resolve(result);
  });
}