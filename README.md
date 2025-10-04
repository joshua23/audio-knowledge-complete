# 可视化决策效能论 - 动态信息图表视频

一个25分钟的完整动态信息图表视频，使用Remotion框架构建，展示数据可视化如何帮助决策的深度分析。

## 📺 项目概述

### 视频规格
- **时长**: 25分钟（1500秒 / 90,000帧）
- **分辨率**: 1920x1080 (Full HD)
- **帧率**: 60 FPS
- **风格**: 专业动态信息图表

### 章节结构
1. **开场序列** - 引入核心问题
2. **第1章：决策本质** - 决策的四个阶段
3. **第2章：效能金字塔** - 可视化的四个层级
4. **第3章：因果关系** - 最高效的决策可视化
5. **第4章：案例研究** - 电商降价决策对比
6. **第5章：实施建议** - 四阶段路线图
7. **第6章：前沿趋势** - 未来发展方向
8. **第7章：核心结论** - 黄金法则
9. **片尾致谢** - 参考资料和致谢

## 🚀 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:5173 查看视频预览。

### 构建项目
```bash
npm run build
```

## 🎵 关于音频

### 当前状态：无音频

视频当前**没有旁白和背景音乐**。这是正常的！

音频文件需要您自己生成，因为项目环境不允许保存大型二进制文件。

### 如何添加音频

#### ⚡ 方案1：自动生成（推荐，5分钟）

1. **配置Azure TTS密钥**

   编辑 `.env` 文件：
   ```bash
   AZURE_SPEECH_KEY=你的密钥
   AZURE_SPEECH_REGION=eastus
   ```

2. **运行生成脚本**
   ```bash
   python3 generate_narration.py
   ```

3. **刷新浏览器**

   音频会自动保存到 `public/audio/narration/`，刷新页面即可听到旁白。

#### 📖 方案2：手动生成

详细步骤请查看 **`HOW_TO_ADD_AUDIO.md`**

### 音频文件清单

需要生成的旁白文件：
- `opening-1.mp3` - 开场（1个）
- `ch1-*.mp3` - 第1章（6个）
- `ch2-*.mp3` - 第2章（10个）
- `ch3-*.mp3` - 第3章（5个）
- `ch4-*.mp3` - 第4章（5个）
- `ch5-*.mp3` - 第5章（5个）
- `ch6-*.mp3` - 第6章（4个）
- `ch7-*.mp3` - 第7章（4个）
- `ending-1.mp3` - 片尾（1个）

**总计：41个旁白文件**

完整的旁白脚本见 **`NARRATION_GUIDE.md`**

## 📁 项目结构

```
project/
├── src/
│   ├── remotion/
│   │   ├── components/      # 可复用组件
│   │   │   ├── AnimatedText.tsx
│   │   │   ├── BackgroundMusic.tsx
│   │   │   ├── BackgroundParticles.tsx
│   │   │   ├── Narration.tsx
│   │   │   └── Subtitle.tsx
│   │   ├── scenes/          # 视频场景
│   │   │   ├── OpeningSequence.tsx
│   │   │   ├── Chapter1Decision.tsx
│   │   │   ├── Chapter2Pyramid.tsx
│   │   │   ├── Chapter3Causal.tsx
│   │   │   ├── Chapter4CaseStudy.tsx
│   │   │   ├── Chapter5Implementation.tsx
│   │   │   ├── Chapter6Trends.tsx
│   │   │   ├── Chapter7Conclusion.tsx
│   │   │   └── EndingCredits.tsx
│   │   ├── design/          # 设计系统
│   │   │   ├── theme.ts         # 颜色、字体、间距
│   │   │   ├── audioConfig.ts   # 音频配置
│   │   │   └── narrationConfig.ts # 旁白配置
│   │   ├── utils/           # 工具函数
│   │   │   ├── animations.ts
│   │   │   └── audio.ts
│   │   ├── Root.tsx         # Remotion根组件
│   │   └── VideoComposition.tsx # 视频组合
│   ├── App.tsx              # 应用主入口
│   └── main.tsx
├── public/
│   └── audio/
│       ├── narration/       # 旁白音频（需要生成）
│       ├── opening.mp3      # 背景音乐（可选）
│       ├── chapters.mp3     # 背景音乐（可选）
│       └── conclusion.mp3   # 背景音乐（可选）
├── generate_narration.py    # 音频生成脚本
├── NARRATION_GUIDE.md       # 旁白脚本
├── AUDIO_GUIDE.md           # 音频系统说明
├── HOW_TO_ADD_AUDIO.md      # 添加音频指南
└── package.json
```

## 🎨 设计系统

### 颜色主题
- **主色**: 蓝色系（科技感）
- **辅助色**: 绿色系（增长、正面）
- **强调色**: 橙色、红色（重要信息）
- **背景**: 深色渐变

### 动画风格
- 流畅的spring动画
- 渐入渐出效果
- 粒子背景
- 数据驱动的动画

### 字体
- 标题：粗体、大字号
- 正文：中等字重
- 代码/数据：等宽字体

## 🛠 技术栈

- **框架**: React + TypeScript
- **视频**: Remotion 4.x
- **样式**: Tailwind CSS
- **图标**: Lucide React
- **构建**: Vite
- **TTS**: Microsoft Azure Text-to-Speech

## 📚 文档

- **`NARRATION_GUIDE.md`** - 完整的41个旁白脚本
- **`AUDIO_GUIDE.md`** - 音频系统详细说明
- **`HOW_TO_ADD_AUDIO.md`** - 添加音频的完整指南
- **`generate_narration.py`** - 自动化音频生成脚本

## 🔧 开发

### 预览单个场景
编辑 `src/remotion/VideoComposition.tsx`，注释掉其他场景。

### 修改时长
在 `src/App.tsx` 中调整 `durationInFrames` 参数。

### 自定义主题
编辑 `src/remotion/design/theme.ts`。

### 添加新场景
1. 在 `src/remotion/scenes/` 创建新组件
2. 在 `VideoComposition.tsx` 中添加 `<Sequence>`
3. 添加对应的旁白音频

## 📊 渲染视频

### 使用Remotion CLI

```bash
# 渲染整个视频
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4

# 渲染特定帧范围
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4 --frames=0-600

# 高质量渲染
npx remotion render src/remotion/Root.tsx VideoComposition output.mp4 --codec=h264 --quality=100
```

**注意**: 渲染25分钟的60fps视频需要大量时间和计算资源。建议先渲染短片段测试。

## ⚠️ 重要提示

### 关于音频文件

项目环境会自动将音频文件替换为占位符。这是正常行为，不是bug。

**解决方案**:
1. 在本地环境中生成音频
2. 或每次启动项目时运行 `python3 generate_narration.py`

### 性能考虑

- 25分钟60fps = 90,000帧
- 渲染时间可能需要数小时
- 建议先渲染短片段进行测试
- 生产环境建议使用云渲染服务

## 🤝 贡献

欢迎提交问题和改进建议！

## 📄 许可

MIT License

## 🎯 下一步

1. ✅ 安装依赖并启动项目
2. ⚠️ 生成音频文件（必需）
3. ✅ 在浏览器中预览视频
4. ✅ 根据需要调整内容和样式
5. ✅ 渲染最终视频

---

**开始使用**: 运行 `npm run dev`，然后查看 `HOW_TO_ADD_AUDIO.md` 添加音频！🎉
