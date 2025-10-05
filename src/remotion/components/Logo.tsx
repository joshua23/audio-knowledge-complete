import { Img, staticFile } from 'remotion';
import { colors } from '../design/theme';

interface LogoProps {
  size?: number;
  opacity?: number;
}

export const Logo: React.FC<LogoProps> = ({ size = 150, opacity = 0.95 }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 32,
        right: 32,
        opacity,
        zIndex: 1000,
      }}
    >
      <Img
        src={staticFile('/logo_transparent.png')}
        alt="ElephantDash Logo"
        style={{
          width: size,
          height: 'auto',
          display: 'block',
          imageRendering: 'crisp-edges',
        }}
      />
    </div>
  );
};
