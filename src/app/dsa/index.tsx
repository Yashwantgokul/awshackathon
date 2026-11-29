import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Button, CircleButton } from '@/components/common/button';
import { goBack } from '@/components/common/header';
import { Icon, type IconName } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Toast, useToast } from '@/components/common/toast';
import { Txt } from '@/components/common/txt';
import { useDailyProblem } from '@/components/dsa/quest-card';
import { Crowns, EnergyPill, GemPill, StreakPill, useEnergy } from '@/components/dsa/wallet';
import { useDsaT } from '@/i18n/dsa-strings';
import { dsaPathService } from '@/services';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { PathNode, Unit } from '@/types/dsa';
import { openNode } from '@/utils/dsa-nav';
import { FREEZE_GEMS, MAX_FREEZES, XP } from '@/utils/dsa-rules';

const NODE_SIZE = 66;
const ROW_HEIGHT = 118;
/** How far each node sits from the centre, as a share of the free width. */
const WAVE = [0, 0.62, 1, 0.62, 0, -0.62, -1, -0.62];

const nodeIcon: Record<PathNode['kind'], IconName> = { lesson: 'book', problem: 'code', checkpoint: 'trophy', legendary: 'star' };

function nodeLook(node: PathNode) {
  if (node.status === 'locked') return { bg: colors.surfaceAlt, fg: colors.subtle, ring: colors.hairline };
  if (node.kind === 'legendary') return { bg: colors.charcoal, fg: colors.yellow, ring: colors.yellow };
  if (node.status === 'done') return node.fading ? { bg: colors.yellowSoft, fg: '#8A6A12', ring: colors.yellow } : { bg: colors.greenSoft, fg: colors.green, ring: '#7CC29C' };
  if (node.kind === 'checkpoint') return { bg: colors.lilac, fg: colors.indigoInk, ring: colors.violetDeep };
  return { bg: colors.orange, fg: colors.ink, ring: colors.orangeDeep };
}

function PathStep({ node, offset, onLocked }: { node: PathNode; offset: number; onLocked: () => void }) {
  const t = useDsaT();
  const look = nodeLook(node);
  const locked = node.status === 'locked';
  const current = node.status === 'current';
  const kindLabel = node.kind === 'lesson' ? t('lesson') : node.kind === 'problem' ? t('problem') : node.kind === 'checkpoint' ? t('checkpoint') : t('legendary');
  const state = locked ? t('locked') : node.status === 'done' ? (node.fading ? t('needsPractice') : t('solved')) : t('start');
  return (
    <View style={[styles.step, { transform: [{ translateX: offset }] }]}>
      {current && (
        <View style={styles.startTag} pointerEvents="none">
          <Txt variant="kicker" color={colors.white} style={{ fontSize: 10.5 }}>START</Txt>
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${kindLabel}: ${node.title}. ${state}`}
        accessibilityState={{ disabled: locked }}
        onPress={() => (locked ? onLocked() : openNode(node))}
        style={({ pressed }) => [
          styles.node,
          { backgroundColor: look.bg, borderColor: look.ring, transform: [{ scale: pressed ? 0.95 : 1 }] },
          current && styles.nodeCurrent,
        ]}>
        <Icon name={locked ? 'lock' : node.status === 'done' && node.kind !== 'legendary' ? 'check' : nodeIcon[node.kind]} size={26} color={look.fg} strokeWidth={2.2} />
      </Pressable>
      {node.status === 'done' ? <Crowns count={node.crowns} /> : <View style={styles.crownSpace} />}
      <Txt variant="small" numberOfLines={1} align="center" color={locked ? colors.subtle : colors.ink} style={styles.stepTitle}>{node.title}</Txt>
    </View>
  );
}

function Trail({ from, to, width }: { from: number; to: number; width: number }) {
  const mid = width / 2;
  const a = mid + from;
  const b = mid + to;
  return (
    <Svg width={width} height={ROW_HEIGHT} style={styles.trail} pointerEvents="none">
      <Path d={`M${a} 34C${a} 78 ${b} 72 ${b} ${ROW_HEIGHT + 34}`} stroke={colors.hairline} strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

function UnitSection({ unit, width, onLocked }: { unit: Unit; width: number; onLocked: () => void }) {
  const t = useDsaT();
  const checkpoint = unit.nodes.find((node) => node.kind === 'checkpoint');
  const core = unit.nodes.filter((node) => node.kind !== 'legendary').length;
  const swing = Math.max(0, (width - 120) / 2);
  const offsetFor = (index: number) => WAVE[(index + unit.number * 2) % WAVE.length] * swing;

  if (!unit.hasContent) {
    return (
      <View style={styles.lockedUnit} accessible accessibilityLabel={`${t('unit')} ${unit.number}: ${unit.title}. ${t('comingSoon')}`}>
        <View style={styles.lockedNumber}>
          <Txt variant="label" color={colors.muted}>{unit.number}</Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt variant="title" color={colors.muted} numberOfLines={1}>{unit.title}</Txt>
          <Txt variant="small" color={colors.subtle} numberOfLines={1}>{unit.ideas}</Txt>
        </View>
        <Icon name="lock" size={16} color={colors.subtle} />
      </View>
    );
  }

  return (
    <View style={styles.unit}>
      <View style={[styles.unitCard, unit.complete && { backgroundColor: colors.green }]}>
        <View style={styles.unitHead}>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="kicker" color="rgba(255,255,255,0.7)">{`${t('unit').toUpperCase()} ${unit.number}`}</Txt>
            <Txt variant="h2" color={colors.white}>{unit.title}</Txt>
            <Txt variant="small" color="rgba(255,255,255,0.8)">{unit.ideas}</Txt>
          </View>
          <View style={styles.unitCrowns}>
            <Icon name="star" size={15} color={colors.yellow} />
            <Txt variant="label" color={colors.white}>{`${unit.crowns}/${unit.maxCrowns}`}</Txt>
          </View>
        </View>
        <ProgressBar ratio={core ? unit.doneCount / core : 0} color={colors.yellow} track="rgba(255,255,255,0.2)" height={6} />
        {!unit.complete && checkpoint && (
          <Pressable accessibilityRole="button" accessibilityLabel={`${t('takeCheckpoint')}: ${t('unit')} ${unit.number}`} onPress={() => openNode(checkpoint)} style={styles.skip}>
            <Icon name="trophy" size={15} color={colors.white} />
            <Txt variant="label" color={colors.white} style={{ flex: 1 }}>{t('takeCheckpoint')}</Txt>
            <Icon name="chevronRight" size={15} color={colors.white} />
          </Pressable>
        )}
      </View>
      <View>
        {unit.nodes.map((node, index) => (
          <View key={node.id} style={styles.row}>
            {index < unit.nodes.length - 1 && <Trail from={offsetFor(index)} to={offsetFor(index + 1)} width={width} />}
            <PathStep node={node} offset={offsetFor(index)} onLocked={onLocked} />
          </View>
        ))}
      </View>
    </View>
  );
}

export default function DsaPathScreen() {
  const t = useDsaT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { state } = useAppStore();
  const progress = useDsaProgress();
  const { problem: daily, done: dailyDone } = useDailyProblem();
  const { energy, wait } = useEnergy();
  const toast = useToast();
  const [units, setUnits] = useState<Unit[] | null>(null);
  const [walletOpen, setWalletOpen] = useState(false);
  const pathWidth = Math.min(width, 560) - space.gutter * 2;

  useEffect(() => {
    let active = true;
    void dsaPathService.getPath('me').then((next) => {
      if (active) setUnits(next);
    });
    return () => {
      active = false;
    };
  }, [progress]);

  return (
    <View style={styles.root}>
      <Screen edgeToEdge statusBar="dark" contentStyle={{ paddingBottom: insets.bottom + space.xxl }}>
        <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
          <View style={styles.headerRow}>
            <CircleButton icon="chevronLeft" label="Back" onPress={() => goBack('/labs')} color={colors.ink} size={44} />
            <View style={{ flex: 1 }}>
              <Txt variant="h1">{t('questTitle')}</Txt>
            </View>
            <CircleButton icon="info" label={t('freezes')} onPress={() => setWalletOpen(true)} color={colors.ink} size={44} />
          </View>
          <Txt variant="body" color="#4A2A16">{t('questTagline')}</Txt>
          <View style={styles.pills}>
            <StreakPill streak={state.streak} />
            <EnergyPill />
            <GemPill />
          </View>
          {energy < 5 && wait && <Txt variant="small" color="#4A2A16">{`${t('energy')}: ${t('refillIn', { time: wait })}`}</Txt>}
        </View>

        <View style={styles.body}>
          {daily && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('dailyProblem')}: ${daily.title}`}
              onPress={() => router.push({ pathname: '/dsa/problem/[id]', params: { id: daily.id } })}
              style={({ pressed }) => [styles.daily, pressed && { opacity: 0.88 }]}>
              <View style={styles.dailyIcon}>
                <Icon name={dailyDone ? 'check' : 'calendar'} size={21} color={colors.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="kicker" color="#8A6A12">{(dailyDone ? t('dailySolved') : t('dailyProblem')).toUpperCase()}</Txt>
                <Txt variant="title" numberOfLines={1}>{daily.title}</Txt>
              </View>
              {!dailyDone && <Txt variant="label">{`+${XP.daily} XP`}</Txt>}
              <Icon name="chevronRight" size={17} color={colors.ink} />
            </Pressable>
          )}
          {units?.map((unit) => <UnitSection key={unit.id} unit={unit} width={pathWidth} onLocked={() => toast.show(t('lockedNode'))} />)}
        </View>
      </Screen>
      <Toast message={toast.message} />

      <Modal visible={walletOpen} transparent animationType="fade" onRequestClose={() => setWalletOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Txt variant="h2">{t('freezes')}</Txt>
            <Txt variant="body" color={colors.muted}>{t('freezeBody')}</Txt>
            <View style={styles.pills}>
              <View style={styles.freezeCount}>
                <Icon name="shield" size={16} color={colors.violetDeep} />
                <Txt variant="label">{`${progress.wallet.streakFreezes} / ${MAX_FREEZES}`}</Txt>
              </View>
              <GemPill />
            </View>
            <Button
              label={`${t('buyFreeze')} · ${FREEZE_GEMS}`}
              icon="sparkle"
              disabled={progress.wallet.gems < FREEZE_GEMS || progress.wallet.streakFreezes >= MAX_FREEZES}
              onPress={() => void dsaPathService.buyStreakFreeze()}
            />
            <Button label={t('close')} variant="secondary" onPress={() => setWalletOpen(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: { gap: space.sm, paddingHorizontal: space.gutter, paddingBottom: space.xl, backgroundColor: colors.orange, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  body: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: space.lg, paddingHorizontal: space.gutter, paddingTop: space.lg },
  daily: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: radii.lg, backgroundColor: colors.yellowSoft },
  dailyIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellow },
  unit: { gap: space.lg },
  unitCard: { gap: 10, padding: 16, borderRadius: radii.lg, backgroundColor: colors.violetDeep },
  unitHead: { flexDirection: 'row', gap: 8 },
  unitCrowns: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', height: 28, paddingHorizontal: 9, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.2)' },
  skip: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 40, paddingHorizontal: 11, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.2)' },
  row: { height: ROW_HEIGHT, alignItems: 'center' },
  trail: { position: 'absolute', left: 0, top: 0 },
  step: { width: 120, alignItems: 'center', gap: 4 },
  node: { width: NODE_SIZE, height: NODE_SIZE, borderRadius: NODE_SIZE / 2, borderWidth: 3, borderBottomWidth: 6, alignItems: 'center', justifyContent: 'center' },
  nodeCurrent: { shadowColor: colors.orangeDeep, shadowOpacity: 0.45, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 6 },
  startTag: { position: 'absolute', top: -16, zIndex: 2, paddingHorizontal: 10, height: 22, borderRadius: 11, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  crownSpace: { height: 10 },
  stepTitle: { width: 120 },
  lockedUnit: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radii.md, backgroundColor: colors.surface },
  lockedNumber: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceAlt },
  backdrop: { flex: 1, justifyContent: 'center', padding: space.xl, backgroundColor: 'rgba(13,13,15,0.6)' },
  dialog: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.white },
  freezeCount: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 32, paddingHorizontal: 10, borderRadius: 16, backgroundColor: colors.lilacSoft },
});
