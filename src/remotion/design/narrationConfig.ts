export interface NarrationSegment {
  id: string;
  text: string;
  audioFile: string;
  startTime: number;
  duration: number;
  volume?: number;
}

export const narrationConfig = {
  opening: [
    {
      id: 'opening-1',
      text: '从对人的决策帮助的最终效果角度来看',
      audioFile: '/audio/narration/opening-1.mp3',
      startTime: 3,
      duration: 2,
      volume: 0.8,
    },
  ],
  chapter1: [
    {
      id: 'ch1-1',
      text: '决策的四个阶段：从感知到行动',
      audioFile: '/audio/narration/ch1-1.mp3',
      startTime: 0,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch1-2',
      text: '情境感知：了解当前状态和环境信息',
      audioFile: '/audio/narration/ch1-2.mp3',
      startTime: 2,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch1-3',
      text: '因果理解：分析问题的根本原因',
      audioFile: '/audio/narration/ch1-3.mp3',
      startTime: 4,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch1-4',
      text: '未来推演：预测不同行动的后果',
      audioFile: '/audio/narration/ch1-4.mp3',
      startTime: 6,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch1-5',
      text: '行动选择：做出最优决策并执行',
      audioFile: '/audio/narration/ch1-5.mp3',
      startTime: 8,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch1-6',
      text: '真正有效的可视化必须支持预测和行动，而不仅仅是描述',
      audioFile: '/audio/narration/ch1-6.mp3',
      startTime: 10,
      duration: 3,
      volume: 0.8,
    },
  ],
  chapter2: [
    {
      id: 'ch2-1',
      text: '可视化的决策效能金字塔：从低效到高效的四个层级',
      audioFile: '/audio/narration/ch2-1.mp3',
      startTime: 0,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-2',
      text: 'Level 1 描述性：用户需要自己完成全部认知链条',
      audioFile: '/audio/narration/ch2-2.mp3',
      startTime: 2,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-3',
      text: '柱状图和饼图只展示数据，决策者需要自己分析原因',
      audioFile: '/audio/narration/ch2-3.mp3',
      startTime: 4,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-4',
      text: 'Level 2 诊断性：自动标注需要注意的地方',
      audioFile: '/audio/narration/ch2-4.mp3',
      startTime: 6,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-5',
      text: '热力图高亮问题区域，但仍需用户设计解决方案',
      audioFile: '/audio/narration/ch2-5.mp3',
      startTime: 8,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-6',
      text: 'Level 3 预测性：展现不同行动的后果',
      audioFile: '/audio/narration/ch2-6.mp3',
      startTime: 10,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-7',
      text: '交互式模拟让用户探索"如果-那么"的关系',
      audioFile: '/audio/narration/ch2-7.mp3',
      startTime: 12,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-8',
      text: 'Level 4 规范性：直接推荐最优行动方案',
      audioFile: '/audio/narration/ch2-8.mp3',
      startTime: 14,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-9',
      text: 'AI驱动的推荐系统，决策者只需确认或微调',
      audioFile: '/audio/narration/ch2-9.mp3',
      startTime: 16,
      duration: 2,
      volume: 0.8,
    },
    {
      id: 'ch2-10',
      text: '层级越高，认知负荷越低，决策速度越快',
      audioFile: '/audio/narration/ch2-10.mp3',
      startTime: 18,
      duration: 3,
      volume: 0.8,
    },
  ],
};

export const narrationGuide = {
  voiceStyle: {
    tone: '专业、清晰、有节奏感',
    pace: '适中，每分钟140-160字',
    emotion: '理性中带有激情，引导性强',
  },
  technicalRequirements: {
    format: 'MP3 或 WAV',
    sampleRate: '44.1kHz 或 48kHz',
    bitRate: '192kbps 以上',
    channels: '单声道（Mono）或立体声',
    volume: '归一化到 -3dB',
  },
  recordingTips: [
    '使用专业麦克风或录音棚',
    '保持环境安静，避免背景噪音',
    '语速稳定，吐字清晰',
    '每句话之间留适当停顿',
    '保持情感一致性',
  ],
  aiVoiceOptions: [
    {
      name: 'Microsoft Azure TTS',
      url: 'https://azure.microsoft.com/zh-cn/products/cognitive-services/text-to-speech',
      voices: ['晓晓（Xiaoxiao）', '云扬（Yunyang）'],
      quality: '高',
      cost: '按使用量付费',
    },
    {
      name: 'Google Cloud TTS',
      url: 'https://cloud.google.com/text-to-speech',
      voices: ['cmn-CN-Wavenet-*'],
      quality: '高',
      cost: '按使用量付费',
    },
    {
      name: 'Amazon Polly',
      url: 'https://aws.amazon.com/polly/',
      voices: ['Zhiyu（女声）'],
      quality: '中高',
      cost: '按使用量付费',
    },
    {
      name: 'ElevenLabs',
      url: 'https://elevenlabs.io/',
      voices: '自定义克隆声音',
      quality: '极高',
      cost: '订阅制',
    },
    {
      name: '讯飞开放平台',
      url: 'https://www.xfyun.cn/',
      voices: '多种中文声音',
      quality: '高',
      cost: '按使用量付费',
    },
  ],
};
