import { StyleSheet, View } from 'react-native';

import { Logo } from '@/components/common/brand';
import { ScreenHeader } from '@/components/common/header';
import { Icon, type IconName } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { colors, radii, space } from '@/theme/tokens';

const steps: { icon: IconName; title: string; body: string }[] = [
  { icon: 'book', title: 'Learn', body: 'Short lessons explain one idea at a time, with pictures and examples.' },
  { icon: 'monitor', title: 'Practise', body: 'Open a temporary virtual computer to try it for real.' },
  { icon: 'check', title: 'Prove it', body: 'EduCloud checks your work, then rewards you with XP and badges.' },
];

const privacy = [
  'Your progress in this preview stays on your device for the current session.',
  'Virtual lab workspaces are temporary and are erased when a session ends.',
  'We never ask for passwords to other services, or payment details.',
];

export default function AboutScreen() {
  return (
    <Screen>
      <ScreenHeader fallback="/profile" title="About" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.hero}>
          <View style={styles.mark}>
            <Logo size={64} />
          </View>
          <Txt variant="h1" color={colors.white}>
            EduCloud
          </Txt>
          <Txt variant="body" color="#EFEEFF" align="center">
            Your first computer, in your pocket.
          </Txt>
          <View style={styles.version}>
            <Txt variant="small" color={colors.white} style={{ fontSize: 11.5 }}>
              Version 1.0 · Hackathon preview
            </Txt>
          </View>
        </View>

        <View style={{ gap: space.sm }}>
          <Txt variant="h2">Why we built it</Txt>
          <Txt variant="body" color={colors.muted}>
            Many students own a smartphone but rarely get time on a computer. EduCloud turns that phone into
            a practical computer lab, so anyone can learn files, documents and Linux by doing.
          </Txt>
        </View>

        <View style={{ gap: 10 }}>
          {steps.map((s, i) => (
            <View key={s.title} style={styles.step}>
              <View style={styles.stepIcon}>
                <Icon name={s.icon} size={18} color={colors.white} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="kicker" color={colors.orangeDeep}>
                  STEP {i + 1}
                </Txt>
                <Txt variant="title">{s.title}</Txt>
                <Txt variant="small" color={colors.muted}>
                  {s.body}
                </Txt>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.privacy}>
          <View style={styles.privacyHead}>
            <Icon name="shield" size={20} color={colors.green} />
            <Txt variant="h3">Privacy</Txt>
          </View>
          {privacy.map((p) => (
            <View key={p} style={styles.bullet}>
              <View style={styles.dot} />
              <Txt variant="small" style={{ flex: 1 }}>
                {p}
              </Txt>
            </View>
          ))}
        </View>

      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.xl },
  hero: { alignItems: 'center', gap: 8, padding: space.xl, borderRadius: radii.xxl, backgroundColor: colors.violet },
  mark: {
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: colors.violetDeep,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  version: { marginTop: 6, paddingHorizontal: 12, height: 26, borderRadius: 13, justifyContent: 'center', backgroundColor: 'rgba(30,30,34,0.3)' },
  step: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  stepIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  privacy: { gap: 10, padding: 16, borderRadius: radii.lg, backgroundColor: colors.greenSoft },
  privacyHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bullet: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green, marginTop: 7 },
});
