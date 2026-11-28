import { Column, Row, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, padding } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

import type { HeatmapProps } from './types';

/** Medium widget: a 12 week learning heatmap, like a contribution graph. */
const HeatmapWidget = (props: HeatmapProps) => {
  'widget';
  const shades = ['#34343C', '#FBD9BC', '#F8B98C', '#F29A5C', '#C8693A'];
  const weeks = [];
  for (let w = 0; w < 12; w += 1) {
    const days = [];
    for (let d = 0; d < 7; d += 1) days.push(Number(props.grid.charAt(w * 7 + d) || '0'));
    weeks.push(days);
  }
  return (
    <Column modifiers={[fillMaxSize(), background('#222226'), padding(14, 12, 14, 12)]}>
      <Text color="#FFFFFF" style={{ fontSize: 13, fontWeight: '800' }}>
        {`Learning heatmap · 🔥 ${props.streak}`}
      </Text>
      <Row>
        {weeks.map((days, w) => (
          <Column key={`w${w}`}>
            {days.map((level, d) => (
              <Text key={`d${w}-${d}`} color={shades[level] ?? shades[0]} style={{ fontSize: 9 }}>
                ■
              </Text>
            ))}
          </Column>
        ))}
      </Row>
      <Text color="#C9C6F2" style={{ fontSize: 11, fontWeight: '600' }}>
        {`${props.active} active days · ${props.hours}`}
      </Text>
    </Column>
  );
};

export default createWidget('HeatmapWidget', HeatmapWidget, { grid: '', active: 0, hours: '0m', streak: 0 });
