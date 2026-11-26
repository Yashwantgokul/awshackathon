import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';

type Props = {
  first: string;
  second: string;
  /** Width of one band in px. */
  size: number;
  /** CSS gradient angle in degrees. */
  angle: number;
};

export function Stripes({ first, second, size, angle }: Props) {
  const id = useId();

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <Pattern
          id={id}
          patternUnits="userSpaceOnUse"
          width={size * 2}
          height={size * 2}
          patternTransform={`rotate(${angle - 90})`}>
          <Rect width={size} height={size * 2} fill={first} />
          <Rect x={size} width={size} height={size * 2} fill={second} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}
