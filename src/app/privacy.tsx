import { StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/common/header';
import { Icon, type IconName } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { colors, radii, space } from '@/theme/tokens';

type Block = { icon: IconName; title: string; tint: string; fg: string; points: string[] };

/** What Uptime keeps, where it lives, who can see it, and how to take it back. Written to match what the app really does. */
const blocks: Block[] = [
  {
    icon: 'user',
    title: 'What we keep',
    tint: colors.lilacSoft,
    fg: colors.violetDeep,
    points: [
      'Your name and email from your Google account, only to sign you in (through Amazon Cognito).',
      'The profile you fill in: name, college, year, about me and avatar.',
      'Your learning progress: XP, coins, streak, lessons, quiz scores, badges and activity.',
    ],
  },
  {
    icon: 'cloud',
    title: 'Where it lives',
    tint: colors.peach,
    fg: colors.orangeDeep,
    points: [
      'On your device first, so the app works on a weak connection.',
      'In your account in Amazon DynamoDB (AWS Mumbai region) when you are signed in, so your progress follows you to any phone or laptop.',
    ],
  },
  {
    icon: 'globe',
    title: 'Who can see it',
    tint: colors.greenSoft,
    fg: colors.green,
    points: [
      'Nobody, by default.',
      'If you tap Share on your profile card, a public link shows only your name, avatar, XP, streak, badges and lessons. Never your college, year, about me or email.',
      'A certificate has a QR code that opens a public page. It shows only the name, title, date and ID printed on the certificate.',
      'A website you publish in Web Lab is public at its link, so keep it free of private details.',
    ],
  },
  {
    icon: 'terminal',
    title: 'Labs and your code',
    tint: colors.yellowSoft,
    fg: '#8A6A12',
    points: [
      'Each Linux lab is a private temporary computer. It is deleted when the session ends, so files do not stay.',
      'Code you run in the editor and DSA Quest runs in an isolated sandbox with no internet access.',
      'The System Design Lab runs a practice system with made-up data. It shuts down when you leave.',
    ],
  },
  {
    icon: 'shield',
    title: 'What we do not do',
    tint: colors.surface,
    fg: colors.ink,
    points: ['No ads and no selling of data.', 'We never ask for passwords to other services, or for payment details.'],
  },
  {
    icon: 'refresh',
    title: 'Your choices',
    tint: colors.lilacSoft,
    fg: colors.violetDeep,
    points: [
      'Reset my progress (Settings) sets your XP, coins, lessons and streak back to zero, here and in your account.',
      'Sign out removes your progress from this device.',
      'Delete your profile card links any time from Me, Share my profile card.',
      'To remove your account completely, open an issue on our GitHub page and we will delete it.',
    ],
  },
];

export default function PrivacyScreen() {
  return (
    <Screen>
      <ScreenHeader fallback="/settings" title="Privacy" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={{ gap: 4 }}>
          <Txt variant="h1">Your data, plainly</Txt>
          <Txt variant="body" color={colors.muted}>
            This is what Uptime keeps and why. It is short on purpose.
          </Txt>
        </View>
        {blocks.map((b) => (
          <View key={b.title} style={[styles.card, { backgroundColor: b.tint }]}>
            <View style={styles.head}>
              <Icon name={b.icon} size={18} color={b.fg} strokeWidth={2.2} />
              <Txt variant="h3">{b.title}</Txt>
            </View>
            {b.points.map((p) => (
              <View key={p} style={styles.bullet}>
                <View style={[styles.dot, { backgroundColor: b.fg }]} />
                <Txt variant="small" style={{ flex: 1 }}>
                  {p}
                </Txt>
              </View>
            ))}
          </View>
        ))}
        <Txt variant="small" color={colors.subtle} align="center">
          Last updated 30 November 2026.
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.lg },
  card: { gap: 10, padding: 16, borderRadius: radii.lg },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bullet: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
});
