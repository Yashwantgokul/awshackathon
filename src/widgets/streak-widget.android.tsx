import { Column, Row, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, padding } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

import type { StreakProps } from './types';

/** Small widget: the day streak and XP. Widget code runs in its own runtime, so keep it plain. */
const StreakWidget = (props: StreakProps) => {
  'widget';
  const streak = props.streak;
  return (
    <Column modifiers={[fillMaxSize(), background('#222226'), padding(14, 12, 14, 12)]}>
      <Text color="#F29A5C" style={{ fontSize: 11, fontWeight: '700' }}>
        {streak > 0 ? 'ON FIRE' : 'START TODAY'}
      </Text>
      <Row>
        <Text style={{ fontSize: 28 }}>🔥</Text>
        <Text color="#FFFFFF" style={{ fontSize: 40, fontWeight: '800' }}>
          {` ${streak}`}
        </Text>
      </Row>
      <Text color="#C9C6F2" style={{ fontSize: 12, fontWeight: '600' }}>
        day streak
      </Text>
      <Text color="#F7C94E" style={{ fontSize: 12, fontWeight: '700' }}>
        {`${props.xp} XP · ${props.level}`}
      </Text>
    </Column>
  );
};

export default createWidget('StreakWidget', StreakWidget, { streak: 0, xp: 0, level: 'Beginner', toNext: 0 });
