import Constants from 'expo-constants';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Logo } from '@/components/common/brand';
import { ScreenHeader } from '@/components/common/header';
import { Icon, type IconName } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { colors, radii, space } from '@/theme/tokens';

const REPO = 'https://github.com/Yashwantgokul/awshackathon';

const steps: { icon: IconName; title: string; body: string }[] = [
  { icon: 'book', title: 'Learn', body: 'Short lessons teach one idea at a time, with a quick question after each.' },
  { icon: 'terminal', title: 'Practise', body: 'Labs give you a real Linux computer, a live system to break and fix, and coding challenges.' },
  { icon: 'trophy', title: 'Prove it', body: 'Uptime checks your work, then rewards you with XP, badges and a place on your profile card.' },
];

const aws = [
  ['Amazon Cognito', 'Google sign-in'],
  ['API Gateway and Lambda', 'The backend'],
  ['Amazon DynamoDB', 'Your saved progress'],
  ['ECS on Fargate', 'Your private Linux computer'],
  ['Amazon EC2', 'The System Design test bench'],
  ['S3 and CloudFront', 'The web app and published sites'],
];

const team = ['Yashwant Gokul', 'Prodhosh VS', 'Sri Saidhakshini', 'Gowreesh VT'];

export default function AboutScreen() {
  const version = Constants.expoConfig?.version ?? '1.0.0';
  return (
    <Screen>
      <ScreenHeader fallback="/profile" title="About Uptime" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.hero}>
          <View style={styles.mark}>
            <Logo size={64} />
          </View>
          <Txt variant="h1" color={colors.white}>
            Uptime
          </Txt>
          <Txt variant="body" color="#EFEEFF" align="center">
            Learn real systems by running them.
          </Txt>
          <View style={styles.version}>
            <Txt variant="small" color={colors.white} style={{ fontSize: 11.5 }}>
              Version {version} · Hackathon build
            </Txt>
          </View>
        </View>

        <View style={{ gap: space.sm }}>
          <Txt variant="h2">Why we built it</Txt>
          <Txt variant="body" color={colors.muted}>
            Skills like Linux, servers and system design are learned by doing, but most students only have a phone. Uptime puts a real
            Linux computer and a live system you can break and fix on that phone, and turns learning into a game you want to come back to.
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

        <View style={{ gap: space.sm }}>
          <Txt variant="h2">Built on AWS</Txt>
          <Txt variant="small" color={colors.muted}>
            One serverless stack in Mumbai (ap-south-1), described as code and deployed with AWS SAM.
          </Txt>
          <View style={styles.list}>
            {aws.map(([name, what], i) => (
              <View key={name} style={[styles.listRow, i > 0 && styles.listBorder]}>
                <Txt variant="bodyStrong" style={{ flex: 1 }}>
                  {name}
                </Txt>
                <Txt variant="small" color={colors.muted}>
                  {what}
                </Txt>
              </View>
            ))}
          </View>
        </View>

        <View style={{ gap: space.sm }}>
          <Txt variant="h2">Team Stack Wars</Txt>
          <View style={styles.team}>
            {team.map((name) => (
              <View key={name} style={styles.member}>
                <Txt variant="label">{name}</Txt>
              </View>
            ))}
          </View>
        </View>

        <Pressable accessibilityRole="link" accessibilityLabel="Open the source code on GitHub" onPress={() => void Linking.openURL(REPO)} style={styles.link}>
          <Icon name="externalLink" size={18} color={colors.ink} />
          <Txt variant="title" style={{ flex: 1 }}>
            Source code on GitHub
          </Txt>
          <Icon name="chevronRight" size={16} color={colors.muted} />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.xl },
  hero: { alignItems: 'center', gap: 8, padding: space.xl, borderRadius: radii.xxl, backgroundColor: colors.violet },
  mark: { width: 96, height: 96, borderRadius: 32, backgroundColor: colors.violetDeep, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  version: { marginTop: 6, paddingHorizontal: 12, height: 26, borderRadius: 13, justifyContent: 'center', backgroundColor: 'rgba(30,30,34,0.3)' },
  step: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  stepIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  list: { borderRadius: radii.lg, backgroundColor: colors.surface, overflow: 'hidden' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, minHeight: 52 },
  listBorder: { borderTopWidth: 1, borderTopColor: colors.white },
  team: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  member: { height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: colors.lilacSoft, justifyContent: 'center' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 16, borderRadius: radii.lg, backgroundColor: colors.surface },
});
