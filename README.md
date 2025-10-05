# 🎬 Audio Knowledge - AI驱动的视频生成平台

> 基于 Remotion 4.x 的 AI 视频生成 Web 应用，将文本内容智能转化为专业的讲解视频

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?logo=vite)](https://vitejs.dev/)

---

## 📋 目录

- [功能特性](#功能特性)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [核心模块](#核心模块)
- [API配置](#api配置)
- [Demo功能](#demo功能)
- [视频渲染](#视频渲染)
- [开发指南](#开发指南)
- [测试](#测试)
- [部署](#部署)
- [常见问题](#常见问题)
- [贡献指南](#贡献指南)

---

## ✨ 功能特性

### 核心功能
- 🤖 **Claude AI 智能解析** - 真实 AI 驱动的文本理解和章节划分 ✨ **NEW**
- 📝 **智能文本解析** - 支持 AI 模式和本地算法双模式
- 🎬 **视频生成** - 基于 Remotion 的高质量视频渲染
- 🎙️ **语音合成** - Azure TTS 生成专业旁白
- 📊 **章节管理** - 可视化的章节编辑和排序
- 🎨 **自定义样式** - 丰富的视觉效果和主题配置
- 💾 **本地存储** - 基于 localStorage 的项目持久化

### Demo演示
- 🎭 **交互式演示** - 3步骤产品演示流程
- 🎥 **模拟视频** - 完整的功能预览体验
- 📱 **响应式设计** - 适配各种设备尺寸

---

## 🛠️ 技术栈

### 核心技术
- **框架**: [Remotion 4.x](https://www.remotion.dev/) - React视频渲染引擎
- **构建工具**: [Vite 5.x](https://vitejs.dev/) - 快速开发和构建
- **前端**: 原生 JavaScript (ES6+) 模块化架构
- **样式**: Tailwind CSS + PostCSS

### AI服务
- **文本分析**: Claude 3.5 Sonnet API - 智能章节解析 ✨ **NEW**
- **语音合成**: Azure Text-to-Speech - 专业旁白生成
- **本地算法**: mockParseText() - 离线文本解析 (Fallback)

### 开发工具
- ESLint - 代码规范
- TypeScript - 类型支持（部分）
- Git Hooks - 提交前检查

---

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- npm >= 8.0.0

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd audio-knowledge
```

2. **安装依赖**
```bash
npm install
```

3. **配置环境变量**（可选）
```bash
cp .env.example .env
# 编辑 .env 文件，填入API密钥
```

4. **启动开发服务器**
```bash
npm run dev
# 访问 http://localhost:5173
```

5. **构建生产版本**
```bash
npm run build
npm run preview
```

---

## 📁 项目结构

```
audio-knowledge/
├── .github/                    # GitHub配置
│   ├── ISSUE_TEMPLATE/         # Issue模板
│   └── workflows/              # CI/CD工作流
│
├── public/                     # 静态资源
│   ├── audio/                  # 音频文件
│   └── assets/                 # 图片/图标
│
├── src/                        # 源代码
│   ├── modules/                # 功能模块
│   │   ├── editor/             # 编辑器模块 (5个文件)
│   │   ├── preview/            # 预览模块 (5个文件)
│   │   └── shared/             # 共享工具 (3个文件)
│   ├── scripts/                # 页面脚本
│   │   └── home.js             # 首页脚本
│   ├── styles/                 # 样式文件
│   │   ├── globals.css
│   │   ├── home.css
│   │   ├── editor.css
│   │   └── preview.css
│   └── types/                  # TypeScript类型
│
├── tests/                      # 测试文件
│   ├── unit/                   # 单元测试
│   └── e2e/                    # E2E测试
│
├── docs/                       # 项目文档
│
├── archive/                    # 归档文件
│   ├── old-scripts/            # 旧版脚本
│   ├── old-docs/               # 过时文档
│   └── unused-utils/           # 未使用工具
│
├── index.html                  # 首页
├── editor.html                 # 编辑器页面
├── preview.html                # 预览页面
├── help.html                   # 帮助页面
│
└── 配置文件
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── eslint.config.js
    └── tailwind.config.js
```

详细架构说明请查看 [MODULES.md](./docs/MODULES.md)

---

## 🧩 核心模块

### 编辑器模块 (`src/modules/editor/`)
- **editor-main.js** - 主入口协调器
- **editor-ui.js** - UI交互管理
- **text-parser.js** - 文本解析（含mockParseText）
- **chapter-manager.js** - 章节CRUD管理
- **project-storage.js** - 本地存储管理

### 预览模块 (`src/modules/preview/`)
- **preview-main.js** - 预览主入口
- **preview-ui.js** - 预览界面UI
- **video-player.js** - 视频播放控制
- **subtitle-renderer.js** - 字幕渲染系统
- **preview-storage.js** - 预览数据管理

### 共享工具 (`src/modules/shared/`)
- **dom-utils.js** - DOM操作工具
- **notification.js** - 通知提示系统
- **validation.js** - 数据验证工具

完整模块文档请查看 [MODULES.md](./docs/MODULES.md)

---

## 🔑 API配置

### Claude API（可选）

项目支持两种文本解析方式：

1. **本地Mock算法**（默认）
   - 无需API密钥
   - 基于规则的文本分割
   - 适合开发测试

2. **Claude AI解析**（推荐）
   - 需要Claude API密钥
   - 智能语义分析
   - 更准确的章节划分

#### 配置步骤

1. **获取API密钥**
   - 访问 [Anthropic Console](https://console.anthropic.com/)
   - 创建API密钥

2. **配置环境变量**
```bash
# .env文件
VITE_CLAUDE_API_KEY=sk-ant-api03-your-api-key-here
```

3. **重启开发服务器**
```bash
npm run dev
```

### Azure Text-to-Speech（可选）

用于语音合成功能：

```bash
# .env文件
VITE_AZURE_SPEECH_KEY=your_azure_key
VITE_AZURE_SPEECH_REGION=eastus
```

### 安全建议
⚠️ **重要**：
- `.env` 文件已加入 `.gitignore`，不会被提交
- 前端API密钥会暴露，生产环境建议使用后端代理
- 建议架构：前端 → 后端API → Claude/Azure

---

## 🎭 Demo功能

项目包含一个完整的交互式演示模块，展示产品核心能力。

### 访问方式
1. 打开首页 `http://localhost:5173`
2. 点击 **"观看演示视频"** 按钮
3. 体验3步演示流程

### 演示流程

#### Step 1: 文本输入
- ✨ 打字机动画效果
- 📝 自动输入演示文本
- ⏱️ 约6-8秒完成

#### Step 2: AI智能解析
- 🤖 AI分析加载动画（2秒）
- 📊 章节卡片逐个展示
- 🎬 滑入动画效果

#### Step 3: 视频生成
- 🎥 模拟视频播放器
- ▶️ 播放/暂停控制
- 📈 10秒进度条动画

### Demo特点
- **完全独立** - 使用硬编码Mock数据
- **纯前端** - 不依赖任何API
- **与真实功能隔离** - 互不影响

详细测试说明请查看 [DEMO_TEST.md](./DEMO_TEST.md)（归档）

---

## 🎬 视频渲染

### 使用Remotion CLI渲染

```bash
# 渲染完整视频
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4

# 渲染特定帧范围（测试用）
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4 --frames=0-600

# 高质量渲染
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4 --codec=h264 --quality=100
```

### 渲染参数

| 参数 | 说明 | 示例 |
|------|------|------|
| `--frames` | 帧范围 | `0-600` (前10秒) |
| `--codec` | 编码器 | `h264`, `h265` |
| `--quality` | 质量 | `1-100` |
| `--concurrency` | 并发数 | `4` |

### 性能提示
- 全视频 = 90,000帧（25分钟 × 60fps）
- 渲染耗时数小时，建议先测试小范围
- 考虑使用云渲染服务（AWS Lambda等）

更多渲染指南请查看 [RENDER_GUIDE.md](./RENDER_GUIDE.md)（归档）

---

## 💻 开发指南

### 命令速查

```bash
# 开发
npm run dev              # 启动开发服务器
npm run build            # 构建生产版本
npm run preview          # 预览生产构建

# 代码质量
npm run typecheck        # TypeScript类型检查
npm run lint             # ESLint检查

# 音频生成（需要配置Azure TTS）
python3 generate_narration.py
```

### 添加新功能

1. **创建功能模块**
```bash
# 在对应目录创建新模块
touch src/modules/editor/new-feature.js
```

2. **遵循模块规范**
```javascript
// 使用ES6模块导出
export function newFeature() {
  // 实现功能
}
```

3. **在主入口导入**
```javascript
import { newFeature } from './new-feature.js';
```

4. **更新文档**
   - 更新 docs/MODULES.md
   - 添加使用示例

### 编码规范

- **文件名**: kebab-case (`text-parser.js`)
- **类名**: PascalCase (`ChapterManager`)
- **函数名**: camelCase (`parseText`)
- **常量**: UPPER_SNAKE_CASE (`MAX_CHAPTERS`)

---

## 🧪 测试

### 单元测试
```bash
npm run test:unit
```

### E2E测试
```bash
npm run test:e2e
```

### 测试覆盖率
```bash
npm run test:coverage
```

---

## 🚀 部署

### 静态部署（Vercel/Netlify）

```bash
npm run build
# 部署 dist/ 目录
```

### Docker部署

```bash
docker build -t audio-knowledge .
docker run -p 5173:5173 audio-knowledge
```

---

## ❓ 常见问题

### Q1: 环境变量读取不到
**A**: 确保：
- 变量名以 `VITE_` 开头
- 重启了开发服务器
- 使用 `import.meta.env.VITE_XXX` 读取

### Q2: API返回401错误
**A**: 检查API密钥是否正确，是否有多余空格

### Q3: 模块加载失败
**A**: 检查：
- 浏览器是否支持ES6模块
- 路径是否正确
- 是否使用 `type="module"`

### Q4: 视频渲染太慢
**A**:
- 先用 `--frames=0-600` 测试
- 降低 `--quality` 参数
- 考虑云渲染服务

---

## 🤝 贡献指南

### 提交Issue

使用提供的Issue模板：
- [Bug Report](.github/ISSUE_TEMPLATE/bug_report.md)
- [Feature Request](.github/ISSUE_TEMPLATE/feature_request.md)
- [Task](.github/ISSUE_TEMPLATE/task.md)

### 提交PR

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交改动 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

详细流程请参考 [贡献指南](./CONTRIBUTING.md)

---

## 📚 相关文档

- [AI_PARSING_GUIDE.md](./AI_PARSING_GUIDE.md) - AI 智能解析功能指南 ✨ **NEW**
- [CLAUDE.md](./CLAUDE.md) - Claude AI指导文档
- [PRD.md](./PRD.md) - 产品需求文档
- [DESIGN_SPEC.md](./DESIGN_SPEC.md) - 设计规范
- [MODULES.md](./docs/MODULES.md) - 模块架构文档
- [PROJECT_RESTRUCTURE.md](./docs/PROJECT_RESTRUCTURE.md) - 重构方案
- [CLEANUP_PLAN.md](./docs/CLEANUP_PLAN.md) - 清理计划
- [progress.md](./progress.md) - 项目记忆

---

## 📄 许可证

MIT License - 详见 [LICENSE](./LICENSE) 文件

---

## 👥 团队

- **产品**: AI产品经理
- **设计**: AI UI/UX设计师
- **开发**: AI前端/后端工程师

---

## 🙏 致谢

- [Remotion](https://www.remotion.dev/) - 视频渲染引擎
- [Anthropic](https://www.anthropic.com/) - Claude AI
- [Microsoft Azure](https://azure.microsoft.com/) - 语音服务
- [Vite](https://vitejs.dev/) - 构建工具

---

*最后更新：2024-10-05*
*版本：1.0.0*
