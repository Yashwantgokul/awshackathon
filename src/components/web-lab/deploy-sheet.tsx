import { useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useCodeT, type CodeStringKey } from '@/i18n/code-strings';
import type { DeployStage } from '@/services/contracts';
import { siteDeployService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, fonts, radii, space } from '@/theme/tokens';
import type { DeployResult, WebAsset, WebFiles } from '@/types/web-lab';
import { deployFiles, findPrivateInfo, suggestSiteName, validSiteName } from '@/utils/web-diagnostics';

import { SiteShare } from './site-share';

const REASONS: Record<string, CodeStringKey> = {
  password_field: 'reasonPassword',
  external_form: 'reasonForm',
  brand_login: 'reasonBrand',
};

type Props = {
  visible: boolean;
  files: WebFiles;
  assets: WebAsset[];
  onClose: () => void;
  onMySites: () => void;
};

export function DeploySheet({ visible, files, assets, onClose, onMySites }: Props) {
  const t = useCodeT();
  const insets = useSafeAreaInsets();
  const { state, actions } = useAppStore();
  const [siteName, setSiteName] = useState(() => suggestSiteName(state.profile.name));
  const [stage, setStage] = useState<DeployStage | null>(null);
  const [result, setResult] = useState<DeployResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const publishing = stage !== null;
  const list = useMemo(() => deployFiles(files, assets), [files, assets]);
  const privateInfo = useMemo(() => findPrivateInfo(files), [files]);
  const nameOk = validSiteName(siteName);

  const close = () => {
    if (publishing) return;
    setResult(null);
    setError(null);
    onClose();
  };

  const publish = async () => {
    if (publishing || !nameOk) return;
    setError(null);
    try {
      const deployed = await siteDeployService.deploy(siteName, list, setStage);
      setResult(deployed);
      if (deployed.status === 'live') actions.recordSiteDeploy(deployed.siteId);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('deployUnavailable'));
    } finally {
      setStage(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={t('close')} onPress={close} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {result?.status === 'live' ? (
              <>
                <Txt variant="h2" align="center">{t('liveTitle')}</Txt>
                <SiteShare url={result.url} />
                <Button label={t('mySites')} variant="light" size="md" onPress={onMySites} />
              </>
            ) : result ? (
              <>
                <View style={styles.warning}>
                  <Icon name="shield" size={20} color={colors.red} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Txt variant="title">{t('heldTitle')}</Txt>
                    <Txt variant="small">{t('heldBody')}</Txt>
                    {result.reasons.map((reason) => (
                      <Txt key={reason} variant="label">{REASONS[reason] ? t(REASONS[reason]) : reason}</Txt>
                    ))}
                  </View>
                </View>
                <Button label={t('close')} variant="secondary" onPress={close} />
              </>
            ) : publishing ? (
              <View style={styles.progress} accessibilityLiveRegion="polite">
                <ActivityIndicator size="large" color={colors.orange} />
                <Txt variant="title">{t('publishing')}</Txt>
                <Txt variant="small" color={colors.muted}>{t(stage === 'upload' ? 'stageUpload' : 'stageCheck')}</Txt>
              </View>
            ) : (
              <>
                <Txt variant="h2">{t('deployTitle')}</Txt>
                <Txt variant="small" color={colors.muted}>{t('deployBody')}</Txt>
                <View style={styles.files}>
                  {list.map((file) => (
                    <View key={file.path} style={styles.file}>
                      <Icon name="file" size={15} color={colors.muted} />
                      <Txt variant="label">{file.path}</Txt>
                    </View>
                  ))}
                </View>
                <Txt variant="label">{t('siteName')}</Txt>
                <TextInput
                  value={siteName}
                  onChangeText={(value) => {
                    setSiteName(value.toLowerCase().trim());
                    setError(null);
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  spellCheck={false}
                  maxLength={30}
                  accessibilityLabel={t('siteName')}
                  style={[styles.input, !nameOk && { borderColor: colors.red }]}
                />
                <Txt variant="small" color={nameOk ? colors.muted : colors.red}>{t('siteNameHelp')}</Txt>
                <View style={styles.notice}>
                  <Icon name="shield" size={18} color={colors.ink} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Txt variant="title">{t('privacyTitle')}</Txt>
                    <Txt variant="small">{t('privacyBody')}</Txt>
                    {privateInfo.length > 0 && (
                      <>
                        <Txt variant="label" color={colors.red}>{t('privacyFound')}</Txt>
                        {privateInfo.map((item) => (
                          <Txt key={item} variant="label" color={colors.red}>{item}</Txt>
                        ))}
                      </>
                    )}
                  </View>
                </View>
                {error && <Txt variant="label" color={colors.red}>{error}</Txt>}
                <Button label={t('publishNow')} icon="cloud" variant="accent" disabled={!nameOk || !siteDeployService.available} onPress={() => void publish()} />
                {!siteDeployService.available && <Txt variant="small" color={colors.red}>{t('deployUnavailable')}</Txt>}
                <Button label={t('cancel')} variant="secondary" size="md" onPress={close} />
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,15,0.55)' },
  sheet: { maxHeight: '92%', borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, backgroundColor: colors.white },
  body: { gap: space.md, padding: space.xl },
  files: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 32, paddingHorizontal: 10, borderRadius: 16, backgroundColor: colors.surface },
  input: { height: 50, paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.hairline, borderRadius: radii.md, fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  notice: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radii.md, backgroundColor: colors.yellowSoft },
  warning: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radii.md, backgroundColor: colors.redSoft },
  progress: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl },
});
