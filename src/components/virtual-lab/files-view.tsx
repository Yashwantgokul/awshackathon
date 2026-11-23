import { useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, TextInput, View, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { labSessionService } from '@/services';
import { displayPath, HOME, listDir, parentOf } from '@/services/mock/labService';
import { colors, fonts, radii, space } from '@/theme/tokens';
import type { FileSystem, FsEntryType } from '@/types/lab';
import { PREVIEW_BYTES } from '@/utils/text-file';

type Preview =
  | { status: 'loading' }
  | { status: 'ready'; text: string; truncated: boolean }
  | { status: 'error'; message: string };

type Props = {
  fs: FileSystem;
  onChange: (fs: FileSystem) => void;
  onNotice: (text: string) => void;
};

const itemCount = (n: number) => (n === 0 ? 'Empty' : n === 1 ? '1 item' : `${n} items`);

/** Touch-first file manager over the practice computer's files. */
export function FilesView({ fs, onChange, onNotice }: Props) {
  const insets = useSafeAreaInsets();
  const [dir, setDir] = useState(HOME);
  const [creating, setCreating] = useState<FsEntryType | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const entries = listDir(fs, dir);
  const crumbs = displayPath(dir).split('/').filter(Boolean);

  const [saving, setSaving] = useState(false);
  const [viewing, setViewing] = useState<{ name: string; path: string } | null>(null);
  const [preview, setPreview] = useState<Preview>({ status: 'loading' });
  // Only the latest open request may update the sheet, so a slow reply can't show the wrong file.
  const openId = useRef(0);

  const openFile = async (name: string, path: string) => {
    const id = (openId.current += 1);
    setViewing({ name, path });
    setPreview({ status: 'loading' });
    const result = await labSessionService.readFile(path);
    if (id !== openId.current) return;
    setPreview('error' in result ? { status: 'error', message: result.error } : { status: 'ready', ...result });
  };
  const closeFile = () => {
    openId.current += 1;
    setViewing(null);
  };
  const create = async () => {
    if (!creating || saving) return;
    setSaving(true);
    const result = await labSessionService.createEntry(fs, dir, name.trim(), creating);
    setSaving(false);
    if (result.error) return setError(result.error);
    onChange(result.fs);
    onNotice(`${creating === 'dir' ? 'Folder' : 'File'} "${name.trim()}" created`);
    close();
  };
  const close = () => {
    setCreating(null);
    setName('');
    setError(null);
  };

  return (
    <View style={styles.root}>
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Up one folder"
          disabled={dir === '/'}
          onPress={() => setDir(parentOf(dir))}
          style={[styles.up, dir === '/' && { opacity: 0.4 }]}>
          <Icon name="arrowLeft" size={18} color={colors.white} />
        </Pressable>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.crumbs}>
          {crumbs.map((c, i) => (
            <View key={`${c}-${i}`} style={styles.crumbRow}>
              {i > 0 && <Icon name="chevronRight" size={12} color={colors.subtle} />}
              <Txt variant="label" color={i === crumbs.length - 1 ? colors.white : colors.subtle}>
                {c === '~' ? 'Home' : c}
              </Txt>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={() => setCreating('dir')} style={[styles.action, { backgroundColor: colors.orange }]}>
          <Icon name="folderPlus" size={18} color={colors.ink} />
          <Txt variant="label">New folder</Txt>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setCreating('file')} style={[styles.action, { backgroundColor: colors.slate }]}>
          <Icon name="file" size={18} color={colors.white} />
          <Txt variant="label" color={colors.white}>
            New file
          </Txt>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {entries.length === 0 && (
          <View style={styles.empty}>
            <Icon name="folder" size={28} color={colors.subtle} />
            <Txt variant="small" color={colors.subtle}>
              This folder is empty
            </Txt>
          </View>
        )}
        {entries.map((e) => (
          <Pressable
            key={e.path}
            accessibilityRole="button"
            accessibilityLabel={`${e.type === 'dir' ? 'Folder' : 'File'} ${e.name}`}
            onPress={() => (e.type === 'dir' ? setDir(e.path) : void openFile(e.name, e.path))}
            style={({ pressed }) => [styles.item, pressed && { backgroundColor: colors.slate }]}>
            <View style={[styles.itemIcon, { backgroundColor: e.type === 'dir' ? '#4A3A22' : colors.slate }]}>
              <Icon name={e.type === 'dir' ? 'folder' : 'file'} size={24} color={e.type === 'dir' ? colors.yellow : colors.lilacLine} />
            </View>
            <Txt variant="label" color={colors.white} numberOfLines={1} style={{ maxWidth: '100%' }}>
              {e.name}
            </Txt>
            <Txt variant="small" color={colors.subtle} style={{ fontSize: 11 }}>
              {e.type === 'dir' ? itemCount(listDir(fs, e.path).length) : 'Tap to read'}
            </Txt>
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={creating !== null} transparent animationType="fade" onRequestClose={close}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Dismiss" />
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
            <View style={styles.grabber} />
            <Txt variant="h2">{creating === 'dir' ? 'New folder' : 'New file'}</Txt>
            <Txt variant="small" color={colors.muted}>
              Inside {displayPath(dir)}
            </Txt>
            <TextInput
              autoFocus
              value={name}
              onChangeText={(t) => {
                setName(t);
                setError(null);
              }}
              placeholder={creating === 'dir' ? 'MyFirstLab' : 'notes.txt'}
              placeholderTextColor={colors.subtle}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={() => void create()}
              style={[styles.input, error && { borderColor: colors.red }]}
              accessibilityLabel={creating === 'dir' ? 'Folder name' : 'File name'}
            />
            {error && (
              <Txt variant="small" color={colors.red}>
                {error}
              </Txt>
            )}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: space.sm }}>
              <Button label="Cancel" variant="secondary" onPress={close} style={{ flex: 1 }} />
              <Button label="Create" onPress={() => void create()} disabled={!name.trim()} loading={saving} style={{ flex: 1 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={viewing !== null} transparent animationType="fade" onRequestClose={closeFile}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeFile} accessibilityLabel="Dismiss" />
          <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
            <View style={styles.grabber} />
            <Txt variant="h2" numberOfLines={1}>
              {viewing?.name}
            </Txt>
            <Txt variant="small" color={colors.muted} numberOfLines={1}>
              {viewing ? displayPath(viewing.path) : ''}
            </Txt>
            <View style={styles.reader}>
              {preview.status === 'loading' ? (
                <View style={styles.readerCenter}>
                  <ActivityIndicator color={colors.violet} />
                </View>
              ) : preview.status === 'error' ? (
                <View style={styles.readerCenter}>
                  <Icon name="file" size={26} color={colors.muted} />
                  <Txt variant="body" color={colors.muted} align="center">
                    {preview.message}
                  </Txt>
                </View>
              ) : preview.text === '' ? (
                <View style={styles.readerCenter}>
                  <Icon name="file" size={26} color={colors.muted} />
                  <Txt variant="body" color={colors.muted} align="center">
                    This file is empty.
                  </Txt>
                </View>
              ) : (
                <ScrollView contentContainerStyle={{ padding: 14 }} showsVerticalScrollIndicator>
                  <Txt variant="mono" selectable style={{ fontSize: 13, lineHeight: 19 }}>
                    {preview.text}
                  </Txt>
                  {preview.truncated && (
                    <Txt variant="small" color={colors.muted} style={{ marginTop: 12 }}>
                      Showing the first {Math.round(PREVIEW_BYTES / 1000)} KB of this file.
                    </Txt>
                  )}
                </ScrollView>
              )}
            </View>
            <Button label="Close" variant="secondary" onPress={closeFile} style={{ marginTop: space.sm }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.graphite },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  up: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.slate, alignItems: 'center', justifyContent: 'center' },
  crumbs: { alignItems: 'center', gap: 6 },
  crumbRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingBottom: 8 },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 44, borderRadius: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8, gap: 8 },
  item: {
    width: '31.5%',
    flexGrow: 1,
    maxWidth: '33%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: 18,
  },
  itemIcon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', paddingVertical: 40, gap: 8 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,15,0.55)' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: space.xl,
    gap: space.sm,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.hairline, marginBottom: space.sm },
  reader: {
    height: 280,
    marginTop: space.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  readerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: space.lg },
  input: {
    height: 54,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.hairline,
    paddingHorizontal: 16,
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.ink,
    marginTop: space.sm,
  },
});
