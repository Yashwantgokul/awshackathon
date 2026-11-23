import * as Clipboard from 'expo-clipboard';
import createQr from 'qrcode-generator';
import { useMemo, useState } from 'react';
import { Linking, Platform, Share, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { Button } from '@/components/common/button';
import { Txt } from '@/components/common/txt';
import { useCodeT } from '@/i18n/code-strings';
import { colors, radii, space } from '@/theme/tokens';

const QUIET_ZONE = 3;

export function QrCode({ value, size = 180 }: { value: string; size?: number }) {
  const { path, cells } = useMemo(() => {
    const qr = createQr(0, 'M');
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < count; y += 1) {
      for (let x = 0; x < count; x += 1) {
        if (qr.isDark(y, x)) d += `M${x + QUIET_ZONE} ${y + QUIET_ZONE}h1v1h-1z`;
      }
    }
    return { path: d, cells: count + QUIET_ZONE * 2 };
  }, [value]);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${cells} ${cells}`} accessibilityRole="image" accessibilityLabel={`QR code for ${value}`}>
      <Rect width={cells} height={cells} fill={colors.white} />
      <Path d={path} fill={colors.night} />
    </Svg>
  );
}

/** The live link, its QR code, and ways to share it. */
export function SiteShare({ url }: { url: string }) {
  const t = useCodeT();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await Clipboard.setStringAsync(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const share = () => {
    const message = `Check out my website: ${url}`;
    if (Platform.OS === 'web') void Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`);
    else void Share.share({ message });
  };

  return (
    <View style={styles.root}>
      <View style={styles.qr}>
        <QrCode value={url} />
      </View>
      <Txt variant="bodyStrong" align="center" selectable>
        {url}
      </Txt>
      <View style={styles.row}>
        <Button label={copied ? t('linkCopied') : t('copyLink')} icon={copied ? 'check' : undefined} variant="secondary" size="md" onPress={() => void copy()} style={{ flex: 1 }} />
        <Button label={t('openSite')} icon="externalLink" variant="secondary" size="md" onPress={() => void Linking.openURL(url)} style={{ flex: 1 }} />
      </View>
      <Button label={t('shareWhatsApp')} variant="accent" size="md" onPress={share} style={{ alignSelf: 'stretch' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: space.md },
  qr: { padding: space.sm, borderRadius: radii.md, borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.white },
  row: { flexDirection: 'row', alignSelf: 'stretch', gap: space.sm },
});
