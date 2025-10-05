# Remotion集成实施方案

> 基于用户决策的详细实施计划
> 创建时间：2024-10-05

---

## 📋 决策总结

### ✅ 已确认的关键决策

#### 决策1：架构方向 - **方案A：渐进式集成**

**双模块架构**：
```
┌─────────────────────────────────────────┐
│          产品架构（一个产品）            │
├─────────────────────────────────────────┤
│                                         │
│  📺 演示模块（Demo Module）              │
│  ├─ 基于现有纯JS实现                     │
│  ├─ editor.html + preview.html          │
│  ├─ 用途：产品展示、快速预览             │
│  └─ 特点：轻量、快速、Mock数据           │
│                                         │
│  🎬 真实功能模块（Real Module）          │
│  ├─ 基于Remotion完整工作流               │
│  ├─ editor-remotion.html + preview-remotion.html │
│  ├─ 用途：实际视频生成                   │
│  └─ 特点：完整功能、真实渲染、可导出      │
│                                         │
└─────────────────────────────────────────┘
```

**关键点**：
- ✅ 两套模块在一个产品中共存
- ✅ Demo模块保持现有纯JS实现（演示用）
- ✅ Real模块使用Remotion完整工作流（生产用）
- ✅ 用户可以在首页选择进入哪个模块

---

#### 决策2：数据流设计 - **复用现有Remotion数据结构**

**现有数据流**（src/remotion/）：
```typescript
// 现有的narrationConfig.ts结构
interface NarrationSegment {
  id: string;
  section: string;
  text: string;
  audioFile: string;
  startFrame: number;
  endFrame: number;
}

// 现有的场景Props
interface SceneProps {
  // 各场景自定义props
}
```

**桥接策略**：
```typescript
// 用户在editor中的数据
interface UserProject {
  title: string;
  chapters: Chapter[];
  totalDuration: number;
}

// 转换为Remotion可用格式
function convertToRemotionProps(project: UserProject): RemotionCompositionProps {
  // 复用现有数据结构
  return {
    narrationSegments: mapChaptersToNarration(project.chapters),
    timing: calculateTiming(project.chapters),
    theme: project.theme || 'dark'
  };
}
```

**关键点**：
- ✅ 保持现有Remotion项目的数据结构
- ✅ 创建转换层连接用户数据和Remotion
- ✅ 不需要重构现有场景组件

---

#### 决策3：场景模板策略 - **保留固定场景 + 添加动态场景**

**混合模式**：
```
src/remotion/scenes/
├── fixed/                    # 固定场景（保留）
│   ├── Chapter1Decision.tsx
│   ├── Chapter2Pyramid.tsx
│   └── ...（现有10个场景）
│
└── dynamic/                  # 动态场景（新增）
    ├── DynamicChapterScene.tsx      # 通用动态章节
    ├── templates/
    │   ├── SimpleTextTemplate.tsx   # 简单文字模板
    │   ├── TitleContentTemplate.tsx # 标题+内容模板
    │   └── NarrationTemplate.tsx    # 旁白模板
    └── DynamicVideoComposition.tsx  # 动态组合器
```

**工作流**：
1. 用户创建项目时可选择：
   - **固定主题**：使用现有硬编码场景（如决策可视化）
   - **自定义内容**：使用动态场景模板
2. 动态场景根据用户输入的章节数据渲染
3. 保留现有场景用于特定主题项目

**关键点**：
- ✅ 保留现有10个精心设计的场景
- ✅ 添加灵活的动态场景系统
- ✅ 用户可以选择使用哪种模式

---

#### 决策4：预览 vs 渲染 - **预览 + 本地渲染**

**完整功能**：
```
Real Module工作流:
  1. 编辑阶段
     ├─ 用户输入文本
     └─ AI解析章节

  2. 预览阶段（@remotion/player）
     ├─ 实时预览Remotion渲染
     ├─ 可交互（播放/暂停/跳转）
     └─ 调整章节/样式

  3. 渲染阶段（本地渲染）
     ├─ 使用Remotion CLI渲染
     ├─ 生成MP4文件
     └─ 下载到本地
```

**技术方案**：
- **预览**：浏览器中使用`@remotion/player`实时预览
- **渲染**：使用Node.js子进程调用Remotion CLI
  ```typescript
  // 伪代码
  import { execSync } from 'child_process';

  function renderVideo(projectData) {
    // 保存项目数据到临时文件
    fs.writeFileSync('temp-project.json', JSON.stringify(projectData));

    // 调用Remotion CLI渲染
    execSync(`remotion render src/remotion/DynamicRoot.tsx UserVideo output.mp4`);

    // 提供下载链接
    return 'output.mp4';
  }
  ```

**关键点**：
- ✅ 本地项目，无需云服务
- ✅ 预览快速（实时）
- ✅ 渲染本地完成
- ✅ 可下载MP4文件

---

#### 决策5：实施优先级 - **Phase 1 → 2 → 3**

**按阶段执行**：

**Phase 1（P0 - 核心功能，1周）**:
1. ✅ 创建remotion.config.ts
2. ✅ 创建DynamicVideoComposition组件
3. ✅ 创建preview-remotion.html（集成Player）
4. ✅ 实现数据桥接层
5. ✅ 创建1-2个动态场景模板

**Phase 2（P1 - 重要功能，1-2周）**:
6. ✅ 实现本地视频渲染功能
7. ✅ 添加状态管理（Zustand）
8. ✅ 完善章节模板系统
9. ✅ 实现编辑器实时预览

**Phase 3（P2 - 增强功能，2-4周）**:
10. ✅ 样式定制面板
11. ✅ 多主题支持
12. ✅ 性能优化
13. ✅ 完整文档

---

## 🎯 详细实施计划

### Phase 1: 核心Remotion集成（1周）

#### Task 1.1: 创建Remotion配置 (0.5天)

**文件**: `remotion.config.ts`

```typescript
import { Config } from '@remotion/cli';

// 渲染配置
Config.setConcurrency(4);
Config.setCodec('h264');
Config.setImageFormat('jpeg');
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

// 输出配置
Config.setPublicDir('./public');
Config.setEntryPoint('./src/remotion/index.ts');
```

**验收标准**:
- [ ] remotion.config.ts创建完成
- [ ] 配置符合本地渲染要求
- [ ] 可以通过CLI正常渲染

---

#### Task 1.2: 创建动态视频组合 (1天)

**文件**: `src/remotion/DynamicVideoComposition.tsx`

```typescript
import { AbsoluteFill, Sequence } from 'remotion';
import { DynamicChapterScene } from './scenes/dynamic/DynamicChapterScene';

interface DynamicVideoCompositionProps {
  projectData: {
    title: string;
    chapters: Chapter[];
  };
  theme?: 'dark' | 'light';
}

export const DynamicVideoComposition: React.FC<DynamicVideoCompositionProps> = ({
  projectData,
  theme = 'dark'
}) => {
  const fps = 60;

  // 动态计算每个章节的时间轴
  let currentFrame = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: theme === 'dark' ? '#000' : '#fff' }}>
      {projectData.chapters.map((chapter, index) => {
        const durationInFrames = chapter.duration * fps;
        const sequence = (
          <Sequence
            key={chapter.id}
            from={currentFrame}
            durationInFrames={durationInFrames}
          >
            <DynamicChapterScene
              title={chapter.title}
              content={chapter.content}
              narration={chapter.narration}
              theme={theme}
            />
          </Sequence>
        );

        currentFrame += durationInFrames;
        return sequence;
      })}
    </AbsoluteFill>
  );
};
```

**验收标准**:
- [ ] DynamicVideoComposition创建完成
- [ ] 可以接收用户项目数据作为props
- [ ] 动态生成章节序列
- [ ] 支持主题切换

---

#### Task 1.3: 创建动态场景模板 (1天)

**文件**: `src/remotion/scenes/dynamic/DynamicChapterScene.tsx`

```typescript
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';
import { AnimatedText } from '../../components/AnimatedText';
import { Narration } from '../../components/Narration';

interface DynamicChapterSceneProps {
  title: string;
  content: string;
  narration: string;
  theme: 'dark' | 'light';
}

export const DynamicChapterScene: React.FC<DynamicChapterSceneProps> = ({
  title,
  content,
  narration,
  theme
}) => {
  const frame = useCurrentFrame();

  // 标题动画（0-60帧淡入）
  const titleOpacity = interpolate(frame, [0, 60], [0, 1], {
    extrapolateRight: 'clamp'
  });

  // 内容动画（60-120帧淡入）
  const contentOpacity = interpolate(frame, [60, 120], [0, 1], {
    extrapolateRight: 'clamp'
  });

  const colors = theme === 'dark'
    ? { bg: '#000000', text: '#FFFFFF', accent: '#00FF88' }
    : { bg: '#FFFFFF', text: '#000000', accent: '#00AA66' };

  return (
    <AbsoluteFill style={{ backgroundColor: colors.bg }}>
      {/* 标题 */}
      <div style={{
        position: 'absolute',
        top: '20%',
        width: '100%',
        textAlign: 'center',
        opacity: titleOpacity
      }}>
        <AnimatedText
          text={title}
          fontSize={72}
          color={colors.accent}
          fontWeight="bold"
        />
      </div>

      {/* 内容 */}
      <div style={{
        position: 'absolute',
        top: '40%',
        left: '10%',
        right: '10%',
        opacity: contentOpacity
      }}>
        <p style={{
          fontSize: 32,
          color: colors.text,
          lineHeight: 1.6,
          textAlign: 'center'
        }}>
          {content}
        </p>
      </div>

      {/* 旁白音频（如果有） */}
      {narration && (
        <Narration
          audioFile={`/audio/narration/${narration}.mp3`}
          volume={0.8}
        />
      )}
    </AbsoluteFill>
  );
};
```

**验收标准**:
- [ ] DynamicChapterScene创建完成
- [ ] 支持动态props渲染
- [ ] 包含标题和内容动画
- [ ] 支持旁白音频
- [ ] 支持主题切换

---

#### Task 1.4: 数据桥接层 (1天)

**文件**: `src/services/remotionBridge.ts`

```typescript
/**
 * 数据桥接服务
 * 将用户创建的项目数据转换为Remotion可用格式
 */

import { Chapter } from '../types/video.types';

// 用户项目数据接口
export interface UserProject {
  id: string;
  title: string;
  chapters: Chapter[];
  totalDuration: number;
  theme?: 'dark' | 'light';
  createdAt: string;
}

// Remotion Props接口
export interface RemotionCompositionProps {
  projectData: {
    title: string;
    chapters: Array<{
      id: string;
      title: string;
      content: string;
      narration: string;
      duration: number;
    }>;
  };
  theme: 'dark' | 'light';
  fps: number;
  width: number;
  height: number;
}

/**
 * 转换用户项目为Remotion Props
 */
export function convertToRemotionProps(
  project: UserProject
): RemotionCompositionProps {
  return {
    projectData: {
      title: project.title,
      chapters: project.chapters.map(ch => ({
        id: ch.id,
        title: ch.title,
        content: ch.content,
        narration: ch.narration || '',
        duration: ch.duration
      }))
    },
    theme: project.theme || 'dark',
    fps: 60,
    width: 1920,
    height: 1080
  };
}

/**
 * 计算视频总时长（帧数）
 */
export function calculateTotalFrames(project: UserProject, fps: number = 60): number {
  return project.chapters.reduce((total, chapter) => {
    return total + (chapter.duration * fps);
  }, 0);
}

/**
 * 生成Remotion Composition ID
 */
export function generateCompositionId(project: UserProject): string {
  return `video-${project.id}`;
}
```

**验收标准**:
- [ ] remotionBridge.ts创建完成
- [ ] convertToRemotionProps函数正确转换数据
- [ ] 包含完整的类型定义
- [ ] 单元测试通过

---

#### Task 1.5: 创建Remotion预览页面 (1.5天)

**文件**: `preview-remotion.html`

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>视频预览 - Remotion</title>
  <link rel="stylesheet" href="/src/styles/globals.css">
  <link rel="stylesheet" href="/src/styles/preview.css">
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/pages/PreviewRemotionPage.tsx"></script>
</body>
</html>
```

**文件**: `src/pages/PreviewRemotionPage.tsx`

```typescript
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { Player } from '@remotion/player';
import { DynamicVideoComposition } from '../remotion/DynamicVideoComposition';
import { convertToRemotionProps, calculateTotalFrames } from '../services/remotionBridge';
import { loadProject } from '../modules/shared/validation';

const PreviewRemotionPage: React.FC = () => {
  const [project, setProject] = useState(null);
  const [remotionProps, setRemotionProps] = useState(null);

  useEffect(() => {
    // 从localStorage加载项目数据
    const loadedProject = loadProject();
    if (loadedProject) {
      setProject(loadedProject);
      setRemotionProps(convertToRemotionProps(loadedProject));
    }
  }, []);

  if (!project || !remotionProps) {
    return <div>加载中...</div>;
  }

  const totalFrames = calculateTotalFrames(project);

  return (
    <div className="preview-container">
      <header className="preview-header">
        <h1>{project.title}</h1>
        <div className="controls">
          <button onClick={() => window.location.href = 'editor.html'}>
            返回编辑
          </button>
          <button onClick={handleRender}>
            渲染视频
          </button>
        </div>
      </header>

      <main className="preview-main">
        <Player
          component={DynamicVideoComposition}
          compositionWidth={1920}
          compositionHeight={1080}
          durationInFrames={totalFrames}
          fps={60}
          inputProps={remotionProps}
          controls
          style={{
            width: '100%',
            maxWidth: '1200px',
            margin: '0 auto'
          }}
        />
      </main>

      <aside className="preview-sidebar">
        <h3>章节列表</h3>
        <ul>
          {project.chapters.map((chapter, index) => (
            <li key={chapter.id}>
              <strong>{index + 1}. {chapter.title}</strong>
              <span>{chapter.duration}秒</span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
};

async function handleRender() {
  // TODO: Phase 2实现
  alert('渲染功能将在Phase 2实现');
}

// 挂载React应用
const root = ReactDOM.createRoot(document.getElementById('app')!);
root.render(<PreviewRemotionPage />);
```

**验收标准**:
- [ ] preview-remotion.html创建完成
- [ ] 集成@remotion/player
- [ ] 可以加载用户项目数据
- [ ] 播放器正常工作（播放/暂停/跳转）
- [ ] 显示章节列表
- [ ] "返回编辑"按钮正常

---

#### Task 1.6: 首页导航集成 (0.5天)

**修改**: `index.html`

在首页添加两个模块的入口：

```html
<section class="modules-section">
  <div class="module-card demo-module">
    <h2>📺 演示模块</h2>
    <p>快速查看产品功能演示</p>
    <a href="editor.html" class="btn btn-primary">进入演示</a>
  </div>

  <div class="module-card real-module">
    <h2>🎬 视频生成</h2>
    <p>使用Remotion创建专业视频</p>
    <a href="editor-remotion.html" class="btn btn-primary">开始创作</a>
  </div>
</section>
```

**验收标准**:
- [ ] 首页有清晰的模块入口
- [ ] 用户可以选择进入Demo或Real模块
- [ ] 视觉区分两个模块的用途

---

### Phase 2: 本地渲染 + 状态管理（1-2周）

#### Task 2.1: 本地视频渲染 (3天)

**文件**: `src/services/videoRenderer.ts`

```typescript
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';

const execAsync = promisify(exec);

export interface RenderOptions {
  projectId: string;
  outputPath: string;
  quality?: number;
  codec?: 'h264' | 'h265';
}

/**
 * 渲染视频到本地文件
 */
export async function renderVideoLocally(
  projectData: any,
  options: RenderOptions
): Promise<string> {
  // 1. 保存项目数据到临时文件
  const tempDataPath = `./temp/project-${options.projectId}.json`;
  fs.writeFileSync(tempDataPath, JSON.stringify(projectData));

  // 2. 构建Remotion CLI命令
  const command = `remotion render \
    src/remotion/DynamicRoot.tsx \
    DynamicVideo-${options.projectId} \
    ${options.outputPath} \
    --props=${tempDataPath} \
    --codec=${options.codec || 'h264'} \
    --quality=${options.quality || 80}`;

  // 3. 执行渲染
  const { stdout, stderr } = await execAsync(command);

  // 4. 清理临时文件
  fs.unlinkSync(tempDataPath);

  // 5. 返回输出路径
  return options.outputPath;
}
```

**验收标准**:
- [ ] 可以调用Remotion CLI渲染
- [ ] 生成MP4文件
- [ ] 支持进度回调
- [ ] 错误处理完善

---

#### Task 2.2: 状态管理（Zustand） (2天)

**文件**: `src/stores/projectStore.ts`

```typescript
import create from 'zustand';
import { persist } from 'zustand/middleware';

interface ProjectState {
  currentProject: UserProject | null;
  projects: UserProject[];

  setCurrentProject: (project: UserProject) => void;
  updateChapter: (chapterId: string, updates: Partial<Chapter>) => void;
  addChapter: (chapter: Chapter) => void;
  deleteChapter: (chapterId: string) => void;
  saveProject: () => void;
  loadProjects: () => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      currentProject: null,
      projects: [],

      setCurrentProject: (project) => set({ currentProject: project }),

      updateChapter: (chapterId, updates) => set((state) => {
        if (!state.currentProject) return state;

        return {
          currentProject: {
            ...state.currentProject,
            chapters: state.currentProject.chapters.map(ch =>
              ch.id === chapterId ? { ...ch, ...updates } : ch
            )
          }
        };
      }),

      addChapter: (chapter) => set((state) => {
        if (!state.currentProject) return state;

        return {
          currentProject: {
            ...state.currentProject,
            chapters: [...state.currentProject.chapters, chapter]
          }
        };
      }),

      deleteChapter: (chapterId) => set((state) => {
        if (!state.currentProject) return state;

        return {
          currentProject: {
            ...state.currentProject,
            chapters: state.currentProject.chapters.filter(ch => ch.id !== chapterId)
          }
        };
      }),

      saveProject: () => {
        const { currentProject, projects } = get();
        if (!currentProject) return;

        // 保存到projects列表
        const updated = projects.some(p => p.id === currentProject.id)
          ? projects.map(p => p.id === currentProject.id ? currentProject : p)
          : [...projects, currentProject];

        set({ projects: updated });
      },

      loadProjects: () => {
        // 从localStorage加载
        const stored = localStorage.getItem('projects');
        if (stored) {
          set({ projects: JSON.parse(stored) });
        }
      }
    }),
    {
      name: 'project-storage'
    }
  )
);
```

**验收标准**:
- [ ] Zustand store创建完成
- [ ] 支持项目CRUD操作
- [ ] 持久化到localStorage
- [ ] 在组件中可正常使用

---

### Phase 3: 增强功能（2-4周）

#### Task 3.1: 样式定制面板 (3天)
#### Task 3.2: 多主题支持 (2天)
#### Task 3.3: 性能优化 (3天)
#### Task 3.4: 完整文档 (2天)

（详细任务待Phase 2完成后规划）

---

## 📊 时间线预估

```
Week 1:
  Day 1-2: Task 1.1-1.3 (配置 + 动态组合 + 场景模板)
  Day 3-4: Task 1.4-1.5 (数据桥接 + 预览页面)
  Day 5:   Task 1.6 + 测试集成

Week 2-3:
  Phase 2 实施（渲染 + 状态管理）

Week 4-7:
  Phase 3 实施（增强功能）
```

---

## ✅ 验收标准

### Phase 1 完成标准:
- [ ] remotion.config.ts配置完成
- [ ] DynamicVideoComposition可接收用户数据
- [ ] DynamicChapterScene动态渲染正常
- [ ] 数据桥接层转换正确
- [ ] preview-remotion.html播放器工作正常
- [ ] 首页有清晰的模块入口
- [ ] Demo模块和Real模块可独立工作

### Phase 2 完成标准:
- [ ] 可以本地渲染视频并下载MP4
- [ ] Zustand状态管理集成完成
- [ ] 编辑器实时预览功能
- [ ] 完整的工作流测试通过

### Phase 3 完成标准:
- [ ] 样式定制面板可用
- [ ] 支持3种以上主题
- [ ] 性能优化完成
- [ ] 完整文档编写

---

## 🔗 相关文档

- [REMOTION_ANALYSIS.md](./REMOTION_ANALYSIS.md) - Remotion框架分析
- [MODULES.md](./MODULES.md) - 模块架构文档
- [PROJECT_RESTRUCTURE.md](./PROJECT_RESTRUCTURE.md) - 项目重构方案

---

*创建时间：2024-10-05*
*负责人：开发团队*
*当前状态：规划完成，待开始实施*
