import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { EmptyState } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import { issueCertificate, type IssuedCertificate } from '@/services/cloud/certificateService';
import { CERTIFICATE_SIZE, certificateFileName, certificateFor } from '@/utils/certificate';
import { renderCertificate, type Verification } from '@/utils/certificate-art';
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
  const [result, setResult] = useState<{ key: string; status: 'ready' | 'failed'; issued?: IssuedCertificate; message?: string } | null>(null);
  const key = certificate ? `${certificate.kind}:${certificate.id}` : '';
  // Until this certificate has an answer from the server, it is still loading.
  const proof: { status: 'loading' | 'ready' | 'failed'; issued?: IssuedCertificate; message?: string } = result?.key === key ? result : { status: 'loading' };

  const verify = useCallback(() => {
    if (!certificate) return;
    issueCertificate(certificate.kind, certificate.id)
      .then((issuedCertificate) => setResult({ key, status: 'ready', issued: issuedCertificate }))
      .catch((e: Error) => setResult({ key, status: 'failed', message: e.message }));
    // Runs again only when the certificate changes, or when the student taps Try again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    verify();
  }, [verify]);
  const retry = () => {
    setResult(null);
    verify();
  };

  const verification: Verification | null = proof.issued ? { id: proof.issued.id, url: proof.issued.url } : null;
  const svg = useMemo(
    () => (certificate && proof.status !== 'loading' ? renderCertificate(certificate, state.profile.name, proof.issued ? new Date(proof.issued.issuedAt) : issued, verification) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [certificate, state.profile.name, issued, proof],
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
      {certificate && !svg ? (
        <View style={styles.page}>
          <View style={[styles.preview, { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }]}>
            <Txt variant="small" color={colors.muted}>
              Getting your verified certificate…
            </Txt>
          </View>
        </View>
      ) : certificate && svg ? (
        <View style={styles.page}>
          <View style={styles.preview}>
            <SvgXml xml={svg} width="100%" height="100%" />
          </View>
          {proof.status === 'ready' ? (
            <Txt variant="small" color={colors.green} align="center">
              Verified. Anyone can scan the QR code to check it is real.
            </Txt>
          ) : (
            <View style={{ gap: 8 }}>
              <Txt variant="small" color={colors.red} align="center">
                {proof.message ?? 'Could not verify this certificate.'} You can still download a copy without the QR code.
              </Txt>
              <Button label="Try again to verify" variant="secondary" size="md" icon="refresh" onPress={retry} />
            </View>
          )}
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
