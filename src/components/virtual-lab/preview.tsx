import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors } from '@/theme/tokens';

/** Miniature, static picture of the Linux desktop used on the lab intro. */
export function DesktopPreview() {
  const apps: { icon: IconName; label: string }[] = [
    { icon: 'folder', label: 'Files' },
    { icon: 'terminal', label: 'Terminal' },
    { icon: 'file', label: 'Editor' },
  ];
  return (
    <View style={styles.screen} accessibilityLabel="Preview of the virtual Linux desktop">
      <View style={styles.panel}>
        <Txt variant="small" color={colors.white} style={styles.panelText}>
          Activities
        </Txt>
        <Txt variant="small" color={colors.white} style={styles.panelText}>
          10:24
        </Txt>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Icon name="wifi" size={12} color={colors.white} />
          <Icon name="power" size={12} color={colors.white} />
        </View>
      </View>
      <View style={styles.desk}>
        <View style={{ gap: 10 }}>
          {apps.map((a) => (
            <View key={a.label} style={styles.app}>
              <View style={styles.appIcon}>
                <Icon name={a.icon} size={15} color={colors.white} />
              </View>
              <Txt variant="small" color={colors.white} style={styles.appLabel}>
                {a.label}
              </Txt>
            </View>
          ))}
        </View>
        <View style={styles.window}>
          <View style={styles.windowBar}>
            <View style={[styles.light, { backgroundColor: colors.alert }]} />
            <View style={[styles.light, { backgroundColor: colors.yellow }]} />
            <View style={[styles.light, { backgroundColor: '#5BC489' }]} />
          </View>
          <View style={{ padding: 8, gap: 2 }}>
            <Txt variant="mono" color={colors.lavender} style={styles.mono}>
              student@educloud:~$ ls
            </Txt>
            <Txt variant="mono" color={colors.white} style={styles.mono}>
              Documents/ Downloads/
            </Txt>
            <Txt variant="mono" color={colors.lavender} style={styles.mono}>
              student@educloud:~$ <Txt variant="mono" color={colors.orange} style={styles.mono}>▍</Txt>
            </Txt>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { borderRadius: 20, overflow: 'hidden', backgroundColor: colors.violet, height: 190 },
  panel: {
    height: 24,
    backgroundColor: 'rgba(13,13,15,0.55)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  panelText: { fontSize: 10, lineHeight: 12, fontFamily: 'PlusJakartaSans_600SemiBold' },
  desk: { flex: 1, flexDirection: 'row', padding: 12, gap: 14 },
  app: { alignItems: 'center', gap: 2, width: 46 },
  appIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: 'rgba(30,30,34,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appLabel: { fontSize: 9.5, lineHeight: 11 },
  window: { flex: 1, borderRadius: 10, backgroundColor: colors.night, overflow: 'hidden', alignSelf: 'flex-start' },
  windowBar: { flexDirection: 'row', gap: 4, padding: 7, backgroundColor: colors.graphite },
  light: { width: 7, height: 7, borderRadius: 4 },
  mono: { fontSize: 10, lineHeight: 14 },
});
