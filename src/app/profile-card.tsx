import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { useAuth } from '@/auth/auth-provider';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { cardService, type CardLinks } from '@/services/cloud/cardService';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import { CARD_SIZE, cardFromState, renderCard } from '@/utils/profile-card';

/** Preview of the shareable card, and its two links for a GitHub README. */
export default function ProfileCardScreen() {
  const { status } = useAuth();
  const { state } = useAppStore();
  const signedIn = status === 'signedIn';
  const svg = useMemo(() => renderCard(cardFromState(state), 'Preview'), [state]);

  // undefined: not loaded yet. null: no card made.
  const [links, setLinks] = useState<CardLinks | null>();
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    let current = true;
    cardService
      .get()
      .then((card) => {
        if (current) setLinks(card);
      })
      .catch((e: Error) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [signedIn, attempt]);

  const run = async (action: () => Promise<CardLinks | null>) => {
    setBusy(true);
    setError(null);
    setConfirmRemove(false);
    try {
      setLinks(await action());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const copy = async (key: string, value: string) => {
    const ok = await Clipboard.setStringAsync(value).catch(() => false);
    if (!ok) return setError('Could not copy. Select the link and copy it by hand.');
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const linkBlock = (id: string, title: string, about: string, url: string) => (
    <View style={styles.block}>
      <Txt variant="h3">{title}</Txt>
      <Txt variant="small" color={colors.muted}>
        {about}
      </Txt>
      <Txt variant="mono" selectable style={{ fontSize: 12 }}>
        {url}
      </Txt>
      <View style={styles.row}>
        <Button
          label={copied === `${id}-readme` ? 'Copied' : 'Copy for GitHub'}
          icon={copied === `${id}-readme` ? 'check' : undefined}
          variant="primary"
          size="md"
          onPress={() => void copy(`${id}-readme`, `![My Uptime card](${url})`)}
          style={{ flex: 1 }}
        />
        <Button
          label={copied === `${id}-link` ? 'Copied' : 'Copy link'}
          icon={copied === `${id}-link` ? 'check' : undefined}
          variant="light"
          size="md"
          onPress={() => void copy(`${id}-link`, url)}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );

  return (
    <Screen>
      <ScreenHeader title="Profile card" fallback="/profile" right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>
        <View style={styles.preview}>
          <SvgXml xml={svg} width="100%" height="100%" />
        </View>
        <Txt variant="small" color={colors.muted} align="center">
          Anyone with a card link can see your name, avatar, rank and progress. Your school, class, bio and email are never shown.
        </Txt>

        {error && (
          <Txt variant="bodyStrong" color={colors.red} align="center">
            {error}
          </Txt>
        )}

        {!signedIn ? (
          <>
            <Txt variant="body" align="center">
              Sign in with Google to get links you can add to your GitHub README.
            </Txt>
            <Button label="Sign in from Settings" icon="settings" variant="accent" onPress={() => router.push('/settings')} />
          </>
        ) : links === undefined ? (
          error ? (
            <Button
              label="Try again"
              icon="refresh"
              variant="accent"
              onPress={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            />
          ) : (
            <ActivityIndicator color={colors.orange} />
          )
        ) : links === null ? (
          <Button label="Create my card links" variant="accent" loading={busy} onPress={() => void run(cardService.publish)} />
        ) : (
          <>
            {linkBlock('live', 'Live card', 'Redrawn from your latest progress. GitHub can take a while to show a change.', links.liveUrl)}
            {linkBlock(
              'static',
              'Static card',
              `A picture saved in Amazon S3 on ${new Date(links.updatedAt).toLocaleDateString()}. It changes only when you update it.`,
              links.staticUrl,
            )}
            <Button label="Update static card" icon="refresh" variant="secondary" size="md" loading={busy} onPress={() => void run(cardService.publish)} />
            <Button
              label={confirmRemove ? 'Tap again to remove. Old links will stop working' : 'Remove my card'}
              variant="outline"
              size="md"
              disabled={busy}
              onPress={() => (confirmRemove ? void run(cardService.remove) : setConfirmRemove(true))}
            />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  preview: { width: '100%', maxWidth: CARD_SIZE.width, alignSelf: 'center', aspectRatio: CARD_SIZE.width / CARD_SIZE.height },
  block: { gap: space.sm, padding: 16, borderRadius: radii.lg, backgroundColor: colors.surface },
  row: { flexDirection: 'row', gap: space.sm },
});
