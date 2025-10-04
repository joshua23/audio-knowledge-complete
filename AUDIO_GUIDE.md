# 音频系统使用指南

本项目已经集成了完整的音频系统，包括**背景音乐**和**旁白配音**。

## 📂 音频文件结构

在项目根目录创建 `public/audio/` 文件夹，并添加以下音频文件：

```
public/
  audio/
    # 背景音乐
    opening.mp3          # 开场音乐 (60秒)
    chapters.mp3         # 章节背景音乐 (3-4分钟，循环)
    conclusion.mp3       # 结尾音乐 (90-120秒)

    # 旁白配音（重要！）
    narration/
      opening-1.mp3
      ch1-1.mp3 到 ch1-6.mp3
      ch2-1.mp3 到 ch2-10.mp3
      ch3-1.mp3 到 ch3-5.mp3
      ch4-1.mp3 到 ch4-5.mp3
      ch5-1.mp3 到 ch5-5.mp3
      ch6-1.mp3 到 ch6-4.mp3
      ch7-1.mp3 到 ch7-4.mp3
      ending-1.mp3
```

## 🎙️ 旁白音频（必需）

**旁白配音是视频的核心内容！** 请查看 `NARRATION_GUIDE.md` 获取：
- 完整的旁白脚本（逐句）
- AI语音合成教程（2-3小时完成）
- 真人录制指南
- 推荐的语音合成平台

**快速生成旁白（推荐）：**
1. 打开 `NARRATION_GUIDE.md`
2. 使用 Microsoft Azure TTS（免费）
3. 逐句生成音频并下载
4. 保存到 `public/audio/narration/` 文件夹

---

## 🎵 背景音乐（可选）

## 音乐风格推荐

### 1. 开场音乐 (opening.mp3)
- **风格**: Epic Cinematic / 科技感电子音乐
- **情绪**: 宏大、激励、引人入胜
- **时长**: 60-90秒
- **参考**: Hans Zimmer - "Arrival" 风格
- **特点**: 逐渐增强、有层次感、科技未来感

### 2. 章节背景音乐 (chapters.mp3)
- **风格**: Ambient Background / Corporate
- **情绪**: 专业、流畅、不抢戏
- **时长**: 3-4分钟（可循环）
- **参考**: "Inspiring Corporate" 类型
- **特点**: 轻柔稳定、不干扰旁白、适合长时间播放

### 3. 结尾音乐 (conclusion.mp3)
- **风格**: Uplifting / Motivational
- **情绪**: 总结、鼓舞、有收获感
- **时长**: 90-120秒
- **参考**: "Success" 或 "Achievement" 主题
- **特点**: 积极向上、有力量感、完整收尾

## 免费音乐资源推荐

### 高质量免费资源：
1. **YouTube Audio Library** (完全免费)
   - https://www.youtube.com/audiolibrary
   - 分类齐全，质量高

2. **Pixabay Music** (完全免费，无版权限制)
   - https://pixabay.com/music/
   - 搜索关键词: "corporate", "cinematic", "inspiring"

3. **Free Music Archive**
   - https://freemusicarchive.org/
   - 需要检查具体许可证

4. **Incompetech** (Kevin MacLeod)
   - https://incompetech.com/music/
   - 只需署名即可使用

### 付费高级资源：
1. **Epidemic Sound** - https://www.epidemicsound.com/
2. **Artlist** - https://artlist.io/
3. **AudioJungle** - https://audiojungle.net/

## 搜索关键词建议

在音乐库中搜索这些关键词：

### 开场音乐:
- "Epic Cinematic"
- "Technology"
- "Inspiring Intro"
- "Futuristic"
- "Innovation"

### 章节音乐:
- "Corporate Background"
- "Ambient Presentation"
- "Soft Technology"
- "Professional"
- "Motivational Background"

### 结尾音乐:
- "Success"
- "Achievement"
- "Uplifting Outro"
- "Positive Ending"
- "Inspiring Conclusion"

## 音频文件要求

- **格式**: MP3 (推荐) 或 WAV
- **比特率**: 128kbps 以上
- **采样率**: 44.1kHz 或 48kHz
- **声道**: 立体声 (Stereo)
- **音量**: 建议归一化到 -6dB 到 -3dB

## 快速开始步骤

1. **创建音频文件夹**:
   ```bash
   mkdir -p public/audio
   ```

2. **下载或准备音乐文件**

3. **将文件放入文件夹**:
   - 至少需要 `chapters.mp3` 作为主要背景音乐
   - 其他文件为可选，增强体验

4. **调整音量** (可选):
   在 `src/remotion/design/audioConfig.ts` 中调整各音轨音量：
   ```typescript
   volume: 0.25  // 0.0 (静音) 到 1.0 (最大)
   ```

5. **测试播放**:
   运行开发服务器，播放视频预览音效

## 音量建议

- **开场音乐**: 0.35 - 0.45 (稍强，吸引注意)
- **章节音乐**: 0.20 - 0.30 (低调，不干扰内容)
- **结尾音乐**: 0.30 - 0.40 (中等，营造氛围)

## 注意事项

1. **版权问题**: 确保您有权使用所选音乐
2. **音量平衡**: 背景音乐不应盖过旁白内容
3. **渐入渐出**: 系统已自动处理淡入淡出效果
4. **循环播放**: 章节音乐会自动循环，确保音乐首尾衔接流畅

## 测试音频

如果您想先测试系统，可以使用静音文件或任何MP3文件：

```bash
# 创建测试用的静音文件 (需要 ffmpeg)
ffmpeg -f lavfi -i anullsrc=r=44100:cl=stereo -t 180 -q:a 9 public/audio/chapters.mp3
```

## 禁用音频

如果暂时不需要音频，可以在 `VideoComposition.tsx` 中注释掉音频相关代码。

---

**提示**: 视频的整体质量很大程度上取决于背景音乐的选择。花时间找到合适的配乐会让视频效果提升一个档次！
