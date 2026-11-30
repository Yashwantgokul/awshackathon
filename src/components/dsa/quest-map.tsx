import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { useDsaT } from '@/i18n/dsa-strings';
import { colors, radii, space } from '@/theme/tokens';
import type { PathNode, Unit } from '@/types/dsa';

import { Crowns } from './wallet';

/** The game map shared by DSA Quest and SQL Quest. */
const NODE = 74;
const ROW_HEIGHT = 128;
/** How far each node sits from the centre, as a share of the free width. */
const WAVE = [0, 0.62, 1, 0.62, 0, -0.62, -1, -0.62];

/** Each unit is its own "world", with its own colour, like the zones of a game map. */
const WORLDS = [
  { zone: '#F1EEFF', road: '#DAD5FA', accent: colors.violet, deep: colors.violetDeep },
  { zone: '#FFF1E4', road: '#F8D9BD', accent: colors.orange, deep: colors.orangeDeep },
  { zone: '#E7F6EE', road: '#BFE3CF', accent: '#4DBE86', deep: colors.green },
  { zone: '#FFF7DA', road: '#F6E3A6', accent: colors.yellow, deep: '#B88A12' },
];

function look(node: PathNode) {
  if (node.status === 'locked') return { face: '#ECEBE8', edge: '#CFCDC8', fg: '#A9A7A2' };
  if (node.kind === 'legendary') return { face: colors.charcoal, edge: '#0D0D0F', fg: colors.yellow };
  if (node.status === 'done') return node.fading ? { face: '#F7C94E', edge: '#C9962A', fg: '#5B430A' } : { face: '#5CC98B', edge: '#2F8A5B', fg: colors.white };
  if (node.kind === 'checkpoint') return { face: colors.lavender, edge: colors.violetDeep, fg: colors.white };
  return { face: colors.orange, edge: colors.orangeDeep, fg: colors.white };
}

/** One level on the map: a glossy round button, with its number inside and its crowns underneath. */
function Level({ node, number, offset, onLocked, onOpen }: { node: PathNode; number: number; offset: number; onLocked: () => void; onOpen: (node: PathNode) => void }) {
  const t = useDsaT();
  const c = look(node);
  const locked = node.status === 'locked';
  const current = node.status === 'current';
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!current) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [current, pulse]);

  const kind = node.kind === 'lesson' ? t('lesson') : node.kind === 'problem' ? t('problem') : node.kind === 'checkpoint' ? t('checkpoint') : t('legendary');
  const state = locked ? t('locked') : node.status === 'done' ? (node.fading ? t('needsPractice') : t('solved')) : t('start');
  const special = node.kind === 'checkpoint' || node.kind === 'legendary';
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.22] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] });

  return (
    <View style={[styles.level, { transform: [{ translateX: offset }] }]}>
      {current && <Animated.View pointerEvents="none" style={[styles.ring, { borderColor: colors.orange, transform: [{ scale: ringScale }], opacity: ringOpacity }]} />}
      {current && (
        <View style={styles.startTag} pointerEvents="none">
          <Txt variant="kicker" color={colors.white} style={{ fontSize: 10.5 }}>START</Txt>
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${kind} ${number}: ${node.title}. ${state}`}
        accessibilityState={{ disabled: locked }}
        onPress={() => (locked ? onLocked() : onOpen(node))}
        style={({ pressed }) => [styles.edge, { backgroundColor: c.edge, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
        <View style={[styles.face, { backgroundColor: c.face }]}>
          <View style={styles.gloss} />
          {locked ? (
            <Icon name="lock" size={24} color={c.fg} strokeWidth={2.4} />
          ) : special ? (
            <Icon name={node.kind === 'legendary' ? 'star' : 'trophy'} size={28} color={c.fg} strokeWidth={2.2} />
          ) : node.status === 'done' && !node.fading ? (
            <Icon name="check" size={30} color={c.fg} strokeWidth={3.2} />
          ) : (
            <Txt variant="display" color={c.fg} style={{ fontSize: 26, lineHeight: 30 }}>{number}</Txt>
          )}
        </View>
      </Pressable>
      {node.status === 'done' ? <Crowns count={node.crowns} size={11} /> : <View style={{ height: 12 }} />}
      <Txt variant="small" numberOfLines={1} align="center" color={locked ? colors.subtle : colors.ink} style={styles.levelTitle}>{node.title}</Txt>
      {current && (
        <View style={[styles.mascot, { [offset > 0 ? 'left' : 'right']: -64 }]} pointerEvents="none">
          <Byte size={70} pose="wave" mood="excited" />
        </View>
      )}
    </View>
  );
}

/** The road between two levels: a thick, soft track with a dotted line down the middle. */
function Road({ from, to, width, color, done }: { from: number; to: number; width: number; color: string; done: boolean }) {
  const mid = width / 2;
  const a = mid + from;
  const b = mid + to;
  const d = `M${a} 38C${a} 84 ${b} 76 ${b} ${ROW_HEIGHT + 38}`;
  return (
    <Svg width={width} height={ROW_HEIGHT} style={styles.road} pointerEvents="none">
      <Path d={d} stroke={done ? '#BDEBD0' : color} strokeWidth={18} strokeLinecap="round" fill="none" />
      <Path d={d} stroke={colors.white} strokeOpacity={0.9} strokeWidth={3} strokeDasharray="1 9" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** One unit of a quest map, drawn as a coloured world with a winding road of levels. */
export function World({ unit, index, width, onLocked, onOpen }: { unit: Unit; index: number; width: number; onLocked: () => void; onOpen: (node: PathNode) => void }) {
  const t = useDsaT();
  const w = WORLDS[index % WORLDS.length];
  const checkpoint = unit.nodes.find((node) => node.kind === 'checkpoint');
  const core = unit.nodes.filter((node) => node.kind !== 'legendary').length;
  const swing = Math.max(0, (width - 150) / 2);
  const offsetFor = (i: number) => WAVE[(i + unit.number * 2) % WAVE.length] * swing;

  if (!unit.hasContent) {
    return (
      <View style={styles.lockedUnit} accessible accessibilityLabel={`${t('unit')} ${unit.number}: ${unit.title}. ${t('comingSoon')}`}>
        <View style={styles.lockedNumber}>
          <Icon name="lock" size={16} color={colors.muted} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt variant="title" color={colors.muted} numberOfLines={1}>{`${t('unit')} ${unit.number}: ${unit.title}`}</Txt>
          <Txt variant="small" color={colors.subtle} numberOfLines={1}>{unit.ideas}</Txt>
        </View>
      </View>
    );
  }

  // Level numbers count only the playable levels, so checkpoints do not take a number.
  const numbers = unit.nodes.reduce<number[]>((acc, node) => {
    const before = acc.length ? acc[acc.length - 1] : 0;
    acc.push(node.kind === 'checkpoint' || node.kind === 'legendary' ? before : before + 1);
    return acc;
  }, []);
  return (
    <View style={[styles.zone, { backgroundColor: w.zone }]}>
      <Svg width="100%" height={200} style={styles.zoneDeco} pointerEvents="none">
        <Circle cx="12%" cy="40" r="26" fill={w.accent} fillOpacity={0.12} />
        <Circle cx="88%" cy="120" r="40" fill={w.accent} fillOpacity={0.1} />
      </Svg>
      <View style={[styles.banner, { backgroundColor: unit.complete ? colors.green : w.deep }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="kicker" color="rgba(255,255,255,0.75)">{`${t('unit').toUpperCase()} ${unit.number}`}</Txt>
          <Txt variant="h2" color={colors.white}>{unit.title}</Txt>
          <Txt variant="small" color="rgba(255,255,255,0.85)" numberOfLines={2}>{unit.ideas}</Txt>
        </View>
        <View style={styles.crownsPill}>
          <Icon name="star" size={15} color={colors.yellow} />
          <Txt variant="label" color={colors.white}>{`${unit.crowns}/${unit.maxCrowns}`}</Txt>
        </View>
      </View>
      <View style={styles.bannerBar}>
        <ProgressBar ratio={core ? unit.doneCount / core : 0} color={w.accent} track="rgba(30,30,34,0.1)" height={8} />
        <Txt variant="small" color={colors.muted} style={{ fontSize: 11.5 }}>{`${unit.doneCount} of ${core} levels`}</Txt>
      </View>
      {!unit.complete && checkpoint && (
        <Pressable accessibilityRole="button" accessibilityLabel={`${t('takeCheckpoint')}: ${t('unit')} ${unit.number}`} onPress={() => onOpen(checkpoint)} style={[styles.skip, { borderColor: w.accent }]}>
          <Icon name="trophy" size={16} color={w.deep} />
          <Txt variant="label" color={w.deep} style={{ flex: 1 }}>{t('takeCheckpoint')}</Txt>
          <Icon name="chevronRight" size={15} color={w.deep} />
        </Pressable>
      )}
      <View style={{ paddingTop: 16 }}>
        {unit.nodes.map((node, i) => {
          return (
            <View key={node.id} style={styles.row}>
              {i < unit.nodes.length - 1 && <Road from={offsetFor(i)} to={offsetFor(i + 1)} width={width} color={w.road} done={node.status === 'done'} />}
              <Level node={node} number={numbers[i]} offset={offsetFor(i)} onLocked={onLocked} onOpen={onOpen} />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  zone: { borderRadius: 30, padding: space.md, overflow: 'hidden' },
  zoneDeco: { position: 'absolute', top: 0, left: 0 },
  banner: { flexDirection: 'row', gap: 10, padding: 16, borderTopLeftRadius: 22, borderTopRightRadius: 22, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  crownsPill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', height: 28, paddingHorizontal: 10, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.2)' },
  bannerBar: { gap: 4, paddingVertical: 10, paddingHorizontal: 4 },
  skip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', backgroundColor: 'rgba(255,255,255,0.6)' },
  row: { height: ROW_HEIGHT, alignItems: 'center' },
  road: { position: 'absolute', left: 0, top: 0 },
  level: { width: 130, alignItems: 'center', gap: 4 },
  ring: { position: 'absolute', top: -6, width: NODE + 12, height: NODE + 12, borderRadius: (NODE + 12) / 2, borderWidth: 4 },
  startTag: { position: 'absolute', top: -22, zIndex: 3, paddingHorizontal: 10, height: 22, borderRadius: 11, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  edge: { width: NODE, height: NODE + 7, borderRadius: NODE / 2, justifyContent: 'flex-start' },
  face: { width: NODE, height: NODE, borderRadius: NODE / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  gloss: { position: 'absolute', top: 7, left: 14, width: 30, height: 14, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.4)', transform: [{ rotate: '-18deg' }] },
  levelTitle: { width: 128, fontSize: 12 },
  mascot: { position: 'absolute', top: 2 },
  lockedUnit: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  lockedNumber: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceAlt },
});
