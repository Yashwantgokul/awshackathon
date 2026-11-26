import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Avatar } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { useAppStore } from '@/state/app-store';
import { colors, fonts, radii, space } from '@/theme/tokens';

const grades = ['Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'College'];

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  error?: string | null;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Txt variant="label" color={colors.muted}>
        {label}
      </Txt>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.subtle}
        multiline={multiline}
        accessibilityLabel={label}
        style={[styles.input, multiline && { height: 92, paddingTop: 14, textAlignVertical: 'top' }, error && { borderColor: colors.red }]}
      />
      {error && (
        <Txt variant="small" color={colors.red}>
          {error}
        </Txt>
      )}
    </View>
  );
}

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
        <Field label="School or college" value={school} onChange={setSchool} placeholder="Where do you study?" />

        <View style={{ gap: 6 }}>
          <Txt variant="label" color={colors.muted}>
            Grade
          </Txt>
          <View style={styles.grades}>
            {grades.map((g) => (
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
  input: {
    height: 54,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    paddingHorizontal: 16,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
  grades: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grade: { height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: colors.surface, justifyContent: 'center' },
});
