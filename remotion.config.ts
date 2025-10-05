/**
 * Remotion Configuration
 * 配置Remotion CLI的渲染参数
 */

import { Config } from '@remotion/cli/config';

// 渲染性能配置
Config.setConcurrency(4); // 并发渲染数量
Config.setCodec('h264'); // 视频编码格式
Config.setImageFormat('jpeg'); // 图片格式
Config.setVideoImageFormat('jpeg'); // 视频帧图片格式
Config.setOverwriteOutput(true); // 覆盖已存在的输出文件

// 输出质量配置
Config.setQuality(80); // 视频质量 (0-100)

// 目录配置
Config.setPublicDir('./public'); // 静态资源目录
Config.setEntryPoint('./src/remotion/Root.tsx'); // Remotion入口文件

// 帧率和时长配置
Config.setDefaultCodec('h264');
