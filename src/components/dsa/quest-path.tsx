import { type ImageSource } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { TabPage } from '@/components/common/tab-page';
import { Toast, useToast } from '@/components/common/toast';
import { Txt } from '@/components/common/txt';
import { useDsaT } from '@/i18n/dsa-strings';
import { dsaPathService } from '@/services';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { PathNode, Unit } from '@/types/dsa';
import { FREEZE_GEMS, MAX_FREEZES, XP } from '@/utils/dsa-rules';

import { World } from './quest-map';
import { EnergyPill, GemPill, StreakPill, useEnergy } from './wallet';

type Daily = { title: string; done: boolean; label: string; onPress: () => void };

type Props = {
  title: string;
  tagline: string;
  color: string;
  image?: ImageSource;
  /** A drawn illustration, when the quest has no sticker picture. */
  art?: ReactNode;
  units: Unit[] | null;
  daily: Daily | null;
  onOpen: (node: PathNode) => void;
};

/** A quest's home: the shared wallet, today's challenge and the map. DSA Quest and SQL Quest both use it. */
export function QuestPath({ title, tagline, color, image, art, units, daily, onOpen }: Props) {
  const t = useDsaT();
  const { width } = useWindowDimensions();
  const { state } = useAppStore();
  const progress = useDsaProgress();
  const { energy, wait } = useEnergy();
  const toast = useToast();
  const [walletOpen, setWalletOpen] = useState(false);
  const pathWidth = Math.min(width, 560) - 28 - space.md * 2;

  return (
    <>
      <TabPage
        back="/labs"
        color={color}
        title={title}
        subtitle={tagline}
        image={image}
        art={art}
        headerExtra={
          <View style={{ gap: 6 }}>
            <View style={styles.pills}>
              <StreakPill streak={state.streak} />
              <EnergyPill />
              <GemPill />
              <Pressable accessibilityRole="button" accessibilityLabel={t('freezes')} onPress={() => setWalletOpen(true)} style={styles.info}>
                <Icon name="shield" size={15} color={colors.ink} />
                <Txt variant="label" style={{ fontSize: 12.5 }}>{t('freezes')}</Txt>
              </Pressable>
            </View>
            {energy < 5 && wait && <Txt variant="small" color="#4A2A16">{`${t('energy')}: ${t('refillIn', { time: wait })}`}</Txt>}
          </View>
        }>
        <View style={{ gap: 18, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
          {daily && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${daily.label}: ${daily.title}`}
              onPress={daily.onPress}
              style={({ pressed }) => [styles.daily, pressed && { opacity: 0.88 }]}>
              <View style={styles.dailyIcon}>
                <Icon name={daily.done ? 'check' : 'calendar'} size={21} color={colors.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="kicker" color="#8A6A12">{(daily.done ? t('dailySolved') : daily.label).toUpperCase()}</Txt>
                <Txt variant="title" numberOfLines={1}>{daily.title}</Txt>
              </View>
              {!daily.done && <Txt variant="label">{`+${XP.daily} XP`}</Txt>}
              <Icon name="chevronRight" size={17} color={colors.ink} />
            </Pressable>
          )}
          {units?.map((unit, i) => <World key={unit.id} unit={unit} index={i} width={pathWidth} onLocked={() => toast.show(t('lockedNode'))} onOpen={onOpen} />)}
        </View>
      </TabPage>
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
    </>
  );
}

const styles = StyleSheet.create({
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  info: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 32, paddingHorizontal: 11, borderRadius: 16, backgroundColor: colors.white },
  daily: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: radii.lg, backgroundColor: colors.yellowSoft },
  dailyIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellow },
  backdrop: { flex: 1, justifyContent: 'center', padding: space.xl, backgroundColor: 'rgba(13,13,15,0.6)' },
  dialog: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.white },
  freezeCount: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 32, paddingHorizontal: 10, borderRadius: 16, backgroundColor: colors.lilacSoft },
});
