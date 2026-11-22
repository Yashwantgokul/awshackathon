import { StyleSheet } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from '@/theme/tokens';

/** EduCloud mark: a cloud carrying a tiny screen with a terminal prompt. */
type LogoProps = { size?: number; cloud?: string; screen?: string; prompt?: string };

export function Logo({ size = 72, cloud = colors.white, screen = colors.charcoal, prompt = colors.orange }: LogoProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 72 72" accessibilityLabel="EduCloud">
      <Path
        d="M20 56a14 14 0 0 1-1.8-27.9A19 19 0 0 1 54.6 25 15.5 15.5 0 0 1 53 56z"
        fill={cloud}
      />
      <Rect x="22" y="31" width="28" height="18" rx="4.5" fill={screen} />
      <Path
        d="M28 37l4 3-4 3M35 44h7"
        stroke={prompt}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

type SparkleProps = { width: number; height: number; variant?: 'hero' | 'soft' | 'dark' };

/** The four-point stars and arcs that decorate the template's hero cards. */
export function Sparkles({ width, height, variant = 'hero' }: SparkleProps) {
  const soft = variant === 'dark' ? '#3A3A40' : '#9C98E8';
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={StyleSheet.absoluteFill}
      pointerEvents="none">
      <Path d={`M${width * 0.2} 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`} fill={soft} />
      <Path
        d={`M${width * 0.86} 22l3.5 7.5 8 1-6 5.5 1.6 8-7.1-4-7.1 4 1.6-8-6-5.5 8-1z`}
        fill={colors.yellow}
        stroke={colors.ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Path
        d={`M${width * 0.6} ${height - 54}l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z`}
        fill={colors.yellow}
        stroke={colors.ink}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <Path
        d={`M${width * 0.66} 50c20-10 40-12 60-6`}
        fill="none"
        stroke={soft}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}
