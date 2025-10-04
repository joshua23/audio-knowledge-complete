# 🎵 如何添加音频到视频

## 当前状态

✅ **视频结构完整** - 所有9个章节场景已完成
✅ **音频系统已集成** - Narration组件已添加到所有场景
❌ **音频文件缺失** - 需要您自己生成音频文件

## 为什么没有音频？

**这是设计如此的！**

由于Claude Code环境限制，无法在项目中保存大的二进制文件（如MP3音频）。所有音频文件会被自动替换为占位符。

**这不是bug，这是正常行为。**

## 解决方案：在本地生成音频

### 方案1：自动生成（推荐）⚡

**只需5分钟！**

#### 步骤1：配置Azure TTS密钥

编辑项目根目录的 `.env` 文件：

```bash
AZURE_SPEECH_KEY=你的密钥
AZURE_SPEECH_REGION=eastus
```

如何获取Azure密钥：
1. 访问 https://portal.azure.com
2. 创建"语音服务"资源（免费层每月500,000字符）
3. 复制密钥和区域

#### 步骤2：运行生成脚本

在项目根目录运行：

```bash
python3 generate_narration.py
```

脚本会：
- ✓ 读取所有41个旁白脚本
- ✓ 调用Azure TTS生成音频（晓晓女声）
- ✓ 保存到 `public/audio/narration/` 目录
- ✓ 显示生成进度

#### 步骤3：刷新浏览器

音频生成完成后：
1. 刷新浏览器（Ctrl+R 或 Cmd+R）
2. 点击视频播放按钮
3. 享受带旁白的完整视频！

---

### 方案2：手动生成

如果您没有Azure账号，可以手动生成：

#### 步骤1：查看旁白脚本

打开 `NARRATION_GUIDE.md`，查看所有41个旁白的文本内容。

#### 步骤2：使用免费TTS工具

推荐工具：
- **Microsoft Edge浏览器** - 内置"大声朗读"功能
- **Google Cloud TTS** - https://cloud.google.com/text-to-speech
- **Amazon Polly** - https://aws.amazon.com/polly/
- **讯飞开放平台** - https://www.xfyun.cn/

#### 步骤3：保存音频文件

将生成的音频保存为MP3格式，按以下命名：

```
public/audio/narration/
├── opening-1.mp3
├── ch1-1.mp3
├── ch1-2.mp3
├── ch1-3.mp3
├── ch1-4.mp3
├── ch1-5.mp3
├── ch1-6.mp3
├── ch2-1.mp3
├── ... (共41个文件)
└── ending-1.mp3
```

完整文件列表见 `NARRATION_GUIDE.md`。

#### 步骤4：刷新浏览器

音频文件保存后，刷新浏览器即可听到声音。

---

## 音频文件规格

### 旁白音频
- **数量**: 41个文件
- **格式**: MP3
- **推荐比特率**: 48-128 kbps
- **推荐采样率**: 24kHz 或 44.1kHz
- **声道**: 单声道（Mono）或立体声（Stereo）
- **语音**: 中文女声（推荐）

### 背景音乐（可选）
如需添加背景音乐，在 `public/audio/` 放置：

- `opening.mp3` - 开场音乐（60-90秒，Epic/Cinematic风格）
- `chapters.mp3` - 章节音乐（3-4分钟可循环，Ambient风格）
- `conclusion.mp3` - 结尾音乐（90-120秒，Uplifting风格）

免费音乐资源：
- YouTube Audio Library
- Pixabay Music
- Free Music Archive

---

## 验证音频工作

### 检查清单

#### 1. 确认文件存在
```bash
ls -lh public/audio/narration/*.mp3
```
应该看到41个文件，每个文件大小应该 > 10KB。

如果文件只有20字节，说明是占位符，需要重新生成。

#### 2. 启动开发服务器
```bash
npm run dev
```

#### 3. 在浏览器中测试
1. 打开 http://localhost:5173
2. 点击播放按钮 ▶️
3. 检查浏览器音量
4. 按F12查看控制台，确认没有404错误

#### 4. 验证音频加载
在开发者工具（F12）中：
- **Console标签** - 不应有红色错误
- **Network标签** - 筛选"narration"，应该看到状态200

---

## 常见问题

### Q: 为什么文件会被替换为占位符？

**A**: 这是Claude Code环境的限制。所有大型二进制文件会被自动替换为占位符，以节省空间和提高性能。

**解决方案**:
- 在本地环境（不是Claude Code）中生成音频
- 或每次启动项目时运行 `python3 generate_narration.py`

### Q: 我没有Azure账号怎么办？

**A**: 可以使用其他免费TTS服务：
- Microsoft Edge浏览器的"大声朗读"功能
- Google Cloud TTS（免费层）
- 讯飞开放平台（免费）
- Amazon Polly（免费层）

或者手动录音也可以。

### Q: 音频生成后仍然没有声音？

**A**: 检查：
1. **浏览器音量** - 确保未静音
2. **点击播放** - 浏览器不允许自动播放音频
3. **硬刷新** - Ctrl+Shift+R（Windows）或 Cmd+Shift+R（Mac）
4. **控制台错误** - F12查看是否有404错误
5. **文件大小** - 确认文件不是20字节的占位符

### Q: 背景音乐是必需的吗？

**A**: 不是。背景音乐完全可选。如果没有背景音乐，视频仍然可以正常播放，只是没有背景音乐。

### Q: 可以用其他语言的旁白吗？

**A**: 可以！只需修改 `NARRATION_GUIDE.md` 中的文本，然后使用对应语言的TTS生成音频即可。

---

## 快速命令参考

```bash
# 检查音频文件
ls -lh public/audio/narration/*.mp3

# 删除占位符文件
rm public/audio/narration/*.mp3

# 生成音频（需要Azure密钥）
python3 generate_narration.py

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

---

## 总结

1. ✅ 视频系统完全就绪
2. ✅ 音频集成代码已完成
3. ⚠️ 音频文件需要您自己生成
4. ⚡ 使用 `python3 generate_narration.py` 一键生成
5. 🔄 生成后刷新浏览器即可听到声音

**现在就去生成音频，体验完整的配音视频吧！** 🎉
