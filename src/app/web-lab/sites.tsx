import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { SiteShare } from '@/components/web-lab/site-share';
import { webLabSteps } from '@/data/web-lab-steps';
import { useCodeT } from '@/i18n/code-strings';
import { siteDeployService } from '@/services';
import { colors, radii, space } from '@/theme/tokens';
import type { DeployedSite } from '@/types/web-lab';

export default function MySitesScreen() {
  const t = useCodeT();
  const [sites, setSites] = useState<DeployedSite[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setSites(await siteDeployService.listSites());
      setError(null);
    } catch (e) {
      setSites((current) => current ?? []);
      setError(e instanceof Error ? e.message : t('deployUnavailable'));
    }
    // The translated fallback is only used for a failed request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let current = true;
    siteDeployService
      .listSites()
      .then((list) => {
        if (current) setSites(list);
      })
      .catch((e: Error) => {
        if (!current) return;
        setSites([]);
        setError(e.message);
      });
    return () => {
      current = false;
    };
  }, []);

  const act = async (work: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    try {
      await work();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : t('deployUnavailable'));
    } finally {
      setBusy(false);
    }
  };

  const statusLabel = (site: DeployedSite) => t(site.status === 'live' ? 'liveNow' : site.status === 'held' ? 'held' : 'unpublished');

  return (
    <Screen>
      <ScreenHeader title={t('mySites')} fallback="/profile" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        {error && <Txt variant="label" color={colors.red}>{error}</Txt>}
        {!sites && <ActivityIndicator size="large" color={colors.orange} style={{ marginTop: space.xxl }} />}
        {sites?.length === 0 && !error && (
          <EmptyState icon="globe" title={t('mySitesEmpty')} body="" action={t('mySitesAction')} onAction={() => router.push({ pathname: '/web-lab/[projectId]', params: { projectId: webLabSteps[0].id } })} />
        )}
        {sites?.map((site) => (
          <View key={site.siteId} style={styles.card}>
            <View style={styles.head}>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="h3" numberOfLines={1}>{site.siteId}</Txt>
                <Txt variant="small" color={colors.muted} numberOfLines={1}>{site.url}</Txt>
              </View>
              <View style={[styles.status, site.status === 'live' ? styles.live : site.status === 'held' ? styles.held : styles.off]}>
                <Txt variant="label" style={{ fontSize: 11.5 }}>{statusLabel(site)}</Txt>
              </View>
            </View>
            {site.status === 'live' && (
              sharing === site.siteId ? (
                <SiteShare url={site.url} />
              ) : (
                <Button label={t('shareWhatsApp')} variant="secondary" size="md" onPress={() => setSharing(site.siteId)} />
              )
            )}
            <View style={{ gap: 6 }}>
              {site.versions.map((version) => {
                const isLive = version.version === site.liveVersion;
                return (
                  <View key={version.version} style={styles.version}>
                    <View style={{ flex: 1 }}>
                      <Txt variant="label">{`${t('version')} ${version.version}`}</Txt>
                      <Txt variant="small" color={colors.muted}>{`${new Date(version.deployedAt).toLocaleDateString()} · ${Math.max(1, Math.round(version.sizeBytes / 1024))} KB`}</Txt>
                    </View>
                    {isLive ? (
                      <Icon name="check" size={18} color={colors.green} />
                    ) : version.status === 'held' ? (
                      <Txt variant="small" color={colors.red}>{t('held')}</Txt>
                    ) : (
                      <Pressable accessibilityRole="button" accessibilityLabel={`${t('rollback')} ${version.version}`} disabled={busy} onPress={() => void act(() => siteDeployService.rollback(site.siteId, version.version))} style={styles.rollback}>
                        <Txt variant="label">{t('rollback')}</Txt>
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>
            {site.status === 'live' && <Button label={t('unpublish')} variant="outline" size="md" onPress={() => setRemoving(site.siteId)} />}
          </View>
        ))}
      </View>
      <Modal visible={removing !== null} transparent animationType="fade" onRequestClose={() => setRemoving(null)}>
        <View style={styles.dialogWrap}>
          <View style={styles.dialog}>
            <Txt variant="h2" align="center">{t('unpublish')}</Txt>
            <Txt variant="body" color={colors.muted} align="center">{t('unpublishConfirm')}</Txt>
            <Button
              label={t('unpublish')}
              onPress={() => {
                const id = removing;
                setRemoving(null);
                if (id) void act(() => siteDeployService.unpublish(id));
              }}
            />
            <Button label={t('cancel')} variant="secondary" onPress={() => setRemoving(null)} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  card: { gap: space.md, padding: space.lg, borderRadius: radii.lg, backgroundColor: colors.surface },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  status: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  live: { backgroundColor: colors.greenSoft },
  held: { backgroundColor: colors.redSoft },
  off: { backgroundColor: colors.surfaceAlt },
  version: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 48, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radii.sm, backgroundColor: colors.white },
  rollback: { height: 36, paddingHorizontal: 12, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceAlt },
  dialogWrap: { flex: 1, justifyContent: 'center', padding: space.xl, backgroundColor: 'rgba(13,13,15,0.6)' },
  dialog: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.white },
});
