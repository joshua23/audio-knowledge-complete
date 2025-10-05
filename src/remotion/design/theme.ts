export const colors = {
  primary: {
    neonGreen: '#00ff41',      // 荧光绿 - main accent
    electricGreen: '#39ff14',  // 电光绿 - highlights
    darkGreen: '#00cc33',      // 深荧光绿 - secondary
  },
  secondary: {
    lightGreen: '#b8f3cd',     // 淡绿色 - soft accents
    mintGreen: '#98e4b8',      // 薄荷绿 - subtle highlights
    paleGreen: '#d4f4dd',      // 浅绿色 - backgrounds
  },
  neutral: {
    black: '#000000',          // 纯黑 - primary background
    darkGray: '#0a0a0a',       // 深灰黑 - secondary bg
    mediumGray: '#1a1a1a',     // 中灰 - cards/panels
    lightGray: '#2a2a2a',      // 浅灰 - borders
    white: '#ffffff',          // 纯白 - text
    offWhite: '#f5f5f5',       // 米白 - secondary text
  },
  accent: {
    cyan: '#00ffff',           // 青色 - data viz
    magenta: '#ff00ff',        // 品红 - warnings
    yellow: '#ffff00',         // 黄色 - highlights
  },
  gradient: {
    neonGlow: 'linear-gradient(135deg, #00ff41 0%, #00ffff 100%)',
    darkNeon: 'linear-gradient(135deg, #000000 0%, #00ff41 100%)',
    greenGlow: 'linear-gradient(135deg, #39ff14 0%, #00cc33 100%)',
    blackFade: 'linear-gradient(180deg, #000000 0%, #0a0a0a 100%)',
  },
};

export const typography = {
  title: {
    fontSize: 120,
    fontWeight: 900,
    lineHeight: 1.1,
    fontFamily: '"Inter", "SF Pro Display", -apple-system, system-ui, sans-serif',
    letterSpacing: '-0.03em',
  },
  heading1: {
    fontSize: 80,
    fontWeight: 900,
    lineHeight: 1.2,
    fontFamily: '"Inter", "SF Pro Display", -apple-system, system-ui, sans-serif',
    letterSpacing: '-0.025em',
  },
  heading2: {
    fontSize: 60,
    fontWeight: 800,
    lineHeight: 1.2,
    fontFamily: '"Inter", "SF Pro Display", -apple-system, system-ui, sans-serif',
    letterSpacing: '-0.02em',
  },
  heading3: {
    fontSize: 48,
    fontWeight: 800,
    lineHeight: 1.3,
    fontFamily: '"Inter", "SF Pro Display", -apple-system, system-ui, sans-serif',
    letterSpacing: '-0.015em',
  },
  body: {
    fontSize: 36,
    fontWeight: 500,
    lineHeight: 1.5,
    fontFamily: '"Inter", -apple-system, system-ui, sans-serif',
    letterSpacing: '-0.01em',
  },
  caption: {
    fontSize: 28,
    fontWeight: 400,
    lineHeight: 1.4,
    fontFamily: '"Inter", -apple-system, system-ui, sans-serif',
    letterSpacing: '0em',
  },
  subtitle: {
    fontSize: 42,
    fontWeight: 700,
    lineHeight: 1.4,
    fontFamily: '"Inter", -apple-system, system-ui, sans-serif',
    letterSpacing: '-0.01em',
  },
};

export const spacing = {
  xs: 8,
  sm: 16,
  md: 32,
  lg: 48,
  xl: 64,
  xxl: 96,
};
