import { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View, type GestureResponderEvent, type ViewStyle } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useDsaT } from '@/i18n/dsa-strings';
import { colors, radii } from '@/theme/tokens';

export type ReorderItem = { key: string; label: string };

type Props = {
  items: ReorderItem[];
  onChange: (keys: string[]) => void;
  locked?: boolean;
  mono?: boolean;
  /** Lets the parent pause scrolling during a drag. */
  onDragging?: (dragging: boolean) => void;
};

type Drag = { from: number; to: number; dy: number; rowHeight: number };

const GAP = 6;
const webHandle = Platform.OS === 'web' ? ({ touchAction: 'none', cursor: 'grab', userSelect: 'none' } as unknown as ViewStyle) : null;

export function moved<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Reorders by dragging a handle, by tapping two rows, or with a screen reader's actions. */
export function ReorderList({ items, onChange, locked, mono, onDragging }: Props) {
  const t = useDsaT();
  const heights = useRef<number[]>([]);
  const startY = useRef(0);
  const live = useRef<Drag | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const keys = items.map((item) => item.key);

  const targetFor = (from: number, dy: number) => {
    let to = from;
    let travelled = 0;
    if (dy > 0) {
      for (let i = from + 1; i < items.length; i += 1) {
        const height = (heights.current[i] ?? 44) + GAP;
        if (dy < travelled + height / 2) break;
        travelled += height;
        to = i;
      }
    } else {
      for (let i = from - 1; i >= 0; i -= 1) {
        const height = (heights.current[i] ?? 44) + GAP;
        if (-dy < travelled + height / 2) break;
        travelled += height;
        to = i;
      }
    }
    return to;
  };

  const begin = (index: number, event: GestureResponderEvent) => {
    startY.current = event.nativeEvent.pageY;
    const next = { from: index, to: index, dy: 0, rowHeight: (heights.current[index] ?? 44) + GAP };
    live.current = next;
    setDrag(next);
    setSelected(null);
    onDragging?.(true);
  };

  const move = (event: GestureResponderEvent) => {
    const current = live.current;
    if (!current) return;
    const dy = event.nativeEvent.pageY - startY.current;
    const next = { ...current, dy, to: targetFor(current.from, dy) };
    live.current = next;
    setDrag(next);
  };

  const end = (commit: boolean) => {
    const current = live.current;
    live.current = null;
    setDrag(null);
    onDragging?.(false);
    if (commit && current && current.from !== current.to) onChange(moved(keys, current.from, current.to));
  };

  const tapRow = (index: number) => {
    if (selected === null) {
      setSelected(index);
      return;
    }
    if (selected !== index) {
      const next = [...keys];
      [next[selected], next[index]] = [next[index], next[selected]];
      onChange(next);
    }
    setSelected(null);
  };

  const shiftFor = (index: number) => {
    if (!drag) return 0;
    if (index === drag.from) return drag.dy;
    if (drag.from < index && index <= drag.to) return -drag.rowHeight;
    if (drag.to <= index && index < drag.from) return drag.rowHeight;
    return 0;
  };

  return (
    <View style={styles.list}>
      {items.map((item, index) => {
        const dragging = drag?.from === index;
        const isSelected = selected === index;
        return (
          <View
            key={item.key}
            onLayout={(event) => {
              heights.current[index] = event.nativeEvent.layout.height;
            }}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={`${index + 1}: ${item.label.trim()}`}
            accessibilityActions={locked ? [] : [{ name: 'moveUp', label: t('moveUp') }, { name: 'moveDown', label: t('moveDown') }]}
            onAccessibilityAction={(event) => {
              const to = index + (event.nativeEvent.actionName === 'moveUp' ? -1 : 1);
              if (to >= 0 && to < keys.length) onChange(moved(keys, index, to));
            }}
            style={[
              styles.row,
              isSelected && styles.rowSelected,
              dragging && styles.rowDragging,
              { transform: [{ translateY: shiftFor(index) }], zIndex: dragging ? 5 : 1 },
            ]}>
            <Pressable disabled={locked} onPress={() => tapRow(index)} style={styles.body} accessibilityElementsHidden importantForAccessibility="no">
              <Txt variant={mono ? 'mono' : 'h3'} color={colors.white} style={styles.text}>{item.label}</Txt>
            </Pressable>
            {!locked && (
              <View
                testID={`reorder-handle-${index}`}
                accessibilityElementsHidden
                importantForAccessibility="no"
                onStartShouldSetResponder={() => true}
                onMoveShouldSetResponder={() => true}
                onResponderTerminationRequest={() => false}
                onResponderGrant={(event) => begin(index, event)}
                onResponderMove={move}
                onResponderRelease={() => end(true)}
                onResponderTerminate={() => end(false)}
                style={[styles.handle, webHandle]}>
                <Icon name="list" size={18} color={colors.subtle} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: GAP },
  row: { flexDirection: 'row', alignItems: 'stretch', minHeight: 44, borderRadius: radii.sm, backgroundColor: colors.charcoal, overflow: 'hidden' },
  rowSelected: { backgroundColor: colors.violetDeep },
  rowDragging: { backgroundColor: colors.slate, opacity: 0.96, shadowColor: colors.night, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 8 },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 9 },
  text: { flexShrink: 1 },
  handle: { width: 48, alignItems: 'center', justifyContent: 'center' },
});
