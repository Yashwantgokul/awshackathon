import { Column, Row, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, padding } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

import type { ProfileProps } from './types';

/** Small widget: the student's name, level, rank and a few numbers. */
const ProfileWidget = (props: ProfileProps) => {
  'widget';
  return (
    <Column modifiers={[fillMaxSize(), background('#E07B3F'), padding(14, 12, 14, 12)]}>
      <Text color="#FFFFFF" style={{ fontSize: 30, fontWeight: '800' }}>
        {props.initial}
      </Text>
      <Text color="#FFFFFF" style={{ fontSize: 15, fontWeight: '800' }}>
        {props.name}
      </Text>
      <Text color="#FFE3C8" style={{ fontSize: 11, fontWeight: '700' }}>
        {`${props.rank} · ${props.level}`}
      </Text>
      <Row>
        <Text color="#FFFFFF" style={{ fontSize: 12, fontWeight: '700' }}>
          {`⚡ ${props.xp}   🔥 ${props.streak}`}
        </Text>
      </Row>
    </Column>
  );
};

export default createWidget('ProfileWidget', ProfileWidget, { name: 'Student', initial: 'S', level: 'Beginner', rank: 'Bronze', xp: 0, streak: 0, badges: 0, coins: 0 });
