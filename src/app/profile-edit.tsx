import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { Field } from '@/components/common/field';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { studyYears } from '@/data/years';
import { useAppStore } from '@/state/app-store';
import { colors, space } from '@/theme/tokens';

export default function EditProfileScreen() {
  const { state, actions } = useAppStore();
  const [name, setName] = useState(state.profile.name);
  const [school, setSchool] = useState(state.profile.school);
  const [bio, setBio] = useState(state.profile.bio);
  const [grade, setGrade] = useState(state.profile.grade);
  const nameError = name.trim().length < 2 ? 'Please enter your name.' : null;

  const save = () => {
    if (nameError) return;
    actions.updateProfile({ name: name.trim(), school: school.trim(), bio: bio.trim(), grade });
    goBack('/profile');
  };

  return (
    <Screen footer={<Button label="Save changes" onPress={save} disabled={!!nameError} />}>
      <ScreenHeader fallback="/profile" title="Edit profile" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.preview}>
          <Avatar name={name || 'You'} avatar={state.profile.avatar} size={112} />
          <Button
            label="Customise avatar"
            icon="edit"
            variant="secondary"
            size="md"
            onPress={() => router.push('/avatar-builder')}
          />
        </View>

        <Field label="Full name" value={name} onChange={setName} placeholder="Your name" error={nameError} />
        <Field label="College" value={school} onChange={setSchool} placeholder="Where do you study?" />

        <View style={{ gap: 6 }}>
          <Txt variant="label" color={colors.muted}>
            Year
          </Txt>
          <View style={styles.grades}>
            {studyYears.map((g) => (
              <Pressable
                key={g}
                accessibilityRole="radio"
                accessibilityState={{ checked: g === grade }}
                onPress={() => setGrade(g)}
                style={[styles.grade, g === grade && { backgroundColor: colors.charcoal }]}>
                <Txt variant="label" color={g === grade ? colors.white : colors.ink} style={{ fontSize: 12.5 }}>
                  {g}
                </Txt>
              </Pressable>
            ))}
          </View>
        </View>

        <Field label="About me" value={bio} onChange={setBio} placeholder="What do you want to learn?" multiline />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.lg },
  preview: { alignItems: 'center', gap: 10 },
  grades: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grade: { height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: colors.surface, justifyContent: 'center' },
});
