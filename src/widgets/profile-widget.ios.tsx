import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

import type { ProfileProps } from './types';

/** Small widget: the student's name, level, rank and a few numbers. */
const ProfileWidget = (props: ProfileProps) => {
  'widget';
  return (
    <VStack
      alignment="leading"
      spacing={3}
      modifiers={[
        containerBackground(
          { type: 'linearGradient', colors: ['#F29A5C', '#C8693A'], startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } },
          'widget',
        ),
      ]}>
      <Text modifiers={[font({ size: 34, weight: 'heavy', design: 'rounded' }), foregroundStyle('#FFFFFF')]}>{props.initial}</Text>
      <Text modifiers={[font({ size: 15, weight: 'heavy', design: 'rounded' }), foregroundStyle('#FFFFFF')]}>{props.name}</Text>
      <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle('#FFE3C8')]}>{`${props.rank} · ${props.level}`}</Text>
      <Spacer />
      <HStack spacing={8}>
        <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle('#FFFFFF')]}>{`⚡ ${props.xp}`}</Text>
        <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle('#FFFFFF')]}>{`🔥 ${props.streak}`}</Text>
      </HStack>
    </VStack>
  );
};

export default createWidget('ProfileWidget', ProfileWidget, { name: 'Student', initial: 'S', level: 'Beginner', rank: 'Bronze', xp: 0, streak: 0, badges: 0, coins: 0 });
