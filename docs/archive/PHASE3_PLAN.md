# 🚀 Phase 3: 高级功能与测试完善 - 开发计划

**开始时间**: 2025-10-05
**预计时长**: 2-3 天
**状态**: 🔄 进行中

---

## 📋 概述

Phase 3 的目标是在 Phase 1（渐进式集成）和 Phase 2（本地渲染）的基础上，添加高级功能并完善测试体系，打造一个功能完整、质量可靠的生产级应用。

---

## 🎯 核心目标

1. ✅ **渲染队列管理**: 支持多任务排队和并发控制
2. ⏭️ **渲染历史管理**: 完整的历史记录界面
3. ⏭️ **输出文件管理**: 文件预览、元数据展示、操作功能
4. ⏭️ **预设模板系统**: 常用渲染配置的快速应用
5. ⏭️ **E2E 测试覆盖**: Playwright 端到端测试
6. ⏭️ **性能优化**: 代码分割、懒加载、缓存优化
7. ⏭️ **文档完善**: API 文档、使用指南、故障排查

---

## 🏗️ 技术方案

### 方案选择

#### 渲染队列
- **实现方式**: 基于现有 RenderStore 扩展
- **并发控制**: 最大同时渲染任务数（默认 1，可配置）
- **优先级**: 支持高/中/低优先级
- **持久化**: 队列状态保存到 localStorage

#### 文件管理
- **存储方式**: 本地文件系统（Node.js 环境）
- **元数据**: 使用 ffprobe 读取视频信息
- **预览**: 提取首帧作为缩略图
- **操作**: 打开文件位置、复制路径、删除、重新渲染

#### E2E 测试
- **工具**: Playwright（已安装）
- **覆盖范围**: 关键用户流程
- **运行环境**: CI/CD 自动化

---

## 📦 技术栈

```yaml
现有技术栈:
  - React 18 + TypeScript
  - Remotion 4.0.355
  - Zustand 5.0.8
  - Vitest 3.2.4
  - Playwright 1.55.1

新增依赖:
  - fluent-ffmpeg: ^2.1.3       # FFmpeg 封装（视频信息读取）
  - @types/fluent-ffmpeg: ^2.1.25
```

---

## 📁 文件结构

```
src/
├── services/render/
│   ├── remotion-renderer.ts      # ✅ 已完成
│   ├── progress-tracker.ts       # ✅ 已完成
│   ├── render-queue.ts           # ⏭️ 新增：渲染队列管理
│   ├── output-manager.ts         # ⏭️ 新增：输出文件管理
│   └── render-presets.ts         # ⏭️ 新增：预设模板管理
├── components/render/
│   ├── RenderProgress.tsx        # ✅ 已完成
│   ├── RenderPanel.tsx           # ✅ 已完成
│   ├── RenderQueue.tsx           # ⏭️ 新增：队列显示组件
│   ├── RenderHistory.tsx         # ⏭️ 新增：历史记录组件
│   ├── OutputFileList.tsx        # ⏭️ 新增：输出文件列表
│   └── PresetSelector.tsx        # ⏭️ 新增：预设选择器
├── stores/
│   └── render-store.ts           # ✅ 已完成（需扩展）
└── types/
    └── render.types.ts           # ✅ 已完成（需扩展）

tests/
├── e2e/
│   ├── render-flow.spec.ts       # ⏭️ 新增：完整渲染流程测试
│   ├── queue-management.spec.ts  # ⏭️ 新增：队列管理测试
│   └── file-operations.spec.ts   # ⏭️ 新增：文件操作测试
└── unit/render/
    ├── render-queue.test.ts      # ⏭️ 新增：队列单元测试
    ├── output-manager.test.ts    # ⏭️ 新增：文件管理单元测试
    └── render-presets.test.ts    # ⏭️ 新增：预设单元测试
```

---

## 🔧 实现步骤

### Task 3.1: 渲染队列管理 (第1天)

**目标**: 支持多个渲染任务排队和并发控制

#### 子任务:
1. [ ] 安装依赖
   ```bash
   npm install fluent-ffmpeg @types/fluent-ffmpeg
   ```

2. [ ] 创建队列管理器
   ```typescript
   // src/services/render/render-queue.ts
   export class RenderQueue {
     private queue: RenderTask[] = [];
     private running: Set<string> = new Set();
     private maxConcurrent: number = 1;

     add(task: RenderTask, priority?: TaskPriority): void
     remove(taskId: string): void
     pause(taskId: string): void
     resume(taskId: string): void
     clear(): void
     getQueue(): RenderTask[]
     getRunningTasks(): RenderTask[]
     processNext(): Promise<void>
   }
   ```

3. [ ] 扩展 RenderStore
   ```typescript
   // 新增状态
   queue: RenderTask[];
   maxConcurrent: number;

   // 新增 Actions
   addToQueue(config: RenderConfig, priority?: TaskPriority): void
   removeFromQueue(taskId: string): void
   pauseTask(taskId: string): void
   resumeTask(taskId: string): void
   clearQueue(): void
   ```

4. [ ] 创建队列 UI 组件
   ```tsx
   // src/components/render/RenderQueue.tsx
   export const RenderQueue: React.FC = () => {
     const { queue, running } = useRenderStore();

     return (
       <div>
         <h3>渲染队列 ({queue.length})</h3>
         <QueueList tasks={queue} />
         <h3>正在渲染 ({running.length})</h3>
         <RunningList tasks={running} />
       </div>
     );
   };
   ```

5. [ ] 单元测试
   ```bash
   npm run test:render -- render-queue.test.ts
   ```

**预期产出**:
- ✅ `render-queue.ts` + 测试
- ✅ 扩展的 `render-store.ts`
- ✅ `RenderQueue.tsx` 组件
- ✅ 支持任务优先级
- ✅ 并发控制

---

### Task 3.2: 输出文件管理 (第1天)

**目标**: 管理渲染输出的视频文件

#### 子任务:
1. [ ] 创建输出管理器
   ```typescript
   // src/services/render/output-manager.ts
   export class OutputManager {
     async getVideoInfo(path: string): Promise<VideoInfo>
     async extractThumbnail(path: string, outputPath: string): Promise<string>
     async deleteFile(path: string): Promise<void>
     openInFinder(path: string): void
     copyPathToClipboard(path: string): void
     getOutputHistory(): OutputFile[]
     saveMetadata(file: OutputFile): void
   }

   interface VideoInfo {
     duration: number;
     width: number;
     height: number;
     fps: number;
     codec: string;
     bitrate: number;
     size: number;
   }
   ```

2. [ ] 集成到 RenderStore
   ```typescript
   outputFiles: OutputFile[];

   addOutputFile(file: OutputFile): void
   removeOutputFile(fileId: string): void
   getFileById(fileId: string): OutputFile | undefined
   ```

3. [ ] 创建文件列表组件
   ```tsx
   // src/components/render/OutputFileList.tsx
   export const OutputFileList: React.FC = () => {
     const { outputFiles } = useRenderStore();

     return (
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
         {outputFiles.map(file => (
           <FileCard key={file.id} file={file} />
         ))}
       </div>
     );
   };
   ```

4. [ ] 单元测试

**预期产出**:
- ✅ `output-manager.ts` + 测试
- ✅ 视频信息读取功能
- ✅ 缩略图提取
- ✅ 文件操作（打开、复制、删除）
- ✅ `OutputFileList.tsx` 组件

---

### Task 3.3: 预设模板系统 (第2天)

**目标**: 快速应用常用渲染配置

#### 子任务:
1. [ ] 创建预设管理器
   ```typescript
   // src/services/render/render-presets.ts
   export class PresetManager {
     private presets: RenderPreset[] = DEFAULT_PRESETS;

     getPresets(): RenderPreset[]
     getPresetById(id: string): RenderPreset | undefined
     addPreset(preset: RenderPreset): void
     updatePreset(id: string, preset: Partial<RenderPreset>): void
     deletePreset(id: string): void
     applyPreset(id: string): Partial<RenderConfig>
   }

   const DEFAULT_PRESETS: RenderPreset[] = [
     {
       id: 'high-quality',
       name: '高质量',
       description: '最佳画质，文件较大',
       config: { codec: 'h265', quality: 100, crf: 18 }
     },
     {
       id: 'web-optimized',
       name: 'Web 优化',
       description: '适合网页播放',
       config: { codec: 'h264', quality: 80, crf: 23 }
     },
     {
       id: 'fast-preview',
       name: '快速预览',
       description: '低质量，渲染快',
       config: { codec: 'h264', quality: 50, crf: 28 }
     }
   ];
   ```

2. [ ] 集成到 RenderStore
   ```typescript
   presets: RenderPreset[];
   selectedPreset: string | null;

   applyPreset(presetId: string): void
   addCustomPreset(preset: RenderPreset): void
   deleteCustomPreset(presetId: string): void
   ```

3. [ ] 创建预设选择器组件
   ```tsx
   // src/components/render/PresetSelector.tsx
   export const PresetSelector: React.FC = () => {
     const { presets, applyPreset } = useRenderStore();

     return (
       <div className="grid grid-cols-3 gap-3">
         {presets.map(preset => (
           <PresetCard
             key={preset.id}
             preset={preset}
             onSelect={() => applyPreset(preset.id)}
           />
         ))}
       </div>
     );
   };
   ```

4. [ ] 单元测试

**预期产出**:
- ✅ `render-presets.ts` + 测试
- ✅ 3 个默认预设
- ✅ 自定义预设支持
- ✅ `PresetSelector.tsx` 组件

---

### Task 3.4: 渲染历史界面 (第2天)

**目标**: 完整的历史记录展示和管理

#### 子任务:
1. [ ] 创建历史记录组件
   ```tsx
   // src/components/render/RenderHistory.tsx
   export const RenderHistory: React.FC = () => {
     const { history, removeFromHistory, clearHistory } = useRenderStore();

     return (
       <div>
         <HistoryFilters />
         <HistoryTimeline tasks={history} />
         <HistoryStats tasks={history} />
       </div>
     );
   };
   ```

2. [ ] 历史过滤和搜索
   ```typescript
   // 按状态过滤
   const completed = history.filter(t => t.status === 'completed');

   // 按日期过滤
   const today = history.filter(t => isToday(t.createdAt));

   // 搜索
   const searchResults = history.filter(t =>
     t.config.projectId.includes(searchTerm)
   );
   ```

3. [ ] 历史统计
   ```typescript
   interface HistoryStats {
     totalTasks: number;
     completed: number;
     failed: number;
     totalRenderTime: number;
     averageRenderTime: number;
     totalOutputSize: number;
   }
   ```

**预期产出**:
- ✅ `RenderHistory.tsx` 组件
- ✅ 过滤和搜索功能
- ✅ 统计信息展示
- ✅ 时间线视图

---

### Task 3.5: E2E 测试覆盖 (第3天)

**目标**: 使用 Playwright 实现端到端测试

#### 子任务:
1. [ ] 完整渲染流程测试
   ```typescript
   // tests/e2e/render-flow.spec.ts
   test('应该能够配置并开始渲染', async ({ page }) => {
     await page.goto('/');

     // 选择编码格式
     await page.selectOption('[name="codec"]', 'h264');

     // 选择质量
     await page.selectOption('[name="quality"]', '80');

     // 点击开始渲染
     await page.click('button:has-text("开始渲染")');

     // 等待进度条出现
     await page.waitForSelector('[role="progressbar"]');

     // 验证进度更新
     const progress = await page.textContent('.progress-percent');
     expect(parseInt(progress!)).toBeGreaterThan(0);
   });
   ```

2. [ ] 队列管理测试
   ```typescript
   // tests/e2e/queue-management.spec.ts
   test('应该能够添加多个任务到队列', async ({ page }) => {
     // 添加 3 个任务
     for (let i = 0; i < 3; i++) {
       await page.click('button:has-text("添加到队列")');
     }

     // 验证队列数量
     const queueCount = await page.textContent('.queue-count');
     expect(queueCount).toBe('3');
   });
   ```

3. [ ] 文件操作测试
   ```typescript
   // tests/e2e/file-operations.spec.ts
   test('应该能够查看和删除输出文件', async ({ page }) => {
     await page.goto('/outputs');

     // 点击第一个文件的删除按钮
     await page.click('.file-card:first-child button:has-text("删除")');

     // 确认删除
     await page.click('button:has-text("确认")');

     // 验证文件已删除
     const fileCount = await page.locator('.file-card').count();
     expect(fileCount).toBeLessThan(previousCount);
   });
   ```

4. [ ] CI/CD 配置
   ```yaml
   # .github/workflows/test.yml
   name: Tests
   on: [push, pull_request]
   jobs:
     e2e:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         - uses: actions/setup-node@v3
         - run: npm ci
         - run: npx playwright install --with-deps
         - run: npm run test:e2e
   ```

**预期产出**:
- ✅ 3 个 E2E 测试套件
- ✅ CI/CD 自动化
- ✅ 覆盖关键用户流程

---

### Task 3.6: 性能优化 (第3天)

**目标**: 提升应用性能和用户体验

#### 子任务:
1. [ ] 代码分割
   ```typescript
   // 懒加载渲染面板
   const RenderPanel = lazy(() => import('./components/render/RenderPanel'));

   // 路由级代码分割
   const routes = [
     { path: '/', component: lazy(() => import('./pages/Home')) },
     { path: '/render', component: lazy(() => import('./pages/Render')) },
   ];
   ```

2. [ ] 缓存优化
   ```typescript
   // Bundle 缓存（已实现）
   // 添加请求缓存
   const cache = new Map();

   async function getCached<T>(key: string, fn: () => Promise<T>): Promise<T> {
     if (cache.has(key)) return cache.get(key);
     const result = await fn();
     cache.set(key, result);
     return result;
   }
   ```

3. [ ] 虚拟列表
   ```tsx
   // 大量历史记录时使用虚拟滚动
   import { VirtualList } from 'react-virtual';

   <VirtualList
     height={600}
     itemCount={history.length}
     itemSize={80}
     renderItem={(index) => <HistoryItem task={history[index]} />}
   />
   ```

4. [ ] 性能监控
   ```typescript
   // 使用 React DevTools Profiler
   import { Profiler } from 'react';

   <Profiler id="RenderPanel" onRender={onRenderCallback}>
     <RenderPanel />
   </Profiler>
   ```

**预期产出**:
- ✅ 首屏加载时间 < 2s
- ✅ 路由切换流畅
- ✅ 大列表渲染优化

---

## 🧪 测试策略

### 单元测试
```bash
# 渲染队列测试
npm run test:render -- render-queue.test.ts

# 输出管理测试
npm run test:render -- output-manager.test.ts

# 预设管理测试
npm run test:render -- render-presets.test.ts

# 目标覆盖率: 80%+
```

### E2E 测试
```bash
# 完整测试套件
npm run test:e2e

# 单个测试文件
npx playwright test render-flow.spec.ts

# UI 模式
npx playwright test --ui
```

---

## 📊 性能指标

### 渲染性能
- **队列处理**: 每秒处理 1 个任务（单并发）
- **并发渲染**: 支持最多 3 个同时渲染

### 应用性能
- **首屏加载**: < 2s
- **路由切换**: < 200ms
- **列表渲染**: 支持 1000+ 项无卡顿

### 文件操作
- **缩略图生成**: < 1s
- **视频信息读取**: < 500ms
- **文件删除**: < 100ms

---

## 🎨 UI 设计

### 队列面板布局
```
┌─────────────────────────────────────┐
│        🎬 渲染队列                   │
├─────────────────────────────────────┤
│  ┌─────────────────────────────┐   │
│  │ 正在渲染 (1)                │   │
│  │  • project-1  ████░░ 65%    │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 队列中 (2)                   │   │
│  │  • project-2  [等待中]       │   │
│  │  • project-3  [等待中]       │   │
│  │                              │   │
│  │  [清空队列]                  │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

### 输出文件列表
```
┌───────────────────────────────────────┐
│  [缩略图]  output-2025-10-05.mp4      │
│            45.2 MB | 1920x1080 | 60s  │
│            [打开] [复制] [删除] [重渲染] │
└───────────────────────────────────────┘
```

---

## 📝 文档

### 用户文档
- [ ] 渲染队列使用指南
- [ ] 输出文件管理说明
- [ ] 预设模板自定义教程
- [ ] 常见问题 FAQ

### 开发文档
- [ ] Phase 3 API 文档
- [ ] 性能优化指南
- [ ] E2E 测试编写规范
- [ ] 故障排查手册

---

## ✅ 验收标准

### 功能完整性
- ✅ 队列管理完善
- ✅ 文件管理功能齐全
- ✅ 预设系统可用
- ✅ 历史记录完整

### 性能要求
- ✅ 首屏加载 < 2s
- ✅ 支持大量历史记录
- ✅ 队列处理流畅

### 测试覆盖
- ✅ 单元测试覆盖率 > 80%
- ✅ E2E 测试覆盖关键流程
- ✅ 所有测试通过

### 代码质量
- ✅ 无 TypeScript 错误
- ✅ 无 ESLint 警告
- ✅ 代码注释清晰

---

## 🚧 已知限制

1. **并发限制**
   - 默认单任务渲染
   - 多并发需要足够硬件资源

2. **文件系统依赖**
   - 需要 Node.js 环境
   - 浏览器环境功能受限

3. **缩略图生成**
   - 需要 FFmpeg
   - 大文件可能较慢

---

## 📅 时间计划

| 任务 | 预计时间 | 状态 |
|------|----------|------|
| Task 3.1: 渲染队列管理 | 4-6 小时 | ⏭️ 待开始 |
| Task 3.2: 输出文件管理 | 4-5 小时 | ⏭️ 待开始 |
| Task 3.3: 预设模板系统 | 2-3 小时 | ⏭️ 待开始 |
| Task 3.4: 渲染历史界面 | 3-4 小时 | ⏭️ 待开始 |
| Task 3.5: E2E 测试覆盖 | 4-6 小时 | ⏭️ 待开始 |
| Task 3.6: 性能优化 | 2-3 小时 | ⏭️ 待开始 |
| **总计** | **2-3 天** | |

---

## 🎯 下一步行动

1. **立即开始**: Task 3.1 - 渲染队列管理
2. **安装依赖**:
   ```bash
   npm install fluent-ffmpeg @types/fluent-ffmpeg
   ```
3. **创建文件结构**:
   ```bash
   touch src/services/render/render-queue.ts
   touch src/services/render/output-manager.ts
   touch src/services/render/render-presets.ts
   mkdir -p tests/e2e
   ```

---

**计划制定时间**: 2025-10-05
**开始时间**: 现在
**预期完成**: 2025-10-07
