import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { TerminalFrame } from '@/components/virtual-lab/terminal-frame';
import { Txt } from '@/components/common/txt';
import { labSessionService } from '@/services';
import { displayPath } from '@/services/mock/labService';
import { colors, space } from '@/theme/tokens';
import type { DesktopConnection, FileSystem, TerminalLine } from '@/types/lab';

type Props = {
  fs: FileSystem;
  cwd: string;
  onFs: (fs: FileSystem) => void;
  onCwd: (cwd: string) => void;
  suggestions: string[];
};

let lineId = 0;
const welcome = (): TerminalLine[] => [
  { id: (lineId += 1), kind: 'system', text: labSessionService.isSimulated ? 'Uptime practice terminal · simulated, safe to experiment' : 'Uptime terminal · real Linux computer, safe to experiment' },
  { id: (lineId += 1), kind: 'system', text: 'Type help to see the commands you can use.' },
];

/**
 * The terminal tab. A cloud computer gets a full interactive terminal (a real shell, so every Linux
 * command and program works). Other labs use the simple command box below.
 */
export function TerminalView(props: Props) {
  const [live, setLive] = useState<DesktopConnection | null>(null);
  const [state, setState] = useState<'loading' | 'live' | 'basic' | 'error'>(labSessionService.isSimulated ? 'basic' : 'loading');
  const [message, setMessage] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (labSessionService.isSimulated) return;
    let current = true;
    labSessionService
      .openTerminal()
      .then((connection) => {
        if (!current) return;
        setLive(connection);
        setState(connection ? 'live' : 'basic');
      })
      .catch((e: Error) => {
        if (!current) return;
        setMessage(e.message);
        setState('error');
      });
    return () => {
      current = false;
    };
  }, [attempt]);

  if (state === 'live' && live) return <TerminalFrame connection={live} />;
  if (state === 'basic') return <CommandTerminal {...props} />;
  return (
    <View style={styles.status}>
      {state === 'loading' ? (
        <ActivityIndicator color={colors.orange} />
      ) : (
        <>
          <Txt variant="bodyStrong" color={colors.white} align="center">
            {message}
          </Txt>
          <Button label="Try again" icon="refresh" variant="accent" size="md" onPress={() => {
              setState('loading');
              setAttempt((n) => n + 1);
            }} />
        </>
      )}
    </View>
  );
}

/** Practice shell for labs without a live terminal. Each command goes to the active lab service. */
function CommandTerminal({ fs, cwd, onFs, onCwd, suggestions }: Props) {
  const [lines, setLines] = useState<TerminalLine[]>(welcome);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const [typing, setTyping] = useState(false);
  // Leaves the keyboard so the Desktop / Files / Task tabs below are reachable again.
  const hideKeyboard = () => {
    field.current?.blur();
    Keyboard.dismiss();
  };

  const run = async (raw: string) => {
    if (busy) return;
    const command = raw.trim();
    const echo: TerminalLine = { id: (lineId += 1), kind: 'input', text: command, cwd };
    setBusy(true);
    setInput('');
    if (command) setHistory((h) => [command, ...h].slice(0, 20));
    try {
      const result = await labSessionService.runCommand(command, fs, cwd);
      setLines((prev) =>
        result.clear
          ? []
          : [...prev, echo, ...result.lines.map((l) => ({ id: (lineId += 1), ...l }))],
      );
      if (result.fs !== fs) onFs(result.fs);
      if (result.cwd !== cwd) onCwd(result.cwd);
    } finally {
      setBusy(false);
      requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: true }));
    }
  };

  const prompt = (path: string) => `student@uptime:${displayPath(path)}$`;

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={styles.output}
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag">
        <Pressable onPress={() => (typing ? hideKeyboard() : field.current?.focus())} accessible={false}>
          {lines.map((line) =>
            line.kind === 'input' ? (
              <Txt key={line.id} variant="mono" color={colors.lavender} selectable>
                {prompt(line.cwd ?? cwd)} <Txt variant="mono" color={colors.white}>{line.text}</Txt>
              </Txt>
            ) : (
              <Txt
                key={line.id}
                variant="mono"
                selectable
                color={line.kind === 'error' ? '#FF8A7F' : line.kind === 'system' ? colors.subtle : '#E7E6EE'}>
                {line.text}
              </Txt>
            ),
          )}
        </Pressable>
      </ScrollView>

      <ScrollView
        horizontal
        style={{ flexGrow: 0 }}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={styles.chips}>
        {history[0] && (
          <Pressable accessibilityRole="button" accessibilityLabel="Repeat last command" onPress={() => setInput(history[0])} style={styles.chip}>
            <Icon name="refresh" size={13} color={colors.white} />
          </Pressable>
        )}
        {suggestions.map((s) => (
          <Pressable key={s} accessibilityRole="button" onPress={() => setInput(s)} style={styles.chip}>
            <Txt variant="mono" color={colors.white} style={{ fontSize: 12 }}>
              {s}
            </Txt>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.inputRow}>
        <Txt variant="mono" color={colors.lavender} style={{ fontSize: 12 }} numberOfLines={1}>
          {displayPath(cwd)} $
        </Txt>
        <TextInput
          ref={field}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => void run(input)}
          placeholder="type a command"
          placeholderTextColor={colors.subtle}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="send"
          blurOnSubmit={false}
          onFocus={() => setTyping(true)}
          onBlur={() => setTyping(false)}
          style={styles.input}
          accessibilityLabel="Terminal command"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Run command"
          accessibilityState={{ disabled: busy, busy }}
          disabled={busy}
          onPress={() => void run(input)}
          style={[styles.run, (!input.trim() || busy) && { opacity: 0.5 }]}>
          <Txt variant="label" style={{ fontSize: 12.5 }}>
            {busy ? '…' : 'Run'}
          </Txt>
        </Pressable>
        {typing && (
          <Pressable accessibilityRole="button" accessibilityLabel="Hide keyboard" onPress={hideKeyboard} style={styles.hide}>
            <Icon name="chevronDown" size={18} color={colors.white} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  status: { flex: 1, backgroundColor: colors.night, alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xl },
  hide: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.graphite, alignItems: 'center', justifyContent: 'center' },
  root: { flex: 1, backgroundColor: colors.night },
  output: { padding: 14, gap: 2, flexGrow: 1 },
  chips: { gap: 6, paddingHorizontal: 10, paddingVertical: 8 },
  chip: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  input: {
    flex: 1,
    height: '100%',
    color: colors.white,
    fontSize: 14,
    fontFamily: 'Menlo',
    outlineWidth: 0,
  },
  run: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
