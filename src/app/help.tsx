import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { colors, radii, space } from '@/theme/tokens';

const ISSUES = 'https://github.com/Yashwantgokul/awshackathon/issues';

const faqs = [
  {
    q: 'How do I get started?',
    a: 'Sign in with Google, tell us about you, and tap the big card on Home. Every lesson is a short chat with Byte, and the App guide (Me, then App guide) explains each part of the app.',
  },
  {
    q: 'How do lessons work?',
    a: 'Each lesson gives you one idea, a quick check, examples, a second check and one thing to remember. Answer the check to move on. A wrong answer gets one more try, then the answer is shown with the reason.',
  },
  {
    q: 'How do I earn XP?',
    a: 'Reading lessons earn 30 XP, quizzes 40 and lab tasks 50. Repeating a lesson earns a 10 XP bonus. Challenges in Labs pay more. XP raises your level and rank.',
  },
  {
    q: 'What are coins and the shop?',
    a: 'You earn coins from daily quests and your first pass of a lab. Spend them in the shop (Me, then Coins) on streak freezes, double XP and a gold avatar frame.',
  },
  {
    q: 'How does my streak work?',
    a: 'Learn something each day to keep it going. If you miss a day, a streak freeze from the shop saves it. Without one, the streak starts again.',
  },
  {
    q: 'What is the Linux computer?',
    a: 'A real private Linux machine in the cloud with a terminal and a desktop, started when you tap Start virtual computer. A session lasts up to 30 minutes and stops after 10 idle minutes. Files are deleted when it ends, so finish your task before you leave.',
  },
  {
    q: 'A lab will not start. What now?',
    a: 'Labs run real servers, so you need to be signed in and online. If many students are using them, wait a minute and try again. The Linux computer and System Design Lab each start a fresh machine, which takes up to a minute.',
  },
  {
    q: 'What is the System Design Lab?',
    a: 'It starts a real site for a scenario like Results Day, sends a crowd at it, and lets you change the design while it runs. It stays up for about 25 minutes and shuts down when you leave the screen.',
  },
  {
    q: 'Is my code safe to run?',
    a: 'Yes. Code from the editor and DSA Quest runs in an isolated sandbox with no internet access, and it never sees the hidden tests.',
  },
  {
    q: 'Can I use Uptime on a laptop?',
    a: 'Yes. The same app runs in a web browser, and your progress is the same on every device you sign in on.',
  },
];

export default function HelpScreen() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Screen>
      <ScreenHeader fallback="/profile" title="Help and support" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.hero}>
          <Icon name="help" size={28} color={colors.white} />
          <Txt variant="h2" color={colors.white}>
            How can we help?
          </Txt>
          <Txt variant="small" color="#EFEEFF">
            Quick answers to the questions students ask most.
          </Txt>
        </View>

        <View style={{ gap: 8 }}>
          {faqs.map((f, i) => {
            const expanded = open === i;
            return (
              <Pressable
                key={f.q}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setOpen(expanded ? null : i)}
                style={[styles.faq, expanded && { backgroundColor: colors.lilacSoft }]}>
                <View style={styles.faqHead}>
                  <Txt variant="title" style={{ flex: 1 }}>
                    {f.q}
                  </Txt>
                  <Icon name={expanded ? 'close' : 'plus'} size={16} strokeWidth={2.2} />
                </View>
                {expanded && (
                  <Txt variant="body" color={colors.muted}>
                    {f.a}
                  </Txt>
                )}
              </Pressable>
            );
          })}
        </View>

        <Pressable accessibilityRole="link" accessibilityLabel="Report a problem on GitHub" onPress={() => void Linking.openURL(ISSUES)} style={styles.contact}>
          <Icon name="externalLink" size={22} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="title">Still stuck? Report a problem</Txt>
            <Txt variant="small" color={colors.muted}>
              Open an issue on our GitHub page and the team will look at it. Say what you tapped and what you saw.
            </Txt>
          </View>
        </Pressable>

        <Button label="Open the app guide" variant="secondary" icon="help" onPress={() => router.push('/guide')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.xl },
  hero: { padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.violet, gap: 6 },
  faq: { padding: 16, borderRadius: radii.lg, backgroundColor: colors.surface, gap: 8 },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  contact: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: radii.lg, borderWidth: 1.5, borderColor: colors.surface },
});
