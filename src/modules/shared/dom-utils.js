/**
 * DOM 操作工具函数
 * 提供常用的 DOM 操作辅助方法
 */

/**
 * 安全获取DOM元素
 * @param {string} selector - CSS选择器
 * @returns {Element|null}
 */
export function getElement(selector) {
  return document.querySelector(selector);
}

/**
 * 安全获取多个DOM元素
 * @param {string} selector - CSS选择器
 * @returns {NodeList}
 */
export function getElements(selector) {
  return document.querySelectorAll(selector);
}

/**
 * 创建带类名的元素
 * @param {string} tagName - 标签名
 * @param {string|string[]} classNames - 类名或类名数组
 * @param {Object} attributes - 额外的属性
 * @returns {HTMLElement}
 */
export function createElement(tagName, classNames = [], attributes = {}) {
  const element = document.createElement(tagName);

  // 处理 classNames 为 null 或 undefined 的情况
  if (classNames === null || classNames === undefined) {
    classNames = [];
  } else if (typeof classNames === 'string') {
    classNames = [classNames];
  }

  if (Array.isArray(classNames) && classNames.length > 0) {
    element.className = classNames.join(' ');
  }

  Object.entries(attributes).forEach(([key, value]) => {
    if (key === 'dataset') {
      Object.entries(value).forEach(([dataKey, dataValue]) => {
        element.dataset[dataKey] = dataValue;
      });
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(element.style, value);
    } else {
      element.setAttribute(key, value);
    }
  });

  return element;
}

/**
 * 显示元素
 * @param {Element|string} elementOrSelector
 * @param {string} displayType - 显示类型，默认为 'block'
 */
export function showElement(elementOrSelector, displayType = 'block') {
  const element = typeof elementOrSelector === 'string'
    ? getElement(elementOrSelector)
    : elementOrSelector;

  if (element) {
    element.style.display = displayType;
  }
}

/**
 * 隐藏元素
 * @param {Element|string} elementOrSelector
 */
export function hideElement(elementOrSelector) {
  const element = typeof elementOrSelector === 'string'
    ? getElement(elementOrSelector)
    : elementOrSelector;

  if (element) {
    element.style.display = 'none';
  }
}

/**
 * 切换元素显示状态
 * @param {Element|string} elementOrSelector
 * @param {string} displayType - 显示时的类型
 */
export function toggleElement(elementOrSelector, displayType = 'block') {
  const element = typeof elementOrSelector === 'string'
    ? getElement(elementOrSelector)
    : elementOrSelector;

  if (element) {
    if (element.style.display === 'none' || !element.style.display) {
      element.style.display = displayType;
    } else {
      element.style.display = 'none';
    }
  }
}

/**
 * 添加事件监听器（支持批量）
 * @param {Element|string} elementOrSelector
 * @param {Object} events - 事件映射对象 { eventName: handler }
 */
export function addEventListeners(elementOrSelector, events) {
  const element = typeof elementOrSelector === 'string'
    ? getElement(elementOrSelector)
    : elementOrSelector;

  if (element && events) {
    Object.entries(events).forEach(([eventName, handler]) => {
      element.addEventListener(eventName, handler);
    });
  }
}

/**
 * 批量添加事件监听器到多个元素
 * @param {string} selector
 * @param {string} eventName
 * @param {Function} handler
 */
export function addEventToElements(selector, eventName, handler) {
  const elements = getElements(selector);
  elements.forEach(element => {
    element.addEventListener(eventName, handler);
  });
}

/**
 * 设置元素内容（支持HTML）
 * @param {Element|string} elementOrSelector
 * @param {string} content
 * @param {boolean} isHTML - 是否设置HTML内容
 */
export function setContent(elementOrSelector, content, isHTML = false) {
  const element = typeof elementOrSelector === 'string'
    ? getElement(elementOrSelector)
    : elementOrSelector;

  if (element) {
    if (isHTML) {
      element.innerHTML = content;
    } else {
      element.textContent = content;
    }
  }
}

/**
 * 获取表单字段值
 * @param {string} selector
 * @returns {string}
 */
export function getFieldValue(selector) {
  const field = getElement(selector);
  return field ? field.value : '';
}

/**
 * 设置表单字段值
 * @param {string} selector
 * @param {string} value
 */
export function setFieldValue(selector, value) {
  const field = getElement(selector);
  if (field) {
    field.value = value;
  }
}

/**
 * 切换类名
 * @param {Element|string} elementOrSelector
 * @param {string} className
 * @param {boolean} force - 强制添加或移除
 */
export function toggleClass(elementOrSelector, className, force) {
  const element = typeof elementOrSelector === 'string'
    ? getElement(elementOrSelector)
    : elementOrSelector;

  if (element) {
    if (force !== undefined) {
      element.classList.toggle(className, force);
    } else {
      element.classList.toggle(className);
    }
  }
}

/**
 * 批量设置样式
 * @param {Element|string} elementOrSelector
 * @param {Object} styles
 */
export function setStyles(elementOrSelector, styles) {
  const element = typeof elementOrSelector === 'string'
    ? getElement(elementOrSelector)
    : elementOrSelector;

  if (element && styles) {
    Object.assign(element.style, styles);
  }
}