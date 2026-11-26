import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import type { CodeSnippetTemplate } from '@/data/code-snippets';
import { useCodeT } from '@/i18n/code-strings';
import { colors, fonts, radii, space } from '@/theme/tokens';

export type SheetAction = { icon: IconName; label: string; onPress: () => void };

type Props = {
  visible: boolean;
  snippets: CodeSnippetTemplate[];
  actions?: SheetAction[];
  onPick: (snippet: CodeSnippetTemplate) => void;
  onClose: () => void;
};

export function SnippetSheet({ visible, snippets, actions = [], onPick, onClose }: Props) {
  const t = useCodeT();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={t('close')} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
          <Txt variant="h2">{t('snippetsTitle')}</Txt>
          <Txt variant="small" color={colors.muted}>
            {t('snippetsBody')}
          </Txt>
          <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={styles.list}>
            {actions.map((action) => (
              <Pressable key={action.label} accessibilityRole="button" onPress={action.onPress} style={[styles.item, styles.action]}>
                <Icon name={action.icon} size={18} color={colors.orangeDeep} />
                <Txt variant="bodyStrong">{action.label}</Txt>
              </Pressable>
            ))}
            {snippets.map((snippet) => (
              <Pressable key={snippet.label} accessibilityRole="button" accessibilityLabel={snippet.label} onPress={() => onPick(snippet)} style={styles.item}>
                <Txt variant="bodyStrong">{snippet.label}</Txt>
                <Txt numberOfLines={1} color={colors.muted} style={styles.code}>
                  {snippet.text.replace('|', '').replace(/\n\s*/g, ' ')}
                </Txt>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,15,0.55)' },
  sheet: { gap: space.xs, padding: space.xl, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, backgroundColor: colors.white },
  list: { gap: 6, paddingTop: space.md },
  item: { gap: 2, minHeight: 52, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.md, backgroundColor: colors.surface },
  action: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 10, backgroundColor: colors.peach },
  code: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16 },
});
