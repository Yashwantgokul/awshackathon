import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { colors, radii, space } from '@/theme/tokens';

const faqs = [
  {
    q: 'Do I need a computer to use EduCloud?',
    a: 'No. Lessons, quizzes and the virtual lab all run on your phone. The lab gives you a computer screen inside the app.',
  },
  {
    q: 'What is the virtual lab?',
    a: 'A temporary Linux computer you can use during practical lessons. You can create files, use the terminal and complete tasks.',
  },
  {
    q: 'Will my lab files be saved?',
    a: 'No. Each workspace is temporary and is cleared when you end the session. Finish the task before you end it.',
  },
  {
    q: 'How do I earn XP?',
    a: 'Reading lessons earns 30 XP, quizzes 40 XP and lab tasks 50 XP. Repeating a lesson earns a 10 XP practice bonus.',
  },
  {
    q: 'Is the terminal safe to experiment with?',
    a: 'Yes. In this version the terminal is a practice simulation. Commands only change your practice workspace.',
  },
  {
    q: 'Can I learn in Tamil?',
    a: 'Menus switch to Tamil today. Tamil lesson content is being prepared and will arrive in a later update.',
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

        <View style={styles.contact}>
          <Icon name="mail" size={22} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="title">Talk to a mentor</Txt>
            <Txt variant="small" color={colors.muted}>
              Messaging opens when student accounts launch. Until then, ask your teacher or lab coordinator.
            </Txt>
          </View>
        </View>

        <Button label="Replay the welcome tour" variant="secondary" icon="refresh" onPress={() => router.push('/onboarding')} />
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
