import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

import type { StreakProps } from './types';

/** Small widget: the day streak and XP. Widget code runs in its own runtime, so keep it plain. */
const StreakWidget = (props: StreakProps) => {
  'widget';
  const streak = props.streak;
  return (
    <VStack
      alignment="leading"
      spacing={2}
      modifiers={[
        containerBackground(
          { type: 'linearGradient', colors: ['#222226', '#4A4590'], startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } },
          'widget',
        ),
      ]}>
      <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle('#F29A5C')]}>{streak > 0 ? 'ON FIRE' : 'START TODAY'}</Text>
      <HStack spacing={6}>
        <Text modifiers={[font({ size: 30 })]}>🔥</Text>
        <Text modifiers={[font({ size: 42, weight: 'heavy', design: 'rounded' }), foregroundStyle('#FFFFFF')]}>{`${streak}`}</Text>
      </HStack>
      <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle('#C9C6F2')]}>day streak</Text>
      <Spacer />
      <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle('#F7C94E')]}>{`${props.xp} XP · ${props.level}`}</Text>
    </VStack>
  );
};

export default createWidget('StreakWidget', StreakWidget, { streak: 0, xp: 0, level: 'Beginner', toNext: 0 });
