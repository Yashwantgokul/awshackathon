import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { EmptyState } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { liveScenario } from '@/data/design-scenarios';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import { PEAK_CARD_SIZE, peakCardFileName, peakCardFor, renderPeakCard } from '@/utils/peak-card';
import { SAVE_LABEL, saveCertificate } from '@/utils/save-certificate';

/** "Survived the peak" card for `?scenario=<id>`, made from the student's saved checks. */
export default function PeakCardScreen() {
  const { scenario: scenarioId } = useLocalSearchParams<{ scenario?: string }>();
  const { state } = useAppStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scenario = liveScenario(scenarioId ?? '');
  const checks = state.design.checks?.[scenarioId ?? ''];
  const card = useMemo(() => (scenario ? peakCardFor(scenario, checks ?? []) : null), [scenario, checks]);
  const svg = useMemo(() => (card ? renderPeakCard(card, state.profile.name) : null), [card, state.profile.name]);

  const save = async () => {
    if (!card || !svg) return;
    setBusy(true);
    setError(null);
    try {
      await saveCertificate(svg, peakCardFileName(card), PEAK_CARD_SIZE);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the card.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Peak card" fallback="/design" right={<View style={{ width: 46 }} />} />
      {card && svg ? (
        <View style={styles.page}>
          <View style={styles.preview}>
            <SvgXml xml={svg} width="100%" height="100%" />
          </View>
          <Txt variant="small" color={colors.muted} align="center">
            {card.before
              ? 'Made from your first failed check and your latest passing one.'
              : 'Made from your passing check. You got it right the first time.'}{' '}
            It shows the name on your profile.
          </Txt>
          {error && (
            <Txt variant="bodyStrong" color={colors.red} align="center">
              {error}
            </Txt>
          )}
          <Button label={SAVE_LABEL} icon="externalLink" variant="accent" loading={busy} onPress={() => void save()} />
          <Button label="Edit my name" icon="edit" variant="secondary" size="md" onPress={() => router.push('/profile-edit')} />
        </View>
      ) : (
        <EmptyState
          icon="target"
          title="No peak card yet"
          body="Pass the peak-traffic check in this scenario to get a card with your real numbers."
          action="Back to the lab"
          onAction={() => router.replace('/design')}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, paddingBottom: space.xxl, gap: space.lg },
  preview: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    aspectRatio: PEAK_CARD_SIZE.width / PEAK_CARD_SIZE.height,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
});
