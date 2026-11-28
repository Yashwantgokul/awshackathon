import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, padding } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

import type { ContinueProps } from './types';

/** Medium widget: the next lesson and how far through the course the student is. */
const ContinueWidget = (props: ContinueProps) => {
  'widget';
  const percent = props.total > 0 ? Math.round((props.done / props.total) * 100) : 0;
  return (
    <Column modifiers={[fillMaxSize(), background('#6C67CF'), padding(16, 14, 16, 14)]}>
      <Text color="#FFE3C8" style={{ fontSize: 11, fontWeight: '700' }}>
        {`CONTINUE LEARNING · 🔥 ${props.streak}`}
      </Text>
      <Text color="#FFFFFF" style={{ fontSize: 19, fontWeight: '800' }}>
        {props.lesson}
      </Text>
      <Text color="#E4E2FA" style={{ fontSize: 12, fontWeight: '600' }}>
        {props.course}
      </Text>
      <Text color="#F7C94E" style={{ fontSize: 12, fontWeight: '700' }}>
        {`${props.done} of ${props.total} lessons · ${percent}%`}
      </Text>
    </Column>
  );
};

export default createWidget('ContinueWidget', ContinueWidget, { lesson: 'Pick a lesson', course: 'Uptime', done: 0, total: 0, streak: 0 });
