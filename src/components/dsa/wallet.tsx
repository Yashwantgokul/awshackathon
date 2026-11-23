import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useDsaT } from '@/i18n/dsa-strings';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { colors } from '@/theme/tokens';
import { formatWait } from '@/utils/dsa-nav';
import { MAX_CROWNS, MAX_ENERGY, readEnergy } from '@/utils/dsa-rules';

/** Keeps time-based values such as energy fresh while a screen is open. */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

export function useEnergy() {
  const progress = useDsaProgress();
  const now = useNow();
  // A spend just now is newer than the last clock tick.
  const at = Math.max(now, progress.wallet.energyUpdatedAt);
  const { energy, nextAt } = readEnergy(progress.wallet, at);
  return { energy, wait: nextAt ? formatWait(nextAt - at) : null };
}

function Pill({ icon, tint, label, value, dark }: { icon: IconName; tint: string; label: string; value: string; dark: boolean }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={[styles.pill, { backgroundColor: dark ? colors.graphite : colors.charcoal }]}>
      <Icon name={icon} size={15} color={tint} />
      <Txt variant="label" color={colors.white}>{value}</Txt>
    </View>
  );
}

export function EnergyPill({ dark = false }: { dark?: boolean }) {
  const t = useDsaT();
  const { energy } = useEnergy();
  return <Pill dark={dark} icon="bolt" tint={colors.yellow} label={t('energy')} value={`${energy}/${MAX_ENERGY}`} />;
}

export function GemPill({ dark = false }: { dark?: boolean }) {
  const t = useDsaT();
  const { wallet } = useDsaProgress();
  return <Pill dark={dark} icon="sparkle" tint={colors.lilac} label={t('gems')} value={String(wallet.gems)} />;
}

export function StreakPill({ streak, dark = false }: { streak: number; dark?: boolean }) {
  const t = useDsaT();
  return <Pill dark={dark} icon="flame" tint={colors.orange} label={t('streak')} value={String(streak)} />;
}

export function XpPill({ xp, dark = false }: { xp: number; dark?: boolean }) {
  return <Pill dark={dark} icon="star" tint={colors.yellow} label="XP" value={`${xp} XP`} />;
}

export function Crowns({ count, size = 10, light = false }: { count: number; size?: number; light?: boolean }) {
  const t = useDsaT();
  return (
    <View accessible accessibilityLabel={`${t('crowns')}: ${count} / ${MAX_CROWNS}`} style={styles.crowns}>
      {Array.from({ length: MAX_CROWNS }, (_, i) => (
        <Icon key={i} name="star" size={size} color={i < count ? colors.yellow : light ? 'rgba(255,255,255,0.3)' : colors.hairline} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 32, paddingHorizontal: 10, borderRadius: 16 },
  crowns: { flexDirection: 'row', gap: 1 },
});
