import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle } from '@expo/ui/swift-ui/modifiers';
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
    <VStack
      alignment="leading"
      spacing={6}
      modifiers={[
        containerBackground(
          { type: 'linearGradient', colors: ['#222226', '#2E2B4F'], startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } },
          'widget',
        ),
      ]}>
      <HStack>
        <Text modifiers={[font({ size: 13, weight: 'heavy', design: 'rounded' }), foregroundStyle('#FFFFFF')]}>Learning heatmap</Text>
        <Spacer />
        <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle('#F29A5C')]}>{`🔥 ${props.streak}`}</Text>
      </HStack>
      <HStack spacing={3}>
        {weeks.map((days, w) => (
          <VStack key={`w${w}`} spacing={3}>
            {days.map((level, d) => (
              <Text key={`d${w}-${d}`} modifiers={[font({ size: 11 }), foregroundStyle(shades[level] ?? shades[0])]}>■</Text>
            ))}
          </VStack>
        ))}
      </HStack>
      <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle('#C9C6F2')]}>{`${props.active} active days · ${props.hours}`}</Text>
    </VStack>
  );
};

export default createWidget('HeatmapWidget', HeatmapWidget, { grid: '', active: 0, hours: '0m', streak: 0 });
