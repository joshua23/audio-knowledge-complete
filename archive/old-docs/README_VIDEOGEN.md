# VideoGen AI - 智能视频生成平台

## 项目概述

VideoGen AI 是一个基于 Remotion 的智能视频生成平台，让用户通过简单的文本输入即可创建专业的知识分享类视频。平台集成了 AI 文本解析、Azure TTS 语音合成、动态视频渲染等先进技术。

## 功能特性

### 核心功能
- **AI 智能解析**：自动识别文本结构，智能划分章节
- **专业旁白生成**：集成 Azure 神经网络语音合成
- **实时预览渲染**：基于 Remotion 的浏览器内视频渲染
- **动态视觉效果**：丰富的动画库和转场效果
- **灵活导出选项**：支持多种分辨率和格式

### 技术特点
- 纯前端实现，无需后端服务器
- 基于现有 Remotion 项目组件复用
- 响应式设计，支持多设备访问
- 模块化架构，易于扩展维护

## 项目结构

```
audio-knowledge/
├── index.html                 # 首页 - 产品介绍和导航
├── editor.html               # 编辑器页面 - 文本输入和章节编辑
├── preview.html              # 预览页面 - 视频预览和导出
├── src/
│   ├── styles/              # CSS 样式文件
│   │   ├── globals.css      # 全局样式和设计系统
│   │   ├── home.css         # 首页样式
│   │   ├── editor.css       # 编辑器样式
│   │   └── preview.css      # 预览页样式
│   ├── scripts/             # JavaScript 文件
│   │   ├── home.js          # 首页交互
│   │   ├── editor.js        # 编辑器功能
│   │   └── preview.js       # 预览页功能
│   ├── types/               # TypeScript 类型定义
│   │   └── video.types.ts   # 视频相关类型
│   ├── utils/               # 工具函数
│   │   ├── aiParser.ts      # AI 文本解析
│   │   ├── ttsGenerator.ts  # TTS 音频生成
│   │   └── videoComposer.js # 视频合成
│   └── remotion/            # 现有 Remotion 组件（复用）
│       ├── components/      # 可复用组件
│       ├── scenes/          # 场景组件
│       └── design/          # 设计系统
└── public/
    └── audio/               # 音频资源
        ├── narration/       # 旁白音频
        └── music/           # 背景音乐
```

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
创建 `.env` 文件并配置：
```env
# Azure TTS 配置（可选，用于语音生成）
VITE_AZURE_SPEECH_KEY=your_azure_key
VITE_AZURE_SPEECH_REGION=eastus

# Claude API 配置（可选，用于 AI 解析）
VITE_CLAUDE_API_KEY=your_claude_key
```

### 3. 启动开发服务器
```bash
npm run dev
```

### 4. 访问应用
- 首页：http://localhost:5173/index.html
- 编辑器：http://localhost:5173/editor.html
- 预览页：http://localhost:5173/preview.html

## 使用流程

### 步骤 1：文本输入
1. 访问编辑器页面
2. 在文本框中输入或粘贴内容
3. 点击"AI智能解析"自动生成章节结构

### 步骤 2：章节编辑
1. 查看 AI 生成的章节结构
2. 可手动编辑章节标题和内容
3. 调整章节顺序（拖拽排序）
4. 添加或删除章节

### 步骤 3：配置设置
1. 选择背景音乐（可选）
2. 选择语音类型
3. 设置视频参数

### 步骤 4：生成预览
1. 点击"生成视频"
2. 系统自动生成旁白音频
3. 跳转到预览页面

### 步骤 5：导出视频
1. 在预览页面查看效果
2. 调整导出设置（分辨率、质量等）
3. 点击"开始导出"
4. 下载生成的视频文件

## 技术实现

### AI 文本解析
- 使用 Claude API 进行智能文本分析
- 自动识别章节结构和重点内容
- 提供离线 fallback 解析方案

### 音频生成
- 集成 Azure Cognitive Services TTS
- 支持多种语言和音色选择
- 前端直接调用 API 生成音频

### 视频渲染
- 基于 Remotion React 组件
- 动态生成视频 Composition
- 浏览器内实时预览

### 数据存储
- 使用 LocalStorage 保存项目草稿
- IndexedDB 存储音频文件
- 无需后端数据库

## API 配置说明

### Azure TTS 配置
1. 访问 [Azure Portal](https://portal.azure.com)
2. 创建 Speech Service 资源
3. 获取 API Key 和 Region
4. 配置到环境变量

### Claude API 配置
1. 访问 [Anthropic Console](https://console.anthropic.com)
2. 创建 API Key
3. 配置到环境变量

## 开发说明

### 添加新场景
1. 在 `src/remotion/scenes/` 创建新场景组件
2. 在 `videoComposer.js` 中注册场景
3. 更新章节渲染逻辑

### 自定义样式
1. 修改 `src/styles/globals.css` 中的 CSS 变量
2. 遵循设计系统规范
3. 保持响应式适配

### 扩展功能
1. 在 `src/utils/` 添加新的工具函数
2. 在 `src/types/` 定义类型
3. 更新相应页面逻辑

## 注意事项

### 性能优化
- 视频渲染可能占用大量资源
- 建议使用 Chrome 浏览器
- 长视频建议分段渲染

### 浏览器兼容
- 主要支持 Chrome/Edge (Chromium)
- Firefox 部分功能可能受限
- Safari 不支持某些 Web API

### API 限制
- Azure TTS 有请求频率限制
- Claude API 有 token 限制
- 建议实现缓存机制

## 部署说明

### 静态部署
```bash
# 构建生产版本
npm run build

# 部署 dist 目录到静态服务器
# 可使用 Netlify、Vercel、GitHub Pages 等
```

### Docker 部署
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 常见问题

### Q: 为什么视频导出很慢？
A: Remotion 在浏览器中渲染视频需要大量计算资源。建议：
- 使用高性能设备
- 选择较低的分辨率和质量
- 考虑使用 Remotion 云渲染服务

### Q: 如何添加自定义字体？
A: 在 `index.html` 中添加字体链接，然后在 CSS 中使用：
```css
@import url('your-font-url');
:root {
  --font-family-primary: 'Your Font', sans-serif;
}
```

### Q: 支持哪些视频格式？
A: 目前支持：
- MP4 (H.264) - 推荐，兼容性最好
- WebM (VP8/VP9) - 文件更小，但兼容性较差

### Q: 如何处理大文本？
A: 对于超长文本：
- AI 会自动分割成多个章节
- 每个章节控制在 3 分钟以内
- 总时长建议不超过 15 分钟

## 更新日志

### v1.0.0 (2024-10-05)
- 初始版本发布
- 实现核心功能：文本解析、音频生成、视频预览
- 完成三个主要页面：首页、编辑器、预览页
- 集成 AI 解析和 TTS 功能

## 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

MIT License

## 联系方式

- 项目主页：[VideoGen AI](https://videogen-ai.example.com)
- 问题反馈：[GitHub Issues](https://github.com/your-repo/issues)
- 技术支持：support@videogen-ai.com

---

**注意**：这是一个演示项目，某些功能（如实际的视频导出）需要配置相应的 API 密钥和服务才能完全工作。