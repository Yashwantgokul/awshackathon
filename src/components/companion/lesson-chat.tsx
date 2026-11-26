import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/common/bits';
import { Txt } from '@/components/common/txt';
import { leadIns, sectionPrompts } from '@/data/companion';
import { useAppStore } from '@/state/app-store';
import { colors, radii } from '@/theme/tokens';
import type { LessonSection } from '@/types/lesson';

import { Byte } from './byte';

/** Splits a section into Byte's spoken line and the blocks that follow it. */
export function splitSection(section: LessonSection) {
  const [first, ...rest] = section.blocks;
  if (first?.type === 'text') return { line: first.body, blocks: rest };
  return { line: leadIns[first?.type ?? 'steps'] ?? leadIns.steps, blocks: section.blocks };
}

/**
 * The heart of the reading screen: the student asks, Byte answers.
 * Her line types out while her mouth moves; tap the bubble to skip ahead.
 */
export function LessonChat({ section, line }: { section: LessonSection; line: string }) {
  const { state } = useAppStore();
  const still = state.settings.reduceMotion;
  const prompt = section.ask
    ? { ask: section.ask, mood: sectionPrompts[section.heading]?.mood }
    : (sectionPrompts[section.heading] ?? { ask: `Can you explain "${section.heading}"?` });
  const [shown, setShown] = useState(still ? line.length : 0);
  const [enter] = useState(() => new Animated.Value(still ? 1 : 0));
  const typing = shown < line.length;

  useEffect(() => {
    if (still) return;
    Animated.timing(enter, { toValue: 1, duration: 380, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
  }, [enter, still]);

  // Typewriter: starts after the question has landed.
  useEffect(() => {
    if (still || shown >= line.length) return;
    const t = setTimeout(() => setShown((n) => Math.min(line.length, n + 2)), shown === 0 ? 650 : 22);
    return () => clearTimeout(t);
  }, [shown, line, still]);

  const pop = (from: number) => ({
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }],
  });

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.askRow, pop(12)]}>
        <View style={styles.askBubble}>
          <Txt variant="title" color={colors.white}>
            {prompt.ask}
          </Txt>
        </View>
        <Avatar name={state.profile.name} avatar={state.profile.avatar} size={44} />
      </Animated.View>

      <Animated.View style={[styles.stage, pop(24)]}>
        <View style={styles.buddy}>
          <Byte size={120} pose={typing ? 'point' : 'idle'} mood={typing ? 'happy' : (prompt.mood ?? 'happy')} talking={typing} />
          <View style={styles.name}>
            <Txt variant="label" color={colors.white} style={{ fontSize: 11 }}>
              Byte
            </Txt>
          </View>
        </View>
        <Pressable
          accessibilityRole="text"
          accessibilityLabel={line}
          onPress={() => setShown(line.length)}
          style={styles.answer}>
          <View style={styles.tail} />
          <Txt variant="body" style={{ fontSize: 16.5, lineHeight: 24 }}>
            {line.slice(0, shown)}
            {/* Reserve the full height so the layout doesn't jump while typing. */}
            <Txt variant="body" style={{ color: 'transparent', fontSize: 16.5, lineHeight: 24 }}>
              {line.slice(shown)}
            </Txt>
          </Txt>
          {typing && (
            <Txt variant="small" color={colors.subtle} style={{ marginTop: 6 }}>
              Tap to skip
            </Txt>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  askRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 8 },
  askBubble: {
    maxWidth: '78%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderBottomRightRadius: 6,
    backgroundColor: colors.charcoal,
  },
  stage: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
  buddy: { width: 104, alignItems: 'center', marginLeft: -6 },
  name: {
    marginTop: -12,
    paddingHorizontal: 10,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    backgroundColor: colors.violet,
  },
  answer: {
    flex: 1,
    marginTop: 10,
    padding: 16,
    borderRadius: radii.lg,
    borderTopLeftRadius: 6,
    backgroundColor: colors.lilacSoft,
  },
  tail: {
    position: 'absolute',
    left: -7,
    top: 14,
    width: 14,
    height: 14,
    backgroundColor: colors.lilacSoft,
    transform: [{ rotate: '45deg' }],
  },
});
