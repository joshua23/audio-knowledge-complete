# 音频文件说明

将您的背景音乐文件放在此文件夹中。

## 需要的文件：

1. **opening.mp3** - 开场音乐（60-90秒）
   - 风格：Epic Cinematic / 科技感
   - 情绪：宏大、激励、引人入胜

2. **chapters.mp3** - 章节背景音乐（3-4分钟，可循环）
   - 风格：Ambient Background / Corporate
   - 情绪：专业、流畅、不抢戏

3. **conclusion.mp3** - 结尾音乐（90-120秒）
   - 风格：Uplifting / Motivational
   - 情绪：总结、鼓舞、有收获感

## 推荐免费音乐来源：

- YouTube Audio Library: https://www.youtube.com/audiolibrary
- Pixabay Music: https://pixabay.com/music/
- Free Music Archive: https://freemusicarchive.org/

详细信息请查看项目根目录的 AUDIO_GUIDE.md 文件。

## 临时解决方案

如果暂时没有音频文件，可以：
1. 在 `src/remotion/VideoComposition.tsx` 中注释掉 BackgroundMusic 组件
2. 或使用任意MP3文件作为占位符

## 文件格式要求

- 格式：MP3 或 WAV
- 比特率：128kbps 以上
- 采样率：44.1kHz 或 48kHz
- 声道：立体声
