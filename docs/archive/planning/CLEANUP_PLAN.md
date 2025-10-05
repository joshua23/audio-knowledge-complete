# 项目清理与重构计划

> 基于MECE原则（Mutually Exclusive, Collectively Exhaustive）的项目文件整理方案

## 📋 执行摘要

本计划旨在清理冗余代码、过时文档，建立清晰的项目脚手架结构，并采用GitHub spec-kit标准进行任务管理。

---

## 🗑️ 第一阶段：文件清理（立即执行）

### A. 删除冗余HTML页面

```bash
# 删除测试页面
rm index-react.html      # React测试页面，与纯JS架构冲突
rm assets.html           # 素材测试页面，功能未明确
```

**原因**：这些页面是早期测试文件，与当前模块化架构不符

### B. 移除旧版JavaScript文件

```bash
# 创建归档目录
mkdir -p archive/old-scripts

# 归档旧版脚本（已被模块化代码替代）
mv src/scripts/editor.js archive/old-scripts/
mv src/scripts/preview.js archive/old-scripts/

# 保留 src/scripts/home.js（首页和Demo功能仍在使用）
```

**原因**：
- `editor.js` 已拆分为 5 个 editor 模块
- `preview.js` 已拆分为 5 个 preview 模块
- HTML页面已更新使用新模块

### C. 清理未使用的工具文件

```bash
# 评估后决定是否删除
mkdir -p archive/unused-utils

# TypeScript工具文件未在新模块中使用
mv src/utils/aiParser.ts archive/unused-utils/
mv src/utils/ttsGenerator.ts archive/unused-utils/
mv src/utils/videoComposer.js archive/unused-utils/

# 如果将来需要，可从archive恢复
```

**原因**：这些工具文件在新的模块化架构中未被引用

### D. 整合和清理文档

```bash
# 创建归档目录
mkdir -p archive/old-docs

# 归档已过时的测试文档
mv TEST_REPORT.md archive/old-docs/
mv FUNCTION_TEST_CHECKLIST.md archive/old-docs/

# 整合小文档到主README（手动操作后删除）
# - API_SETUP.md → README.md 的"API配置"章节
# - DEMO_TEST.md → README.md 的"Demo功能"章节
# - RENDER_GUIDE.md → README.md 的"视频渲染"章节
```

**待整合后删除**：
- API_SETUP.md
- DEMO_TEST.md
- RENDER_GUIDE.md

---

## 🏗️ 第二阶段：建立完整项目脚手架

### 目标结构

```
audio-knowledge/
├── .github/                    # GitHub配置
│   ├── workflows/              # CI/CD工作流
│   │   └── ci.yml
│   ├── ISSUE_TEMPLATE/         # Issue模板
│   │   ├── bug_report.md
│   │   ├── feature_request.md
│   │   └── task.md
│   └── PULL_REQUEST_TEMPLATE.md
│
├── public/                     # 静态资源
│   ├── audio/
│   │   └── README.md
│   └── assets/
│       ├── images/
│       └── icons/
│
├── src/                        # 源代码
│   ├── modules/                # 功能模块
│   │   ├── editor/             # 编辑器模块
│   │   │   ├── editor-main.js
│   │   │   ├── editor-ui.js
│   │   │   ├── text-parser.js
│   │   │   ├── chapter-manager.js
│   │   │   └── project-storage.js
│   │   ├── preview/            # 预览模块
│   │   │   ├── preview-main.js
│   │   │   ├── preview-ui.js
│   │   │   ├── video-player.js
│   │   │   ├── subtitle-renderer.js
│   │   │   └── preview-storage.js
│   │   └── shared/             # 共享工具
│   │       ├── dom-utils.js
│   │       ├── notification.js
│   │       └── validation.js
│   ├── scripts/                # 页面脚本
│   │   └── home.js             # 首页脚本
│   ├── styles/                 # 样式文件
│   │   ├── globals.css
│   │   ├── home.css
│   │   ├── editor.css
│   │   └── preview.css
│   ├── types/                  # TypeScript类型（如需要）
│   │   └── video.types.ts
│   └── index.css               # Vite入口样式
│
├── tests/                      # 测试文件（新增）
│   ├── unit/
│   │   ├── text-parser.test.js
│   │   └── validation.test.js
│   └── e2e/
│       └── editor-flow.test.js
│
├── docs/                       # 项目文档
│   ├── README.md               # 主文档（整合后）
│   ├── ARCHITECTURE.md         # 架构文档
│   ├── API.md                  # API文档
│   └── CONTRIBUTING.md         # 贡献指南
│
├── archive/                    # 归档文件
│   ├── old-scripts/
│   ├── old-docs/
│   └── unused-utils/
│
├── .vscode/                    # VSCode配置（新增）
│   ├── settings.json
│   ├── extensions.json
│   └── launch.json
│
├── index.html                  # 首页
├── editor.html                 # 编辑器页面
├── preview.html                # 预览页面
├── help.html                   # 帮助页面
│
├── package.json                # 依赖配置
├── vite.config.ts              # Vite配置
├── tsconfig.json               # TypeScript配置
├── eslint.config.js            # ESLint配置
├── tailwind.config.js          # Tailwind配置
├── .gitignore                  # Git忽略配置
├── .env.example                # 环境变量示例
│
├── CLAUDE.md                   # Claude指导文档
├── PRD.md                      # 产品需求文档
├── DESIGN_SPEC.md              # 设计规范
├── MODULES.md                  # 模块架构文档
├── PROJECT_RESTRUCTURE.md      # 重构方案
└── progress.md                 # 项目记忆
```

---

## 📊 第三阶段：GitHub Spec-Kit 任务管理

### A. 创建Issue模板

#### 1. Bug Report (.github/ISSUE_TEMPLATE/bug_report.md)

```markdown
---
name: Bug Report
about: 报告一个Bug
title: '[BUG] '
labels: bug
assignees: ''
---

## 🐛 Bug描述
<!-- 清晰简洁地描述Bug -->

## 📋 复现步骤
1.
2.
3.

## 🎯 期望行为
<!-- 描述你期望发生什么 -->

## 📸 截图
<!-- 如果适用，添加截图 -->

## 🖥️ 环境信息
- 浏览器: [例如 Chrome 120]
- 操作系统: [例如 macOS 14]
- 项目版本: [例如 1.0.0]

## 📝 附加信息
<!-- 其他相关信息 -->
```

#### 2. Feature Request (.github/ISSUE_TEMPLATE/feature_request.md)

```markdown
---
name: Feature Request
about: 提出新功能建议
title: '[FEATURE] '
labels: enhancement
assignees: ''
---

## 💡 功能描述
<!-- 清晰简洁地描述你想要的功能 -->

## 🎯 问题背景
<!-- 描述这个功能解决什么问题 -->

## 💭 期望方案
<!-- 描述你期望的实现方式 -->

## 🔄 替代方案
<!-- 描述你考虑过的其他方案 -->

## 📝 附加信息
<!-- 其他相关信息 -->
```

#### 3. Task Template (.github/ISSUE_TEMPLATE/task.md)

```markdown
---
name: Task
about: 创建开发任务
title: '[TASK] '
labels: task
assignees: ''
---

## 📋 任务描述
<!-- 清晰描述任务内容 -->

## 🎯 验收标准
- [ ]
- [ ]
- [ ]

## 🔗 相关Issue
<!-- 关联的Issue编号 -->

## 📝 技术要点
<!-- 技术实现的关键点 -->

## ⏱️ 预估工时
<!-- 预估完成时间 -->
```

### B. 项目看板（GitHub Projects）

#### 看板列配置

```
📥 Backlog      → 待办任务
🔄 In Progress  → 进行中
👀 In Review    → 待审查
✅ Done         → 已完成
🚫 Blocked      → 被阻塞
```

#### 任务优先级标签

```
🔴 P0 - Critical    # 紧急且重要
🟠 P1 - High        # 重要
🟡 P2 - Medium      # 中等
🟢 P3 - Low         # 不紧急
```

### C. 里程碑设置

```
M1: v1.0 - 核心功能完成
- [ ] 编辑器模块重构完成
- [ ] 预览模块重构完成
- [ ] 本地存储功能完善
- [ ] 基础文档完成

M2: v1.1 - API集成
- [ ] Claude API集成
- [ ] Azure TTS集成
- [ ] 错误处理优化

M3: v1.2 - 功能增强
- [ ] 批量操作
- [ ] 导入导出优化
- [ ] 性能优化
```

---

## 🚀 第四阶段：任务拆分（基于Spec-Kit）

### Epic 1: 项目清理与重构 🏗️

#### Task 1.1: 文件清理
- **标题**: [TASK] 清理冗余文件和代码
- **优先级**: P0
- **工时**: 2h
- **验收标准**:
  - [ ] 删除 index-react.html 和 assets.html
  - [ ] 归档旧版 editor.js 和 preview.js
  - [ ] 归档未使用的 utils 文件
  - [ ] 归档过时的测试文档

#### Task 1.2: 文档整合
- **标题**: [TASK] 整合分散的文档到主README
- **优先级**: P1
- **工时**: 3h
- **验收标准**:
  - [ ] 将 API_SETUP.md 整合到 README
  - [ ] 将 DEMO_TEST.md 整合到 README
  - [ ] 将 RENDER_GUIDE.md 整合到 README
  - [ ] 更新主 README 结构
  - [ ] 删除已整合的文档

#### Task 1.3: 创建标准项目结构
- **标题**: [TASK] 建立完整的项目脚手架
- **优先级**: P0
- **工时**: 2h
- **验收标准**:
  - [ ] 创建 docs/ 目录
  - [ ] 创建 tests/ 目录
  - [ ] 创建 .github/ 目录
  - [ ] 创建 .vscode/ 目录
  - [ ] 创建 archive/ 目录

### Epic 2: GitHub工作流配置 🔧

#### Task 2.1: Issue模板配置
- **标题**: [TASK] 创建GitHub Issue模板
- **优先级**: P1
- **工时**: 1h
- **验收标准**:
  - [ ] Bug Report 模板
  - [ ] Feature Request 模板
  - [ ] Task 模板

#### Task 2.2: PR模板配置
- **标题**: [TASK] 创建Pull Request模板
- **优先级**: P1
- **工时**: 0.5h

#### Task 2.3: 看板配置
- **标题**: [TASK] 配置GitHub Projects看板
- **优先级**: P2
- **工时**: 1h
- **验收标准**:
  - [ ] 创建项目看板
  - [ ] 配置看板列
  - [ ] 配置标签系统
  - [ ] 设置自动化规则

### Epic 3: 测试框架搭建 🧪

#### Task 3.1: 单元测试环境
- **标题**: [TASK] 配置单元测试环境
- **优先级**: P2
- **工时**: 3h
- **验收标准**:
  - [ ] 安装 Vitest
  - [ ] 配置测试脚本
  - [ ] 编写示例测试
  - [ ] 更新 package.json

#### Task 3.2: E2E测试环境
- **标题**: [TASK] 配置E2E测试环境
- **优先级**: P3
- **工时**: 4h
- **验收标准**:
  - [ ] 安装 Playwright
  - [ ] 配置测试脚本
  - [ ] 编写示例测试

### Epic 4: 代码质量提升 ✨

#### Task 4.1: ESLint规则完善
- **标题**: [TASK] 完善ESLint规则
- **优先级**: P1
- **工时**: 1h

#### Task 4.2: Prettier配置
- **标题**: [TASK] 配置代码格式化工具
- **优先级**: P2
- **工时**: 0.5h

#### Task 4.3: Git Hooks
- **标题**: [TASK] 配置Git Hooks（Husky）
- **优先级**: P2
- **工时**: 1h
- **验收标准**:
  - [ ] pre-commit: 运行 lint
  - [ ] pre-push: 运行测试

---

## ✅ 执行检查清单

### 阶段1：清理（今天完成）
- [ ] 删除冗余HTML页面
- [ ] 归档旧版JavaScript文件
- [ ] 归档未使用的工具文件
- [ ] 归档过时文档

### 阶段2：结构（1-2天）
- [ ] 创建标准目录结构
- [ ] 移动文件到对应目录
- [ ] 更新文件引用路径
- [ ] 整合文档到主README

### 阶段3：工作流（1天）
- [ ] 创建Issue模板
- [ ] 创建PR模板
- [ ] 配置项目看板
- [ ] 设置里程碑

### 阶段4：测试与质量（2-3天）
- [ ] 配置单元测试
- [ ] 配置E2E测试
- [ ] 完善代码规范
- [ ] 配置Git Hooks

---

## 📈 预期成果

### 代码质量
- ✅ 消除冗余代码和文件
- ✅ 清晰的模块化架构
- ✅ 统一的代码规范
- ✅ 完善的测试覆盖

### 项目管理
- ✅ 标准化的Issue流程
- ✅ 清晰的任务看板
- ✅ 可追踪的开发进度
- ✅ 规范的协作流程

### 文档质量
- ✅ 统一的文档入口
- ✅ 完整的架构说明
- ✅ 清晰的贡献指南
- ✅ 及时的更新维护

---

## 🔗 参考资源

- [GitHub Issue模板文档](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository)
- [GitHub Projects文档](https://docs.github.com/en/issues/planning-and-tracking-with-projects)
- [Spec-Kit最佳实践](https://github.com/github/spec-kit)
- [项目脚手架规范](https://github.com/elsewhencode/project-guidelines)

---

*创建时间：2024-10-05*
*负责人：开发团队*
*当前状态：规划中*
