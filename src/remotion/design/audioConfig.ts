export const audioConfig = {
  backgroundMusic: {
    opening: {
      url: '/audio/opening.mp3',
      volume: 0.4,
      description: '开场音乐 - 震撼、激励、科技感',
    },
    chapters: {
      url: '/audio/chapters.mp3',
      volume: 0.25,
      description: '章节背景音乐 - 平稳、专业、流畅',
    },
    conclusion: {
      url: '/audio/conclusion.mp3',
      volume: 0.35,
      description: '结尾音乐 - 总结、鼓舞、有力',
    },
  },
  soundEffects: {
    transition: '/audio/transition.mp3',
    emphasis: '/audio/emphasis.mp3',
    reveal: '/audio/reveal.mp3',
  },
};

export const musicRecommendations = {
  opening: [
    '推荐风格: Epic Cinematic, 科技感电子音乐',
    '推荐曲目示例: "Arrival" by Hans Zimmer风格',
    '情绪: 宏大、激励、引人入胜',
    '时长建议: 60-90秒循环',
  ],
  chapters: [
    '推荐风格: Ambient Background, Corporate',
    '推荐曲目示例: "Inspiring Corporate" 类型',
    '情绪: 专业、流畅、不抢戏',
    '时长建议: 180-240秒循环',
  ],
  conclusion: [
    '推荐风格: Uplifting, Motivational',
    '推荐曲目示例: "Success" 或 "Achievement" 主题',
    '情绪: 总结、鼓舞、有收获感',
    '时长建议: 90-120秒',
  ],
  sources: [
    'Epidemic Sound (https://www.epidemicsound.com/)',
    'Artlist (https://artlist.io/)',
    'AudioJungle (https://audiojungle.net/)',
    'YouTube Audio Library (免费)',
    'Pixabay Music (https://pixabay.com/music/) (免费)',
    'Free Music Archive (https://freemusicarchive.org/) (免费)',
  ],
};
