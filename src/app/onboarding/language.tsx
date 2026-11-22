import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { languages } from '@/i18n/strings';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { LanguageCode } from '@/types/user';

/** Language picker, used at the end of onboarding and from Settings. */
export default function LanguageScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const fromSettings = from === 'settings';
  const { state, actions } = useAppStore();
  const [choice, setChoice] = useState<LanguageCode>(state.language);

  const confirm = () => {
    actions.setLanguage(choice);
    if (fromSettings) return goBack('/settings');
    router.push('/onboarding/avatar');
  };

  return (
    <Screen
      footer={<Button label={fromSettings ? 'Save language' : 'Continue'} iconRight="arrowRight" onPress={confirm} />}>
      <ScreenHeader fallback={fromSettings ? '/settings' : '/onboarding'} />
      <View style={styles.body}>
        <View style={styles.hero}>
          <Icon name="translate" size={26} color={colors.violetDeep} />
        </View>
        <Txt variant="h1">Choose your language</Txt>
        <Txt variant="body" color={colors.muted}>
          Menus and buttons will use this language. You can change it any time in Settings.
        </Txt>

        <View style={styles.list} accessibilityRole="radiogroup">
          {languages.map((lang) => {
            const selected = lang.code === choice;
            return (
              <Pressable
                key={lang.code}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${lang.name}, ${lang.native}`}
                onPress={() => setChoice(lang.code)}
                style={[styles.option, selected && styles.optionActive]}>
                <View style={[styles.glyph, { backgroundColor: selected ? colors.orange : colors.white }]}>
                  <Txt variant="h2" color={colors.ink}>
                    {lang.code === 'ta' ? 'அ' : 'Aa'}
                  </Txt>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt variant="h3" color={selected ? colors.white : colors.ink}>
                    {lang.native}
                  </Txt>
                  <Txt variant="small" color={selected ? '#B9B8C0' : colors.muted}>
                    {lang.code === 'ta' ? `${lang.name} · ${lang.sample}` : lang.sample}
                  </Txt>
                </View>
                <View style={[styles.radio, selected && styles.radioOn]}>
                  {selected && <Icon name="check" size={14} color={colors.ink} strokeWidth={3} />}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.note}>
          <Icon name="info" size={18} color={colors.orangeDeep} />
          <Txt variant="small" color={colors.ink} style={{ flex: 1 }}>
            Tamil lesson content is being prepared. Navigation and section titles switch right away.
          </Txt>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, gap: space.md, paddingTop: space.lg },
  hero: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.lilacSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  list: { gap: space.md, marginTop: space.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  optionActive: { backgroundColor: colors.charcoal },
  glyph: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  radio: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: colors.orange, borderColor: colors.orange },
  note: {
    flexDirection: 'row',
    gap: space.sm,
    padding: 14,
    borderRadius: radii.md,
    backgroundColor: colors.peach,
    marginTop: space.sm,
  },
});
