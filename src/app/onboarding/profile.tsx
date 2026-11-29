import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Field } from '@/components/common/field';
import { ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { studyYears } from '@/data/years';
import { useAppStore } from '@/state/app-store';
import { colors, space } from '@/theme/tokens';

/** Onboarding step: who the student is. Shown on their profile, rank card and certificates. */
export default function ProfileStep() {
  const { state, actions } = useAppStore();
  const [name, setName] = useState(state.profile.name);
  const [college, setCollege] = useState(state.profile.school);
  const [year, setYear] = useState(state.profile.grade);
  const [bio, setBio] = useState(state.profile.bio);
  const [tried, setTried] = useState(false);

  const nameError = name.trim().length < 2 ? 'Enter your name. It appears on your profile and certificates.' : null;
  const collegeError = college.trim().length < 2 ? 'Enter your college.' : null;

  const next = () => {
    setTried(true);
    if (nameError || collegeError) return;
    actions.updateProfile({ name: name.trim(), school: college.trim(), grade: year, bio: bio.trim() });
    router.push('/onboarding/avatar');
  };

  return (
    <Screen footer={<Button label="Continue" iconRight="arrowRight" onPress={next} />}>
      <ScreenHeader fallback="/onboarding" />
      <View style={styles.body}>
        <View style={{ gap: 6 }}>
          <Txt variant="h1">Tell us about you</Txt>
          <Txt variant="body" color={colors.muted}>
            This is what other students see on your profile card. You can change it any time.
          </Txt>
        </View>

        <Field
          label="Your name"
          value={name}
          onChange={setName}
          placeholder="Full name"
          autoCapitalize="words"
          autoComplete="name"
          maxLength={34}
          error={tried ? nameError : null}
        />
        <Field
          label="College"
          value={college}
          onChange={setCollege}
          placeholder="Where do you study?"
          autoCapitalize="words"
          maxLength={60}
          error={tried ? collegeError : null}
        />

        <View style={{ gap: 6 }}>
          <Txt variant="label" color={colors.muted}>
            Year
          </Txt>
          <View style={styles.years} accessibilityRole="radiogroup">
            {studyYears.map((y) => (
              <Pressable
                key={y}
                accessibilityRole="radio"
                accessibilityState={{ checked: y === year }}
                onPress={() => setYear(y)}
                style={[styles.year, y === year && { backgroundColor: colors.charcoal }]}>
                <Txt variant="label" color={y === year ? colors.white : colors.ink} style={{ fontSize: 12.5 }}>
                  {y}
                </Txt>
              </Pressable>
            ))}
          </View>
        </View>

        <Field
          label="About me (optional)"
          value={bio}
          onChange={setBio}
          placeholder="What do you want to get better at?"
          multiline
          maxLength={140}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  years: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  year: { height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: colors.surface, justifyContent: 'center' },
});
