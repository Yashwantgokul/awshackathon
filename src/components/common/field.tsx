import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, radii } from '@/theme/tokens';

import { Txt } from './txt';

type Props = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  error?: string | null;
  hint?: string;
} & Pick<TextInputProps, 'autoCapitalize' | 'autoComplete' | 'returnKeyType' | 'onSubmitEditing' | 'maxLength'>;

/** A labelled text input with an optional error, shared by onboarding and profile editing. */
export function Field({ label, value, onChange, placeholder, multiline, error, hint, ...input }: Props) {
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
        {...input}
        style={[styles.input, multiline && { height: 92, paddingTop: 14, textAlignVertical: 'top' }, error && { borderColor: colors.red }]}
      />
      {error ? (
        <Txt variant="small" color={colors.red}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt variant="small" color={colors.muted}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
});
