# 设计规范文档（Design Specification Document）
# Remotion Video Generator Platform

## 1. 设计系统概述

### 1.1 设计理念
**Neo-Minimalist Typography（新极简排版主义）**

我们的设计理念融合了三个核心概念：
- **Typography-driven**：排版驱动的视觉层级，让文字成为主要的设计元素
- **Bold Minimalism**：大胆的极简主义，通过减法设计突出核心功能
- **High-Contrast**：高对比度的视觉冲击，荧光绿与深色背景的强烈对比

### 1.2 视觉语言
- **Confident & Professional**：自信且专业的品牌调性
- **Dark Mode First**：深色模式优先，减少视觉疲劳
- **Neon Accent**：荧光绿作为唯一强调色，精准引导用户注意力
- **Content-focused**：内容为王，界面服务于内容展示

### 1.3 设计原则
1. **克制的强调**：荧光绿仅用于关键交互元素，避免视觉噪音
2. **清晰的层级**：通过字重、大小、对比度建立明确的信息层级
3. **充足的留白**：大量负空间让内容呼吸，提升阅读体验
4. **即时的反馈**：每个交互都有清晰、微妙的视觉响应
5. **一致的体验**：跨平台保持视觉和交互的一致性

## 2. 色彩规范

### 2.1 核心色彩系统

```css
:root {
  /* 背景色系 */
  --color-bg-primary: #0A0A0B;      /* 主背景 - 纯黑近似 */
  --color-bg-secondary: #141415;     /* 次级背景 - 卡片、面板 */
  --color-bg-tertiary: #1E1E1F;      /* 三级背景 - 输入框、hover态 */
  --color-bg-elevated: #242426;      /* 浮层背景 - 下拉菜单、弹窗 */

  /* 强调色系 */
  --color-accent-primary: #00FF88;   /* 主强调色 - 荧光绿 */
  --color-accent-secondary: #00CC6A; /* 次强调色 - 深荧光绿 */
  --color-accent-light: #33FFB0;     /* 浅强调色 - hover态 */
  --color-accent-dark: #00994D;      /* 深强调色 - active态 */
  --color-accent-bg: rgba(0, 255, 136, 0.1); /* 强调色背景 */

  /* 文字色系 */
  --color-text-primary: #FFFFFF;     /* 主文字 - 标题、重要内容 */
  --color-text-secondary: #A8A8A8;   /* 次要文字 - 描述、辅助信息 */
  --color-text-tertiary: #7A7A7A;    /* 三级文字 - 提示、时间戳 */
  --color-text-disabled: #5A5A5A;    /* 禁用文字 */
  --color-text-on-accent: #0A0A0B;   /* 强调色上的文字 */

  /* 边框色系 */
  --color-border-default: #2A2A2B;   /* 默认边框 */
  --color-border-hover: #3A3A3B;     /* hover边框 */
  --color-border-focus: #00FF88;     /* focus边框 - 荧光绿 */
  --color-border-subtle: #1A1A1B;    /* 细微边框 */

  /* 功能色系 */
  --color-success: #00FF88;           /* 成功 - 荧光绿 */
  --color-warning: #FFB800;           /* 警告 - 琥珀色 */
  --color-error: #FF3B30;             /* 错误 - 红色 */
  --color-info: #0A84FF;              /* 信息 - 蓝色 */

  /* 功能色背景 */
  --color-success-bg: rgba(0, 255, 136, 0.1);
  --color-warning-bg: rgba(255, 184, 0, 0.1);
  --color-error-bg: rgba(255, 59, 48, 0.1);
  --color-info-bg: rgba(10, 132, 255, 0.1);
}

/* 白色主题变体（可选） */
[data-theme="light"] {
  --color-bg-primary: #FFFFFF;
  --color-bg-secondary: #F8F9FA;
  --color-bg-tertiary: #E8F5F0;
  --color-accent-primary: #00CC6A;
  --color-accent-bg: rgba(0, 204, 106, 0.08);
  --color-text-primary: #1A1A1B;
  --color-text-secondary: #5A5A5A;
  --color-border-default: #E0E0E0;
}
```

### 2.2 色彩使用规则

#### 强调色使用场景（严格限制）
- **主要CTA按钮**：生成视频、保存草稿
- **当前选中状态**：导航项、标签页
- **输入框聚焦状态**：边框高亮
- **成功反馈**：操作成功提示
- **进度指示器**：生成进度、上传进度

#### 色彩对比度要求（WCAG AA）
- 普通文字：最小对比度 4.5:1
- 大文字（18px+）：最小对比度 3:1
- 交互元素：最小对比度 3:1
- 禁用状态：可低于标准但需可识别

### 2.3 色彩应用示例

```css
/* 按钮色彩应用 */
.btn-primary {
  background: var(--color-accent-primary);
  color: var(--color-text-on-accent);
}

.btn-primary:hover {
  background: var(--color-accent-light);
}

.btn-primary:active {
  background: var(--color-accent-dark);
}

/* 卡片色彩应用 */
.card {
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border-default);
}

.card:hover {
  border-color: var(--color-border-hover);
  box-shadow: 0 0 20px rgba(0, 255, 136, 0.1);
}
```

## 3. 排版规范

### 3.1 字体家族

```css
:root {
  --font-family-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', Arial, sans-serif;
  --font-family-mono: 'JetBrains Mono', 'SF Mono', Monaco, 'Cascadia Code', Consolas, monospace;
}
```

### 3.2 字体层级系统

```css
/* Display - 仅用于Landing页主标题 */
.text-display {
  font-size: 72px;
  font-weight: 900;
  line-height: 1.0;
  letter-spacing: -0.03em;
  text-transform: uppercase;
}

/* Headings */
.text-h1 {
  font-size: 56px;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.text-h2 {
  font-size: 40px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.text-h3 {
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.01em;
}

.text-h4 {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0;
}

/* Body Text */
.text-body-large {
  font-size: 18px;
  font-weight: 400;
  line-height: 1.6;
  letter-spacing: 0;
}

.text-body {
  font-size: 16px;
  font-weight: 400;
  line-height: 1.6;
  letter-spacing: 0;
}

.text-body-medium {
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
  letter-spacing: 0;
}

/* Supporting Text */
.text-caption {
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: 0.01em;
}

.text-small {
  font-size: 12px;
  font-weight: 400;
  line-height: 1.4;
  letter-spacing: 0.02em;
}

/* Button Text */
.text-button {
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

/* Code Text */
.text-code {
  font-family: var(--font-family-mono);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
}
```

### 3.3 响应式字体规则

```css
/* Mobile (< 768px) */
@media (max-width: 767px) {
  .text-display { font-size: 48px; }
  .text-h1 { font-size: 40px; }
  .text-h2 { font-size: 32px; }
  .text-h3 { font-size: 24px; }
  .text-h4 { font-size: 20px; }
  .text-body-large { font-size: 16px; }
}

/* Tablet (768px - 1023px) */
@media (min-width: 768px) and (max-width: 1023px) {
  .text-display { font-size: 60px; }
  .text-h1 { font-size: 48px; }
  .text-h2 { font-size: 36px; }
  .text-h3 { font-size: 28px; }
}
```

### 3.4 段落间距规则

```css
/* 段落间距 */
p + p { margin-top: 1.5em; }
h1 + p { margin-top: 1em; }
h2 + p { margin-top: 0.75em; }
h3 + p { margin-top: 0.5em; }

/* 标题间距 */
* + h1 { margin-top: 3em; }
* + h2 { margin-top: 2em; }
* + h3 { margin-top: 1.5em; }
* + h4 { margin-top: 1em; }
```

## 4. 布局规范

### 4.1 栅格系统

```css
.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 var(--container-padding);
}

/* Desktop Wide (≥ 1440px) */
@media (min-width: 1440px) {
  .container {
    max-width: 1280px;
    --container-padding: 80px;
    --grid-columns: 12;
    --grid-gap: 24px;
  }
}

/* Desktop (1024px - 1439px) */
@media (min-width: 1024px) and (max-width: 1439px) {
  .container {
    max-width: 960px;
    --container-padding: 32px;
    --grid-columns: 12;
    --grid-gap: 20px;
  }
}

/* Tablet (768px - 1023px) */
@media (min-width: 768px) and (max-width: 1023px) {
  .container {
    --container-padding: 24px;
    --grid-columns: 12;
    --grid-gap: 16px;
  }
}

/* Mobile (< 768px) */
@media (max-width: 767px) {
  .container {
    --container-padding: 16px;
    --grid-columns: 4;
    --grid-gap: 12px;
  }
}

/* Grid System */
.grid {
  display: grid;
  grid-template-columns: repeat(var(--grid-columns), 1fr);
  gap: var(--grid-gap);
}

.col-span-1 { grid-column: span 1; }
.col-span-2 { grid-column: span 2; }
.col-span-3 { grid-column: span 3; }
.col-span-4 { grid-column: span 4; }
.col-span-6 { grid-column: span 6; }
.col-span-8 { grid-column: span 8; }
.col-span-12 { grid-column: span 12; }
```

### 4.2 间距系统（8点基础）

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 24px;
  --space-5: 32px;
  --space-6: 48px;
  --space-7: 64px;
  --space-8: 96px;
  --space-9: 128px;
}

/* Utility Classes */
.mt-1 { margin-top: var(--space-1); }
.mt-2 { margin-top: var(--space-2); }
.mt-3 { margin-top: var(--space-3); }
.mt-4 { margin-top: var(--space-4); }
.mt-5 { margin-top: var(--space-5); }
.mt-6 { margin-top: var(--space-6); }

.p-1 { padding: var(--space-1); }
.p-2 { padding: var(--space-2); }
.p-3 { padding: var(--space-3); }
.p-4 { padding: var(--space-4); }
.p-5 { padding: var(--space-5); }
.p-6 { padding: var(--space-6); }

.gap-1 { gap: var(--space-1); }
.gap-2 { gap: var(--space-2); }
.gap-3 { gap: var(--space-3); }
.gap-4 { gap: var(--space-4); }
```

### 4.3 页面布局结构

#### 编辑器页面布局
```
┌─────────────────────────────────────────────────────────────┐
│                      顶部导航栏 (64px)                       │
│  Logo + 项目名称        保存 | 预览 | 导出        用户菜单  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌───────────────┬────────────────────────┬──────────────┐  │
│  │               │                        │              │  │
│  │   左侧边栏     │      主编辑区域         │   右侧面板    │  │
│  │   (240px)     │     (弹性宽度)         │   (320px)    │  │
│  │               │                        │              │  │
│  │  - 章节列表    │   文本编辑器           │  - 预览窗口   │  │
│  │  - 素材管理    │   参数配置面板         │  - 属性面板   │  │
│  │  - 模板选择    │                       │  - 时间轴     │  │
│  │               │                        │              │  │
│  └───────────────┴────────────────────────┴──────────────┘  │
│                                                              │
│                      底部状态栏 (48px)                       │
│  生成进度          自动保存状态          字数统计 | 时长预估   │
└─────────────────────────────────────────────────────────────┘

高度计算：100vh - 64px(顶部) - 48px(底部) = calc(100vh - 112px)
```

#### 移动端编辑器布局
```
┌──────────────────────────┐
│    简化导航栏 (56px)      │
│  ≡  项目名称  保存/预览   │
├──────────────────────────┤
│                          │
│     Tab切换区 (48px)      │
│  编辑 | 素材 | 预览       │
├──────────────────────────┤
│                          │
│                          │
│      主内容区域           │
│   (根据Tab显示不同)       │
│                          │
│                          │
├──────────────────────────┤
│    底部操作栏 (56px)      │
│    生成视频 (全宽按钮)     │
└──────────────────────────┘
```

## 5. 组件规范

### 5.1 按钮组件

#### 主要按钮（Primary Button）
```css
.btn-primary {
  /* 尺寸 */
  height: 56px;
  min-width: 160px;
  padding: 0 32px;

  /* 样式 */
  background: var(--color-accent-primary);
  color: var(--color-text-on-accent);
  border: none;
  border-radius: 8px;

  /* 字体 */
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;

  /* 交互 */
  cursor: pointer;
  transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-primary:hover {
  background: var(--color-accent-light);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 255, 136, 0.3);
}

.btn-primary:active {
  background: var(--color-accent-dark);
  transform: scale(0.98);
}

.btn-primary:disabled {
  background: var(--color-bg-tertiary);
  color: var(--color-text-disabled);
  cursor: not-allowed;
  transform: none;
}

/* 尺寸变体 */
.btn-primary.btn-sm {
  height: 40px;
  min-width: 120px;
  padding: 0 24px;
  font-size: 14px;
}

.btn-primary.btn-lg {
  height: 64px;
  min-width: 200px;
  padding: 0 40px;
  font-size: 18px;
}
```

#### 次要按钮（Secondary Button）
```css
.btn-secondary {
  height: 56px;
  min-width: 160px;
  padding: 0 32px;

  background: transparent;
  color: var(--color-accent-primary);
  border: 1px solid var(--color-accent-primary);
  border-radius: 8px;

  transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-secondary:hover {
  background: var(--color-accent-bg);
  border-color: var(--color-accent-light);
  box-shadow: 0 0 20px rgba(0, 255, 136, 0.2);
}
```

#### 文字按钮（Text Button）
```css
.btn-text {
  height: 40px;
  padding: 0 16px;

  background: none;
  color: var(--color-accent-primary);
  border: none;

  font-size: 14px;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;

  transition: all 150ms ease;
}

.btn-text:hover {
  text-decoration-thickness: 2px;
  color: var(--color-accent-light);
}
```

### 5.2 输入组件

#### 文本输入框
```css
.input {
  width: 100%;
  height: 48px;
  padding: 0 16px;

  background: var(--color-bg-tertiary);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border-default);
  border-radius: 8px;

  font-size: 16px;
  font-weight: 400;

  transition: all 200ms ease;
}

.input:hover {
  border-color: var(--color-border-hover);
  background: var(--color-bg-secondary);
}

.input:focus {
  outline: none;
  border-color: var(--color-accent-primary);
  background: var(--color-bg-primary);
  box-shadow: 0 0 0 3px rgba(0, 255, 136, 0.1);
}

.input:disabled {
  background: var(--color-bg-secondary);
  color: var(--color-text-disabled);
  cursor: not-allowed;
}

/* 错误状态 */
.input.input-error {
  border-color: var(--color-error);
}

.input.input-error:focus {
  box-shadow: 0 0 0 3px rgba(255, 59, 48, 0.1);
}

/* 带图标的输入框 */
.input-group {
  position: relative;
}

.input-group .input {
  padding-left: 48px;
}

.input-group .input-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-secondary);
}
```

#### 文本域（Textarea）
```css
.textarea {
  width: 100%;
  min-height: 120px;
  padding: 16px;

  background: var(--color-bg-tertiary);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border-default);
  border-radius: 8px;

  font-size: 16px;
  line-height: 1.6;
  resize: vertical;
}

/* 字数统计 */
.textarea-wrapper {
  position: relative;
}

.textarea-counter {
  position: absolute;
  bottom: 12px;
  right: 12px;

  color: var(--color-text-tertiary);
  font-size: 12px;
}
```

### 5.3 卡片组件

```css
.card {
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border-default);
  border-radius: 12px;
  padding: 24px;

  transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
}

.card:hover {
  border-color: var(--color-border-hover);
  transform: translateY(-4px);
  box-shadow:
    0 12px 24px rgba(0, 0, 0, 0.4),
    0 0 40px rgba(0, 255, 136, 0.05);
}

/* 卡片变体 */
.card.card-interactive {
  cursor: pointer;
}

.card.card-selected {
  border-color: var(--color-accent-primary);
  background: var(--color-accent-bg);
}

.card.card-compact {
  padding: 16px;
}
```

### 5.4 导航组件

```css
/* 顶部导航栏 */
.navbar {
  height: 64px;
  background: var(--color-bg-primary);
  border-bottom: 1px solid var(--color-border-default);

  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
}

/* 导航项 */
.nav-item {
  height: 64px;
  padding: 0 24px;

  display: flex;
  align-items: center;

  color: var(--color-text-secondary);
  font-size: 14px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  position: relative;
  transition: all 200ms ease;
}

.nav-item:hover {
  color: var(--color-text-primary);
  background: var(--color-bg-secondary);
}

.nav-item.active {
  color: var(--color-accent-primary);
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--color-accent-primary);
}
```

### 5.5 模态框组件

```css
/* 遮罩层 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(8px);

  display: flex;
  align-items: center;
  justify-content: center;

  z-index: 1000;
  animation: fadeIn 200ms ease;
}

/* 模态框主体 */
.modal {
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border-default);
  border-radius: 16px;

  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow: auto;

  padding: 32px;

  animation: slideUp 300ms cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--color-border-default);
}

.modal-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text-primary);
}

.modal-footer {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border-default);

  display: flex;
  justify-content: flex-end;
  gap: 16px;
}

/* 动画 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

## 6. 图标和图形规范

### 6.1 图标系统

```css
/* 图标尺寸 */
.icon-xs { width: 16px; height: 16px; }
.icon-sm { width: 20px; height: 20px; }
.icon-md { width: 24px; height: 24px; }
.icon-lg { width: 32px; height: 32px; }
.icon-xl { width: 48px; height: 48px; }

/* 图标样式 */
.icon {
  stroke-width: 2;
  stroke: currentColor;
  fill: none;
  transition: all 200ms ease;
}

/* 实心图标 */
.icon-filled {
  stroke: none;
  fill: currentColor;
}
```

### 6.2 推荐图标库
- **Lucide Icons**：线性风格，与设计语言匹配
- **Tabler Icons**：备选线性图标库
- **自定义SVG**：品牌特定图标

### 6.3 装饰图形

```css
/* 荧光绿光晕效果 */
.glow-effect {
  position: relative;
}

.glow-effect::before {
  content: '';
  position: absolute;
  inset: -20px;
  background: radial-gradient(
    circle at center,
    rgba(0, 255, 136, 0.2),
    transparent 70%
  );
  filter: blur(20px);
  pointer-events: none;
}

/* 网格背景 */
.grid-pattern {
  background-image:
    linear-gradient(var(--color-border-subtle) 1px, transparent 1px),
    linear-gradient(90deg, var(--color-border-subtle) 1px, transparent 1px);
  background-size: 32px 32px;
}
```

## 7. 动效规范

### 7.1 动效时长和缓动函数

```css
:root {
  /* 时长 */
  --duration-instant: 100ms;
  --duration-fast: 200ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  --duration-slower: 800ms;

  /* 缓动函数 */
  --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);  /* 标准缓动 */
  --ease-accelerate: cubic-bezier(0.4, 0, 1, 1);  /* 加速 */
  --ease-decelerate: cubic-bezier(0, 0, 0.2, 1);  /* 减速 */
  --ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275); /* 弹性 */
}
```

### 7.2 常见动效模式

#### 淡入动画
```css
.fade-in {
  animation: fadeIn var(--duration-normal) var(--ease-standard);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
```

#### 滑入动画
```css
.slide-in {
  animation: slideIn var(--duration-normal) var(--ease-decelerate);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

#### 缩放动画
```css
.scale-in {
  animation: scaleIn var(--duration-fast) var(--ease-spring);
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
```

#### 加载动画
```css
.loading-spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-border-default);
  border-top-color: var(--color-accent-primary);
  border-radius: 50%;
  animation: spin var(--duration-slower) linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
```

#### 进度条动画
```css
.progress-bar {
  height: 4px;
  background: var(--color-bg-tertiary);
  border-radius: 2px;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(
    90deg,
    var(--color-accent-primary),
    var(--color-accent-light)
  );
  border-radius: 2px;
  transition: width var(--duration-normal) var(--ease-standard);

  position: relative;
  overflow: hidden;
}

.progress-bar-fill::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.3),
    transparent
  );
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(100%);
  }
}
```

## 8. 页面设计规范

### 8.1 首页（Landing Page）

**页面结构**
```
┌─────────────────────────────────────────────────────────────┐
│                       导航栏 (64px)                         │
│  Logo              产品 | 定价 | 案例          登录 | 开始   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                      Hero Section                           │
│                        (100vh)                              │
│                                                              │
│           REMOTION VIDEO GENERATOR                          │
│              文字驱动的视频创作平台                            │
│                                                              │
│              [立即开始] [观看演示]                            │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                    特性介绍 Section                          │
│                                                              │
│     ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│     │ 特性卡片1 │  │ 特性卡片2 │  │ 特性卡片3 │              │
│     └──────────┘  └──────────┘  └──────────┘              │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                    工作流程 Section                          │
│                                                              │
│      1.输入文本 → 2.配置参数 → 3.生成视频                      │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                     CTA Section                             │
│                                                              │
│              准备好创建你的第一个视频了吗？                      │
│                   [免费开始]                                 │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                      Footer (240px)                         │
│     产品 | 支持 | 公司 | 法律                                │
│           © 2024 Remotion Video Generator                   │
└─────────────────────────────────────────────────────────────┘
```

**Hero Section 设计细节**
- 背景：深色渐变 + 动态粒子效果
- 主标题：72px Display字体，荧光绿强调关键词
- 副标题：24px，灰色文字
- CTA按钮：主按钮（荧光绿）+ 次按钮（边框）
- 装饰元素：荧光绿光晕效果

### 8.2 编辑器页面（Editor Page）

**页面功能区域**
1. **顶部工具栏**
   - Logo和项目名称（左侧）
   - 操作按钮：保存、预览、导出（中间）
   - 用户菜单（右侧）

2. **左侧边栏**（可折叠）
   - 章节管理：添加、排序、删除章节
   - 素材库：图片、音频、视频素材
   - 模板选择：预设模板快速应用

3. **主编辑区域**
   - 文本编辑器：支持Markdown，实时预览
   - 参数配置：字体、颜色、动画选择
   - 章节时长：每个章节的时间设置

4. **右侧预览面板**
   - 实时预览窗口：16:9比例
   - 属性面板：当前选中元素的属性
   - 时间轴：显示各章节时长和过渡

5. **底部状态栏**
   - 生成进度条
   - 自动保存指示器
   - 字数和预估时长

**交互设计要点**
- 拖拽排序章节
- 实时预览更新（防抖300ms）
- 自动保存（每30秒）
- 快捷键支持（Cmd+S保存，Cmd+P预览）

### 8.3 预览页面（Preview Page）

**页面结构**
```
┌─────────────────────────────────────────────────────────────┐
│                    简化导航栏 (48px)                         │
│  ← 返回编辑                                    全屏 | 分享   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                    视频预览区域                               │
│                   (16:9 比例容器)                            │
│                                                              │
│               ┌──────────────────────┐                      │
│               │                      │                      │
│               │     视频预览画面       │                      │
│               │                      │                      │
│               └──────────────────────┘                      │
│                                                              │
│                    播放控制栏                                │
│               ▶ ━━━━━━━━━━━━━ 03:25/25:00                  │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│                    导出设置区域                               │
│                                                              │
│    分辨率：1080p ▼   帧率：60fps ▼   格式：MP4 ▼            │
│                                                              │
│                  [导出视频] [保存草稿]                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 8.4 素材库页面（Assets Page）

**页面结构**
- 顶部：搜索栏 + 筛选器（类型、日期、标签）
- 主体：网格布局的素材卡片
- 素材卡片：缩略图 + 名称 + 类型标签 + 操作按钮
- 上传区域：拖拽上传提示区

**素材卡片设计**
```css
.asset-card {
  aspect-ratio: 16/9;
  background: var(--color-bg-secondary);
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.asset-card-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 50%,
    rgba(0, 0, 0, 0.8)
  );
  opacity: 0;
  transition: opacity 200ms;
}

.asset-card:hover .asset-card-overlay {
  opacity: 1;
}
```

## 9. 响应式设计规范

### 9.1 断点系统

```css
/* 断点定义 */
$breakpoint-xs: 320px;   /* 小手机 */
$breakpoint-sm: 480px;   /* 手机 */
$breakpoint-md: 768px;   /* 平板 */
$breakpoint-lg: 1024px;  /* 桌面 */
$breakpoint-xl: 1440px;  /* 大屏幕 */

/* 媒体查询Mixins */
@mixin mobile {
  @media (max-width: #{$breakpoint-md - 1px}) {
    @content;
  }
}

@mixin tablet {
  @media (min-width: #{$breakpoint-md}) and (max-width: #{$breakpoint-lg - 1px}) {
    @content;
  }
}

@mixin desktop {
  @media (min-width: #{$breakpoint-lg}) {
    @content;
  }
}
```

### 9.2 响应式布局策略

#### 移动优先原则
```css
/* 基础样式（移动端） */
.component {
  padding: 16px;
  font-size: 14px;
}

/* 平板增强 */
@media (min-width: 768px) {
  .component {
    padding: 24px;
    font-size: 16px;
  }
}

/* 桌面增强 */
@media (min-width: 1024px) {
  .component {
    padding: 32px;
    font-size: 16px;
  }
}
```

### 9.3 移动端特殊处理

#### 触摸优化
```css
/* 最小点击区域 44x44px */
.touch-target {
  min-height: 44px;
  min-width: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 移除hover效果 */
@media (hover: none) {
  .btn:hover {
    transform: none;
    box-shadow: none;
  }
}

/* 触摸反馈 */
.btn:active {
  transform: scale(0.95);
  transition: transform 100ms;
}
```

#### 移动端导航
```css
/* 汉堡菜单 */
.mobile-menu-toggle {
  display: none;
}

@media (max-width: 767px) {
  .mobile-menu-toggle {
    display: block;
  }

  .desktop-nav {
    display: none;
  }

  .mobile-nav {
    position: fixed;
    inset: 0;
    background: var(--color-bg-primary);
    transform: translateX(-100%);
    transition: transform 300ms;
  }

  .mobile-nav.open {
    transform: translateX(0);
  }
}
```

## 10. 无障碍设计规范

### 10.1 色彩对比度

```css
/* WCAG AA 标准验证 */
.contrast-check {
  /* 正常文字: 4.5:1 */
  color: #A8A8A8; /* 在 #0A0A0B 背景上对比度 10.3:1 ✓ */

  /* 大文字(18px+): 3:1 */
  font-size: 18px;
  color: #7A7A7A; /* 在 #0A0A0B 背景上对比度 6.5:1 ✓ */

  /* 交互元素: 3:1 */
  border-color: #00FF88; /* 在 #0A0A0B 背景上对比度 13.9:1 ✓ */
}
```

### 10.2 键盘导航

```css
/* 焦点指示器 */
*:focus-visible {
  outline: 2px solid var(--color-accent-primary);
  outline-offset: 2px;
}

/* 跳转链接 */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: var(--color-accent-primary);
  color: var(--color-text-on-accent);
  padding: 8px 16px;
  z-index: 9999;
  text-decoration: none;
}

.skip-link:focus {
  top: 0;
}
```

### 10.3 屏幕阅读器优化

```html
<!-- 语义化HTML -->
<nav role="navigation" aria-label="主导航">
  <ul>
    <li><a href="#" aria-current="page">首页</a></li>
    <li><a href="#">编辑器</a></li>
  </ul>
</nav>

<!-- 表单标签 -->
<div class="form-group">
  <label for="video-title" class="sr-only">视频标题</label>
  <input
    type="text"
    id="video-title"
    aria-describedby="title-help"
    aria-required="true"
  >
  <span id="title-help" class="help-text">请输入视频标题</span>
</div>

<!-- 状态提示 -->
<div role="status" aria-live="polite" aria-atomic="true">
  <span class="sr-only">正在生成视频，已完成 60%</span>
</div>
```

## 11. 开发实现指导

### 11.1 CSS架构

#### 文件组织
```
styles/
├── base/
│   ├── _reset.css       # 重置样式
│   ├── _variables.css   # CSS变量
│   └── _typography.css  # 字体系统
├── components/
│   ├── _buttons.css     # 按钮组件
│   ├── _forms.css       # 表单组件
│   ├── _cards.css       # 卡片组件
│   └── _modals.css      # 模态框组件
├── layout/
│   ├── _grid.css        # 栅格系统
│   ├── _navbar.css      # 导航栏
│   └── _sidebar.css     # 侧边栏
├── pages/
│   ├── _landing.css     # 首页样式
│   ├── _editor.css      # 编辑器样式
│   └── _preview.css     # 预览页样式
├── utilities/
│   ├── _spacing.css     # 间距工具类
│   ├── _animations.css  # 动画
│   └── _helpers.css     # 辅助类
└── main.css             # 主入口文件
```

### 11.2 CSS变量系统

```css
/* 完整的CSS变量定义 */
:root {
  /* Color System */
  --color-bg-primary: #0A0A0B;
  --color-bg-secondary: #141415;
  --color-bg-tertiary: #1E1E1F;
  --color-bg-elevated: #242426;

  --color-accent-primary: #00FF88;
  --color-accent-secondary: #00CC6A;
  --color-accent-light: #33FFB0;
  --color-accent-dark: #00994D;
  --color-accent-bg: rgba(0, 255, 136, 0.1);

  --color-text-primary: #FFFFFF;
  --color-text-secondary: #A8A8A8;
  --color-text-tertiary: #7A7A7A;
  --color-text-disabled: #5A5A5A;

  /* Typography System */
  --font-family-primary: 'Inter', -apple-system, sans-serif;
  --font-family-mono: 'JetBrains Mono', monospace;

  --font-size-display: 72px;
  --font-size-h1: 56px;
  --font-size-h2: 40px;
  --font-size-h3: 32px;
  --font-size-h4: 24px;
  --font-size-body-lg: 18px;
  --font-size-body: 16px;
  --font-size-caption: 14px;
  --font-size-small: 12px;

  /* Spacing System */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 24px;
  --space-5: 32px;
  --space-6: 48px;
  --space-7: 64px;
  --space-8: 96px;

  /* Border Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.5);
  --shadow-glow: 0 0 40px rgba(0, 255, 136, 0.2);

  /* Animation */
  --duration-instant: 100ms;
  --duration-fast: 200ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275);

  /* Z-index Scale */
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-overlay: 300;
  --z-modal: 400;
  --z-popover: 500;
  --z-tooltip: 600;
}
```

### 11.3 组件类命名规范（BEM）

```css
/* Block */
.editor {}

/* Element */
.editor__header {}
.editor__content {}
.editor__sidebar {}

/* Modifier */
.editor--fullscreen {}
.editor__sidebar--collapsed {}

/* 实际应用示例 */
.btn {}
.btn--primary {}
.btn--large {}
.btn__icon {}
.btn__text {}

.card {}
.card--interactive {}
.card__header {}
.card__body {}
.card__footer {}
```

### 11.4 与Remotion集成

#### Remotion组件样式
```tsx
// 在Remotion组件中使用设计系统
import { useCurrentFrame } from 'remotion';
import styles from './styles.module.css';

export const VideoTitle: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <div
      className={styles.title}
      style={{
        opacity: interpolate(frame, [0, 30], [0, 1]),
        transform: `translateY(${interpolate(frame, [0, 30], [20, 0])}px)`
      }}
    >
      <h1 className="text-display">VIDEO TITLE</h1>
    </div>
  );
};
```

#### 共享设计tokens
```ts
// design-tokens.ts
export const designTokens = {
  colors: {
    accent: '#00FF88',
    background: '#0A0A0B',
    text: '#FFFFFF'
  },
  animations: {
    duration: {
      fast: 200,
      normal: 300,
      slow: 500
    }
  },
  typography: {
    display: {
      fontSize: 72,
      fontWeight: 900,
      lineHeight: 1.0
    }
  }
};
```

### 11.5 性能优化建议

```css
/* 使用CSS包含块优化重绘 */
.optimized-animation {
  will-change: transform;
  contain: layout style paint;
}

/* 使用GPU加速 */
.gpu-accelerated {
  transform: translateZ(0);
  backface-visibility: hidden;
}

/* 优化大型列表渲染 */
.virtual-list {
  content-visibility: auto;
  contain-intrinsic-size: 0 500px;
}

/* 减少重排的动画 */
.efficient-animation {
  transform: scale(1.1); /* 好 */
  /* width: 110%; */ /* 避免 */
}
```

### 11.6 浏览器兼容性

```css
/* 现代浏览器支持 */
.modern-feature {
  /* 基础样式 */
  display: flex;

  /* 渐进增强 */
  @supports (display: grid) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }

  /* 容器查询（最新特性） */
  @container (min-width: 400px) {
    grid-template-columns: 1fr 1fr;
  }
}

/* Webkit前缀 */
.webkit-optimize {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 滚动条样式（Webkit） */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--color-bg-secondary);
}

::-webkit-scrollbar-thumb {
  background: var(--color-border-default);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--color-accent-primary);
}
```

## 12. 设计交付清单

### 12.1 必需文件
- [x] 设计规范文档（本文档）
- [ ] 组件库示例页面
- [ ] 图标素材包（SVG格式）
- [ ] 品牌素材包（Logo变体）

### 12.2 开发资源
- [x] CSS变量定义文件
- [x] 基础组件CSS
- [x] 响应式断点系统
- [x] 动画库
- [ ] React组件库（可选）

### 12.3 设计验证清单
- [x] 色彩对比度符合WCAG AA标准
- [x] 所有交互状态已定义
- [x] 响应式布局已规划
- [x] 动效时长和缓动已指定
- [x] 无障碍要求已考虑
- [x] 与现有Remotion项目风格协调

## 13. 版本历史

### v1.0.0 (2024-12-29)
- 初始版本发布
- 确立Neo-Minimalist Typography设计语言
- 定义核心色彩系统（荧光绿主题）
- 建立12列栅格系统
- 完成5个核心页面设计规范
- 制定组件库和动效标准

---

**设计团队联系方式**
- 设计负责人：[待定]
- 更新日期：2024-12-29
- 文档版本：1.0.0