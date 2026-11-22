import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { huntService } from '@/services';
import { colors, space } from '@/theme/tokens';
import type { HuntLineKind, HuntSession, HuntUnlock } from '@/types/hunt';

type DisplayLine = { id: number; kind: HuntLineKind | 'input'; text: string; cwd?: string };

type Props = {
  session: HuntSession;
  chips: string[];
  hintsUsed: number;
  onUnlock: (unlock: HuntUnlock) => void;
};

let lineId = 0;
const nextId = () => {
  lineId += 1;
  return lineId;
};

const welcome = (sandbox: HuntSession['sandbox']): DisplayLine[] => [
  {
    id: nextId(),
    kind: 'system',
    text: sandbox === 'container' ? 'Kurinji · real Linux container · safe to explore' : 'Kurinji practice shell · simulated, safe to explore',
  },
  { id: nextId(), kind: 'system', text: 'Type help for commands. Open the door with: unlock KEY' },
];

const lineColor = (kind: HuntLineKind) => (kind === 'error' ? '#FF8A7F' : kind === 'system' ? colors.yellow : '#E7E6EE');

/** Mobile terminal: tap chips to build commands and pipe answers straight into unlock. */
export function HuntTerminal({ session, chips, hintsUsed, onUnlock }: Props) {
  const [lines, setLines] = useState<DisplayLine[]>(() => welcome(session.sandbox));
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState(session.cwd);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const field = useRef<ComponentRef<typeof TextInput>>(null);

  const run = async () => {
    const command = input.trim();
    if (!command || busy) return;
    const echo: DisplayLine = { id: nextId(), kind: 'input', text: command, cwd };
    setBusy(true);
    setInput('');
    setHistory((h) => [command, ...h.filter((c) => c !== command)].slice(0, 20));
    try {
      const result = await huntService.runCommand(session.id, command, hintsUsed);
      const output = result.lines.map((l) => ({ id: nextId(), ...l }));
      setLines((prev) => (result.clear ? [] : [...prev, echo, ...output]));
      setCwd(result.cwd);
      if (result.unlocked) onUnlock(result.unlocked);
    } catch (e) {
      const text = e instanceof Error ? e.message : 'Something went wrong. Try again.';
      setLines((prev) => [...prev, echo, { id: nextId(), kind: 'error', text }]);
    } finally {
      setBusy(false);
    }
  };

  const applyChip = (chip: string) => {
    setInput((current) => (chip.startsWith('|') ? `${current.trimEnd()} ${chip} ` : chip));
    field.current?.focus();
  };

  const allChips = ['| unlock', ...chips, 'help', 'ls -a', 'cd ..'].filter((chip, i, list) => list.indexOf(chip) === i);

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={styles.output}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
        keyboardShouldPersistTaps="handled">
        {lines.map((line) =>
          line.kind === 'input' ? (
            <Txt key={line.id} variant="mono" color={colors.lavender} selectable style={styles.line}>
              {`student@kurinji:${line.cwd}$ `}
              <Txt variant="mono" color={colors.white} style={styles.line}>
                {line.text}
              </Txt>
            </Txt>
          ) : (
            <Txt key={line.id} variant="mono" selectable color={lineColor(line.kind)} style={styles.line}>
              {line.text || ' '}
            </Txt>
          ),
        )}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" contentContainerStyle={styles.chips} style={styles.chipBar}>
        {history[0] && (
          <Pressable accessibilityRole="button" accessibilityLabel="Repeat last command" onPress={() => setInput(history[0])} style={styles.chip}>
            <Icon name="refresh" size={13} color={colors.white} />
          </Pressable>
        )}
        {allChips.map((chip) => (
          <Pressable
            key={chip}
            accessibilityRole="button"
            accessibilityLabel={chip === '| unlock' ? 'Add pipe to unlock' : `Use command ${chip.trim()}`}
            onPress={() => applyChip(chip)}
            style={[styles.chip, chip === '| unlock' && styles.unlockChip]}>
            <Txt variant="mono" color={chip === '| unlock' ? colors.ink : colors.white} style={{ fontSize: 12 }}>
              {chip.trim()}
            </Txt>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.inputRow}>
        <Txt variant="mono" color={colors.lavender} style={styles.prompt} numberOfLines={1}>
          {cwd} $
        </Txt>
        <TextInput
          ref={field}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => void run()}
          placeholder="type a command"
          placeholderTextColor={colors.subtle}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="send"
          submitBehavior="submit"
          style={styles.input}
          accessibilityLabel="Terminal command"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Run command"
          accessibilityState={{ disabled: !input.trim() || busy }}
          disabled={!input.trim() || busy}
          onPress={() => void run()}
          style={[styles.run, (!input.trim() || busy) && { opacity: 0.5 }]}>
          <Txt variant="label" style={{ fontSize: 12.5 }}>
            Run
          </Txt>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  output: { padding: 14, gap: 2, flexGrow: 1 },
  line: { fontSize: 12.5, lineHeight: 18 },
  chipBar: { flexGrow: 0 },
  chips: { gap: 6, paddingHorizontal: 10, paddingVertical: 8 },
  chip: { height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: colors.slate, alignItems: 'center', justifyContent: 'center' },
  unlockChip: { backgroundColor: colors.yellow },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 14,
    paddingRight: 6,
    marginHorizontal: 10,
    marginBottom: space.sm,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.graphite,
  },
  prompt: { fontSize: 12, maxWidth: 90 },
  input: { flex: 1, minWidth: 0, height: '100%', color: colors.white, fontSize: 14, fontFamily: 'Menlo', outlineWidth: 0 },
  run: { height: 38, paddingHorizontal: 16, borderRadius: 19, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
});
