import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Avatar } from '@/components/common/bits';
import { Sparkles } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { avatarPresets, type AvatarConfig } from '@/avatar/render';
import { useAppStore } from '@/state/app-store';
import { colors, fonts, radii, space } from '@/theme/tokens';


/** Final onboarding step: pick a character and a display name. */
export default function AvatarStep() {
  const { state, actions } = useAppStore();
  const avatar = state.profile.avatar;
  const [name, setName] = useState(state.profile.name);
  const pick = (a: AvatarConfig) => actions.updateProfile({ avatar: a });
  const same = (a: AvatarConfig) => JSON.stringify(a) === JSON.stringify(avatar);
  const valid = name.trim().length >= 2;

  const finish = () => {
    if (!valid) return;
    actions.updateProfile({ name: name.trim() });
    actions.completeOnboarding();
    router.replace('/home');
  };

  return (
    <Screen footer={<Button label="Start learning" iconRight="arrowRight" onPress={finish} disabled={!valid} />}>
      <ScreenHeader fallback="/onboarding/language" />
      <View style={styles.body}>
        <View style={[styles.stage, { backgroundColor: `#${avatar.bg}` }]}>
          <Sparkles width={340} height={200} />
          <Avatar name={name || 'You'} avatar={avatar} size={132} />
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/avatar-builder')}
            style={styles.nameTag}>
            <Icon name="edit" size={14} color={colors.white} />
            <Txt variant="label" color={colors.white}>
              Customise
            </Txt>
          </Pressable>
        </View>

        <View style={{ gap: 6 }}>
          <Txt variant="h1">Pick your sidekick</Txt>
          <Txt variant="body" color={colors.muted}>
            Pick a look, then tap Customise to change hair, face, colours and more.
          </Txt>
        </View>

        <View style={styles.grid} accessibilityRole="radiogroup">
          {avatarPresets.map((c, i) => {
            const on = same(c);
            return (
              <Pressable
                key={`${c.style}-${c.seed}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`Avatar ${i + 1}`}
                onPress={() => pick(c)}
                style={[styles.tile, on && styles.tileOn]}>
                <Avatar name={`Avatar ${i + 1}`} avatar={c} size={70} />
                {on && (
                  <View style={styles.tick}>
                    <Icon name="check" size={11} color={colors.ink} strokeWidth={3} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: 6 }}>
          <Txt variant="label" color={colors.muted}>
            What should we call you?
          </Txt>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={colors.subtle}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={finish}
            accessibilityLabel="Your name"
            style={styles.input}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.xl },
  stage: {
    height: 200,
    borderRadius: radii.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  nameTag: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.charcoal,
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  tile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tileOn: { borderColor: colors.orange, backgroundColor: colors.peach },
  tick: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    height: 54,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    paddingHorizontal: 16,
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.ink,
  },
});
