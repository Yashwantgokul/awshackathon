import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { EmptyState } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import { CERTIFICATE_SIZE, certificateFileName, certificateFor, renderCertificate } from '@/utils/certificate';
import { SAVE_LABEL, saveCertificate } from '@/utils/save-certificate';

/** One certificate, for `?lesson=<id>` or `?course=<id>`, with its download. */
export default function CertificateScreen() {
  const { lesson, course } = useLocalSearchParams<{ lesson?: string; course?: string }>();
  const { state } = useAppStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issued] = useState(() => new Date());

  const certificate = useMemo(
    () => (course ? certificateFor('course', course, state) : certificateFor('lesson', lesson ?? '', state)),
    [course, lesson, state],
  );
  const svg = useMemo(
    () => (certificate ? renderCertificate(certificate, state.profile.name, issued) : null),
    [certificate, state.profile.name, issued],
  );

  const save = async () => {
    if (!certificate || !svg) return;
    setBusy(true);
    setError(null);
    try {
      await saveCertificate(svg, certificateFileName(certificate));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the certificate.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Certificate" fallback="/certificates" right={<View style={{ width: 46 }} />} />
      {certificate && svg ? (
        <View style={styles.page}>
          <View style={styles.preview}>
            <SvgXml xml={svg} width="100%" height="100%" />
          </View>
          <Txt variant="small" color={colors.muted} align="center">
            The certificate shows the name on your profile. Change it there before you download.
          </Txt>
          {error && (
            <Txt variant="bodyStrong" color={colors.red} align="center">
              {error}
            </Txt>
          )}
          <Button label={SAVE_LABEL} variant="accent" loading={busy} onPress={() => void save()} />
          <Button label="Edit my name" icon="edit" variant="secondary" size="md" onPress={() => router.push('/profile-edit')} />
        </View>
      ) : (
        <EmptyState icon="file" title="Not earned yet" body="Certificates are for finishing a lab or a whole course. Complete it to get this one." action="See my certificates" onAction={() => router.replace('/certificates')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  preview: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    aspectRatio: CERTIFICATE_SIZE.width / CERTIFICATE_SIZE.height,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
});
