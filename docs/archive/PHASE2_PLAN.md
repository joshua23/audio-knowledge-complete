# 🚀 Phase 2: 本地渲染功能 - 开发计划

**开始时间**: 2025-10-05
**预计时长**: 2-3 天
**状态**: 🔄 进行中

---

## 📋 概述

Phase 2 的目标是实现本地视频渲染功能，让用户能够将创建的视频项目渲染成实际的视频文件。

---

## 🎯 核心目标

1. ✅ 集成 Remotion 渲染引擎
2. ✅ 实现渲染进度追踪
3. ✅ 创建渲染配置界面
4. ✅ 输出文件管理
5. ✅ 错误处理和重试机制

---

## 🏗️ 技术方案

### 渲染引擎选择

**方案A: Remotion Lambda (云渲染)**
- ❌ 需要 AWS 配置
- ❌ 有成本
- ✅ 速度快
- ✅ 可扩展

**方案B: Remotion CLI (本地渲染)** ⭐ **推荐**
- ✅ 本地运行，无额外成本
- ✅ 完全控制
- ❌ 速度较慢（取决于硬件）
- ✅ 适合开发和小规模使用

**方案C: @remotion/renderer (Node.js API)** ⭐ **最终选择**
- ✅ 编程控制，灵活性高
- ✅ 可以实现进度追踪
- ✅ 错误处理更好
- ✅ 适合集成到应用中

---

## 📦 技术栈

```yaml
核心库:
  - @remotion/renderer: ^4.0.355  # 渲染引擎
  - @remotion/bundler: ^4.0.355   # 打包工具

进度追踪:
  - Socket.io: ^4.7.0             # 实时通信（可选）
  - 或使用 Server-Sent Events     # 轻量级方案

文件管理:
  - fs-extra: ^11.0.0             # 文件操作
  - archiver: ^7.0.0              # 压缩（可选）

UI组件:
  - 复用现有 Tailwind CSS
  - 添加进度条组件
```

---

## 📁 文件结构

```
src/
├── services/
│   └── render/
│       ├── remotion-renderer.ts      # Remotion 渲染器封装
│       ├── render-queue.ts           # 渲染队列管理
│       ├── progress-tracker.ts       # 进度追踪
│       └── output-manager.ts         # 输出文件管理
├── components/
│   └── render/
│       ├── RenderPanel.tsx           # 渲染面板
│       ├── RenderProgress.tsx        # 进度条组件
│       ├── RenderSettings.tsx        # 渲染配置
│       └── RenderHistory.tsx         # 渲染历史
├── stores/
│   └── render-store.ts               # 渲染状态管理
└── types/
    └── render.types.ts               # 渲染类型定义
```

---

## 🔧 实现步骤

### Task 2.1: 渲染引擎集成 (第1天)

**目标**: 实现基础的视频渲染功能

#### 子任务:
1. [ ] 安装依赖包
   ```bash
   npm install @remotion/renderer @remotion/bundler fs-extra
   ```

2. [ ] 创建渲染器封装
   ```typescript
   // src/services/render/remotion-renderer.ts
   export class RemotionRenderer {
     async render(config: RenderConfig): Promise<string>
     async getCompositions(): Promise<Composition[]>
     async validateConfig(config: RenderConfig): boolean
   }
   ```

3. [ ] 实现基础渲染功能
   - 读取项目配置
   - 调用 Remotion 渲染 API
   - 保存输出文件

4. [ ] 单元测试
   ```bash
   npm run test -- src/services/render/
   ```

**预期产出**:
- ✅ `remotion-renderer.ts` + 测试
- ✅ 能够成功渲染简单视频

---

### Task 2.2: 渲染进度追踪 (第1天)

**目标**: 实时显示渲染进度

#### 子任务:
1. [ ] 创建进度追踪器
   ```typescript
   // src/services/render/progress-tracker.ts
   export class ProgressTracker {
     onProgress(callback: (progress: RenderProgress) => void)
     getCurrentProgress(): RenderProgress
     reset(): void
   }
   ```

2. [ ] 集成到渲染器
   ```typescript
   renderer.onProgress((progress) => {
     console.log(`Rendering: ${progress.percent}%`);
   });
   ```

3. [ ] 创建 UI 组件
   ```tsx
   // src/components/render/RenderProgress.tsx
   export const RenderProgress: React.FC<{
     progress: number;
     currentFrame: number;
     totalFrames: number;
     timeElapsed: number;
     timeRemaining: number;
   }>
   ```

4. [ ] 集成到状态管理
   ```typescript
   // src/stores/render-store.ts
   export const useRenderStore = create<RenderState>()
   ```

**预期产出**:
- ✅ 实时进度追踪
- ✅ 美观的进度条 UI
- ✅ 预估剩余时间

---

### Task 2.3: 渲染配置界面 (第2天)

**目标**: 用户可配置渲染参数

#### 子任务:
1. [ ] 创建配置界面
   ```tsx
   // src/components/render/RenderSettings.tsx
   export const RenderSettings: React.FC = () => {
     return (
       <div>
         <select name="codec">h264 | h265 | vp9</select>
         <select name="quality">low | medium | high</select>
         <input type="number" name="concurrency" />
         <select name="imageFormat">jpeg | png</select>
       </div>
     );
   };
   ```

2. [ ] 配置持久化
   ```typescript
   // 保存到 localStorage
   const savedConfig = localStorage.getItem('render-config');
   ```

3. [ ] 预设模板
   ```typescript
   const presets = {
     'high-quality': { codec: 'h265', quality: 100 },
     'web-optimized': { codec: 'h264', quality: 80 },
     'fast-preview': { codec: 'h264', quality: 50 }
   };
   ```

**预期产出**:
- ✅ 渲染配置界面
- ✅ 配置持久化
- ✅ 预设模板

---

### Task 2.4: 输出文件管理 (第2天)

**目标**: 管理渲染输出的视频文件

#### 子任务:
1. [ ] 输出路径管理
   ```typescript
   // src/services/render/output-manager.ts
   export class OutputManager {
     generateOutputPath(projectId: string): string
     saveMetadata(videoPath: string, metadata: Metadata): void
     getOutputHistory(): OutputFile[]
     deleteOutput(videoPath: string): void
   }
   ```

2. [ ] 文件信息展示
   ```tsx
   // 显示：文件大小、时长、分辨率、编码格式
   <OutputInfo
     size="45.2 MB"
     duration="60s"
     resolution="1920x1080"
     codec="H.264"
   />
   ```

3. [ ] 操作功能
   - 打开文件位置
   - 复制文件路径
   - 重新渲染
   - 删除文件

**预期产出**:
- ✅ 输出文件管理器
- ✅ 文件信息展示
- ✅ 便捷操作

---

### Task 2.5: 错误处理和重试 (第3天)

**目标**: 处理渲染错误并支持重试

#### 子任务:
1. [ ] 错误分类
   ```typescript
   enum RenderErrorType {
     INVALID_CONFIG = 'invalid_config',
     RENDERING_FAILED = 'rendering_failed',
     OUT_OF_MEMORY = 'out_of_memory',
     TIMEOUT = 'timeout',
     FILE_WRITE_ERROR = 'file_write_error'
   }
   ```

2. [ ] 错误处理
   ```typescript
   try {
     await renderer.render(config);
   } catch (error) {
     const errorType = classifyError(error);
     if (errorType === RenderErrorType.TIMEOUT) {
       // 自动重试
       await retry(config, { maxAttempts: 3 });
     } else {
       // 显示错误信息
       showErrorNotification(error);
     }
   }
   ```

3. [ ] 重试机制
   ```typescript
   async function retry(
     config: RenderConfig,
     options: { maxAttempts: number; delay: number }
   ) {
     // 指数退避重试
   }
   ```

4. [ ] 错误日志
   ```typescript
   // 保存错误日志到文件
   logger.error('Render failed', { config, error, timestamp });
   ```

**预期产出**:
- ✅ 完善的错误处理
- ✅ 自动重试机制
- ✅ 错误日志记录

---

### Task 2.6: 渲染队列 (第3天) - 可选

**目标**: 支持多个渲染任务排队

#### 子任务:
1. [ ] 队列管理
   ```typescript
   // src/services/render/render-queue.ts
   export class RenderQueue {
     add(task: RenderTask): void
     remove(taskId: string): void
     getQueue(): RenderTask[]
     processNext(): Promise<void>
   }
   ```

2. [ ] 并发控制
   ```typescript
   const MAX_CONCURRENT_RENDERS = 2;
   ```

3. [ ] 队列 UI
   ```tsx
   <RenderQueue
     tasks={queueTasks}
     onCancel={cancelTask}
     onPause={pauseTask}
     onResume={resumeTask}
   />
   ```

**预期产出**:
- ✅ 渲染队列管理
- ✅ 并发控制
- ✅ 队列可视化

---

## 🧪 测试策略

### 单元测试
```bash
# 测试渲染器核心功能
npm run test -- src/services/render/

# 覆盖率目标: 80%+
```

### 集成测试
```bash
# 测试完整渲染流程
npm run test:integration -- render-flow.test.ts
```

### E2E 测试
```bash
# Playwright 测试渲染 UI
npx playwright test tests/e2e/render.spec.ts
```

---

## 📊 性能指标

### 渲染性能
- **目标**: 1080p 60fps 视频，1分钟内容约需 2-5 分钟渲染
- **优化**: 使用并发渲染，利用多核 CPU

### 内存使用
- **监控**: 渲染过程内存占用
- **限制**: 不超过 2GB

### 文件大小
- **h264 高质量**: 约 3-5 MB/分钟
- **h264 中等质量**: 约 1-2 MB/分钟

---

## 🎨 UI 设计

### 渲染面板布局

```
┌─────────────────────────────────────┐
│        🎬 视频渲染                   │
├─────────────────────────────────────┤
│                                     │
│  渲染设置                           │
│  ┌───────────────────────────┐     │
│  │ 编码: H.264  质量: 高     │     │
│  │ 并发: 4      格式: MP4    │     │
│  └───────────────────────────┘     │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  ████████████░░░░░░░  65%   │   │
│  │                              │   │
│  │  帧 390/600                  │   │
│  │  已用时间: 2m 15s            │   │
│  │  预计剩余: 1m 10s            │   │
│  └─────────────────────────────┘   │
│                                     │
│  [暂停] [取消]                      │
│                                     │
├─────────────────────────────────────┤
│  渲染历史                           │
│  • output_2025-10-05_15-30.mp4      │
│  • output_2025-10-05_14-20.mp4      │
└─────────────────────────────────────┘
```

---

## 🔗 API 设计

### 渲染配置类型

```typescript
interface RenderConfig {
  // 项目信息
  projectId: string;
  composition: string;

  // 输出设置
  outputPath: string;
  codec: 'h264' | 'h265' | 'vp9' | 'prores';
  pixelFormat: 'yuv420p' | 'yuv444p';

  // 质量设置
  crf: number;              // 0-51, 越小质量越高
  quality: number;          // 0-100

  // 性能设置
  concurrency: number;      // 并发帧数
  frameRange: [number, number] | null;

  // 其他
  overwrite: boolean;
  verbose: boolean;
}

interface RenderProgress {
  renderedFrames: number;
  totalFrames: number;
  percent: number;
  timeElapsed: number;
  timeRemaining: number;
  fps: number;
}

interface RenderResult {
  outputPath: string;
  size: number;
  duration: number;
  fps: number;
  resolution: { width: number; height: number };
}
```

---

## 📝 文档

### 用户文档
- [ ] 渲染设置说明
- [ ] 编码格式选择指南
- [ ] 常见问题 FAQ

### 开发文档
- [ ] API 文档
- [ ] 架构说明
- [ ] 故障排查指南

---

## ✅ 验收标准

### 功能完整性
- ✅ 能够成功渲染视频
- ✅ 显示实时进度
- ✅ 支持配置参数
- ✅ 保存输出文件
- ✅ 错误处理完善

### 性能要求
- ✅ 渲染速度合理（< 10x 实时）
- ✅ 内存使用可控（< 2GB）
- ✅ UI 响应流畅（进度更新 < 100ms）

### 代码质量
- ✅ 测试覆盖率 > 80%
- ✅ TypeScript 类型完整
- ✅ 代码注释清晰
- ✅ 无 ESLint 错误

---

## 🚧 已知限制

1. **本地渲染速度**
   - 取决于硬件性能
   - 长视频可能需要较长时间

2. **浏览器限制**
   - 无法直接从浏览器启动渲染
   - 需要 Node.js 后端支持

3. **文件大小**
   - 高质量视频文件较大
   - 可能需要压缩

---

## 📅 时间计划

| 任务 | 预计时间 | 状态 |
|------|----------|------|
| Task 2.1: 渲染引擎集成 | 4-6 小时 | ⏭️ 待开始 |
| Task 2.2: 进度追踪 | 3-4 小时 | ⏭️ 待开始 |
| Task 2.3: 配置界面 | 3-4 小时 | ⏭️ 待开始 |
| Task 2.4: 文件管理 | 2-3 小时 | ⏭️ 待开始 |
| Task 2.5: 错误处理 | 2-3 小时 | ⏭️ 待开始 |
| Task 2.6: 渲染队列 | 3-4 小时 | ⏭️ 可选 |
| **总计** | **2-3 天** | |

---

## 🎯 下一步行动

1. **立即开始**: Task 2.1 - 渲染引擎集成
2. **安装依赖**:
   ```bash
   npm install @remotion/renderer @remotion/bundler fs-extra
   ```
3. **创建文件结构**:
   ```bash
   mkdir -p src/services/render
   mkdir -p src/components/render
   ```

---

**计划制定时间**: 2025-10-05
**开始时间**: 现在
**预期完成**: 2025-10-07
