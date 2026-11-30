import { useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useCodeT } from '@/i18n/code-strings';
import { colors, fonts } from '@/theme/tokens';

import type { CodeEditorHandle } from './editor-sync';

const KEY_SETS = {
  web: ['<', '>', '/', '=', '"', "'", '{', '}', ';', ':'],
  ide: ['(', ')', '[', ']', '{', '}', ';', ':', '=', '"', "'"],
  sql: ["'", '*', '(', ')', ',', ';', '=', '<', '>', '%', '.'],
};

/** True while a phone keyboard is on screen. Hardware keyboards never raise it. */
export function useSoftKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return visible;
}

function useShowKeys() {
  const soft = useSoftKeyboardVisible();
  const { width } = useWindowDimensions();
  if (Platform.OS !== 'web') return soft;
  const finePointer = typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;
  return !finePointer || width < 768;
}

function BarButton({ icon, text, label, onPress }: { icon?: IconName; text?: string; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      focusable={false}
      onPress={onPress}
      style={({ pressed }) => [styles.key, pressed && styles.pressed]}>
      {icon ? <Icon name={icon} size={17} color={colors.white} /> : <Txt style={styles.keyText} color={colors.white}>{text}</Txt>}
    </Pressable>
  );
}

type Props = {
  set: keyof typeof KEY_SETS;
  editor: RefObject<CodeEditorHandle | null>;
  onSnippets: () => void;
};

/** Symbols that are hard to reach on a phone keyboard. */
export function CodingKeys({ set, editor, onSnippets }: Props) {
  const t = useCodeT();
  const show = useShowKeys();
  const bar = useRef<ComponentRef<typeof View>>(null);

  // On web, pressing a key must not take focus away from the editor.
  useEffect(() => {
    if (Platform.OS !== 'web' || !show) return;
    const node = bar.current as unknown as HTMLElement | null;
    const keep = (event: Event) => event.preventDefault();
    node?.addEventListener('mousedown', keep);
    return () => node?.removeEventListener('mousedown', keep);
  }, [show]);

  if (!show) return null;
  return (
    <View ref={bar} style={styles.bar} accessibilityRole="toolbar" accessibilityLabel={t('codingKeys')}>
      <BarButton icon="plus" label={t('snippets')} onPress={onSnippets} />
      <BarButton icon="undo" label={t('undo')} onPress={() => editor.current?.undo()} />
      <BarButton icon="redo" label={t('redo')} onPress={() => editor.current?.redo()} />
      <ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.keys}>
        <BarButton text="Tab" label={t('tabKey')} onPress={() => editor.current?.tab()} />
        {KEY_SETS[set].map((key) => (
          <BarButton key={key} text={key} label={key} onPress={() => editor.current?.insert(key)} />
        ))}
      </ScrollView>
      <BarButton icon="chevronLeft" label={t('cursorLeft')} onPress={() => editor.current?.move('left')} />
      <BarButton icon="chevronRight" label={t('cursorRight')} onPress={() => editor.current?.move('right')} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', height: 46, paddingHorizontal: 3, backgroundColor: colors.graphite },
  scroll: { flex: 1, marginHorizontal: 2, borderRadius: 8, backgroundColor: colors.charcoal },
  keys: { alignItems: 'center' },
  key: { minWidth: 34, height: 40, paddingHorizontal: 5, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: colors.slate },
  keyText: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 19 },
});
