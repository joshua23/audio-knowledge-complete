# 视频渲染指南

## 快速导出视频

### 方法1：使用命令行（推荐）

```bash
npm run render
```

这将生成视频文件到 `out/video.mp4`

### 方法2：自定义渲染选项

```bash
# 高质量渲染（推荐用于最终输出）
npx remotion render src/remotion/Root.tsx DecisionEffectivenessTheory out/video.mp4 \
  --codec=h264 \
  --audio-codec=aac \
  --video-bitrate=8M \
  --audio-bitrate=192k

# 快速预览渲染（较低质量，速度快）
npx remotion render src/remotion/Root.tsx DecisionEffectivenessTheory out/preview.mp4 \
  --codec=h264 \
  --video-bitrate=2M

# 渲染特定时间段（例如前30秒）
npx remotion render src/remotion/Root.tsx DecisionEffectivenessTheory out/clip.mp4 \
  --frames=0-1800
```

### 方法3：使用Remotion Studio（可视化界面）

```bash
npx remotion studio src/remotion/Root.tsx
```

然后在浏览器中：
1. 打开 http://localhost:3000
2. 选择 "DecisionEffectivenessTheory" composition
3. 点击右上角的 "Render" 按钮
4. 选择输出路径和质量设置
5. 点击 "Render" 开始导出

## 视频信息

- **时长**: 6分03秒 (363秒)
- **分辨率**: 1920x1080 (Full HD)
- **帧率**: 60 FPS
- **音频**: 包含旁白和背景音乐
- **预计渲染时间**: 5-15分钟（取决于电脑性能）

## 音频说明

视频包含：
- ✅ 41个旁白音频文件（已生成）
- ✅ 3个背景音乐文件（opening.mp3, chapters.mp3, conclusion.mp3）

## 渲染参数说明

- `--codec`: 视频编码器（h264为通用格式）
- `--audio-codec`: 音频编码器（aac为通用格式）
- `--video-bitrate`: 视频比特率（8M=高质量，2M=预览质量）
- `--audio-bitrate`: 音频比特率（192k为高质量）
- `--frames`: 渲染特定帧范围（60fps，所以30秒=1800帧）

## 常见问题

### 渲染很慢？
- 降低视频比特率到 2M-4M
- 使用较低的帧率（30fps）：添加 `--override-fps=30`

### 音频不同步？
- 确保所有音频文件都在 `public/audio/` 目录下
- 检查浏览器预览是否正常

### 渲染失败？
- 检查是否安装了 ffmpeg：`ffmpeg -version`
- 如果没有，安装：`brew install ffmpeg` (macOS)

## 输出文件位置

默认输出到：`out/video.mp4`

可以自定义输出路径：
```bash
npm run render -- out/my-video.mp4
```
