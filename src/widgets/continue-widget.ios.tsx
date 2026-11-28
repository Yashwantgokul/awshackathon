import { HStack, ProgressView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, tint } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

import type { ContinueProps } from './types';

/** Medium widget: the next lesson and how far through the course the student is. */
const ContinueWidget = (props: ContinueProps) => {
  'widget';
  const ratio = props.total > 0 ? props.done / props.total : 0;
  return (
    <VStack
      alignment="leading"
      spacing={6}
      modifiers={[
        containerBackground(
          { type: 'linearGradient', colors: ['#7F7BDE', '#5B56C4'], startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } },
          'widget',
        ),
      ]}>
      <HStack>
        <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle('#FFE3C8')]}>CONTINUE LEARNING</Text>
        <Spacer />
        <Text modifiers={[font({ size: 12, weight: 'bold' }), foregroundStyle('#FFFFFF')]}>{`🔥 ${props.streak}`}</Text>
      </HStack>
      <Text modifiers={[font({ size: 19, weight: 'heavy', design: 'rounded' }), foregroundStyle('#FFFFFF')]}>{props.lesson}</Text>
      <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle('#E4E2FA')]}>{props.course}</Text>
      <Spacer />
      <ProgressView value={ratio} modifiers={[tint('#F29A5C')]} />
      <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle('#E4E2FA')]}>{`${props.done} of ${props.total} lessons`}</Text>
    </VStack>
  );
};

export default createWidget('ContinueWidget', ContinueWidget, { lesson: 'Pick a lesson', course: 'Uptime', done: 0, total: 0, streak: 0 });
