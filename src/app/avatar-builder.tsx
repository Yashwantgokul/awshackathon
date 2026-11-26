import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AvatarView } from '@/avatar/avatar-view';
import { randomSeed, resolvedParts, type AvatarConfig } from '@/avatar/render';
import { avatarStyles, backgroundSwatches, styleOrder, variantsOf, type AvatarStyleId } from '@/avatar/styles';
import { Sparkles } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

type Tab = 'style' | 'colors' | 'background' | `part:${string}`;

function Swatch({ hex, selected, onPress }: { hex: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`Colour ${hex}`}
      onPress={onPress}
      style={[styles.swatchRing, selected && { borderColor: colors.ink }]}>
      <View style={[styles.swatch, { backgroundColor: `#${hex}` }]}>
        {selected && <Icon name="check" size={14} color={hex === '000000' || hex === '222226' ? colors.white : colors.ink} strokeWidth={3} />}
      </View>
    </Pressable>
  );
}

/** Full avatar customiser: art style, every face part, colours and background. */
export default function AvatarBuilderScreen() {
  const { width } = useWindowDimensions();
  // Four options per row, filling the content width (capped for tablets and web).
  const cell = Math.floor((Math.min(width, 520) - space.gutter * 2 - 8 * 3) / 4);
  const { state, actions } = useAppStore();
  const [draft, setDraft] = useState<AvatarConfig>(state.profile.avatar);
  const [tab, setTab] = useState<Tab>('style');
  const style = avatarStyles[draft.style];
  const current = useMemo(() => resolvedParts(draft), [draft]);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'style', label: 'Style' },
    ...style.parts.map((p) => ({ id: `part:${p.key}` as Tab, label: p.label })),
    ...(style.colors.length ? [{ id: 'colors' as Tab, label: 'Colours' }] : []),
    { id: 'background', label: 'Background' },
  ];

  const setPart = (key: string, value: string) => setDraft((d) => ({ ...d, parts: { ...d.parts, [key]: value } }));
  const setColor = (key: string, hex: string) => setDraft((d) => ({ ...d, colors: { ...d.colors, [key]: hex } }));
  const switchStyle = (id: AvatarStyleId) => {
    setDraft((d) => (d.style === id ? d : { style: id, seed: d.seed, bg: d.bg, parts: {}, colors: {} }));
  };
  const shuffle = () => setDraft((d) => ({ ...d, seed: randomSeed(), parts: {}, colors: {} }));

  const save = () => {
    actions.updateProfile({ avatar: draft });
    goBack('/profile');
  };

  const activePart = tab.startsWith('part:') ? style.parts.find((p) => p.key === tab.slice(5)) : undefined;

  return (
    <Screen footer={<Button label="Save avatar" icon="check" onPress={save} />}>
      <ScreenHeader fallback="/profile" title="Your avatar" right={<View style={{ width: 46 }} />} />

      <View style={styles.body}>
        <View style={[styles.stage, { backgroundColor: `#${draft.bg}` }]}>
          <Sparkles width={340} height={220} />
          <AvatarView config={draft} size={156} label="Avatar preview" />
          <View style={styles.stageActions}>
            <Pressable accessibilityRole="button" onPress={shuffle} style={styles.stageBtn}>
              <Icon name="refresh" size={16} color={colors.white} />
              <Txt variant="label" color={colors.white}>
                Shuffle
              </Txt>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setDraft(state.profile.avatar)}
              style={[styles.stageBtn, { backgroundColor: 'rgba(30,30,34,0.35)' }]}>
              <Txt variant="label" color={colors.white}>
                Reset
              </Txt>
            </Pressable>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {tabs.map((t) => {
            const on = t.id === tab;
            return (
              <Pressable
                key={t.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => setTab(t.id)}
                style={[styles.tab, on && { backgroundColor: colors.charcoal }]}>
                <Txt variant="label" color={on ? colors.white : colors.ink} style={{ fontSize: 12.5 }}>
                  {t.label}
                </Txt>
              </Pressable>
            );
          })}
        </ScrollView>

        {tab === 'style' && (
          <View style={styles.styleRow}>
            {styleOrder.map((id) => {
              const on = draft.style === id;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => switchStyle(id)}
                  style={[styles.styleCard, on && styles.selected]}>
                  <AvatarView config={{ style: id, seed: draft.seed, bg: draft.bg, parts: {}, colors: {} }} size={76} />
                  <Txt variant="label">{avatarStyles[id].label}</Txt>
                </Pressable>
              );
            })}
          </View>
        )}

        {activePart && (
          <View style={styles.grid}>
            {[...(activePart.optional ? ['none'] : []), ...variantsOf(style, activePart.key)].map((v) => {
              const on = current[activePart.key] === v;
              return (
                <Pressable
                  key={v}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${activePart.label} ${v}`}
                  onPress={() => setPart(activePart.key, v)}
                  style={[styles.cell, { width: cell, height: cell }, on && styles.selected]}>
                  {v === 'none' ? (
                    <View style={styles.none}>
                      <Icon name="close" size={20} color={colors.muted} />
                      <Txt variant="small" color={colors.muted}>
                        None
                      </Txt>
                    </View>
                  ) : (
                    <AvatarView config={{ ...draft, parts: { ...draft.parts, [activePart.key]: v } }} size={cell - 18} rounded={false} />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        {tab === 'colors' && (
          <View style={{ gap: space.lg }}>
            {style.colors.map((c) => (
              <View key={c.key} style={{ gap: 8 }}>
                <Txt variant="label" color={colors.muted}>
                  {c.label}
                </Txt>
                <View style={styles.swatches}>
                  {c.palette.map((hex) => (
                    <Swatch key={hex} hex={hex} selected={current[c.key] === hex} onPress={() => setColor(c.key, hex)} />
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {tab === 'background' && (
          <View style={styles.swatches}>
            {backgroundSwatches.map((hex) => (
              <Swatch key={hex} hex={hex} selected={draft.bg === hex} onPress={() => setDraft((d) => ({ ...d, bg: hex }))} />
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  stage: { height: 230, borderRadius: radii.xxl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  stageActions: { position: 'absolute', right: 12, bottom: 12, flexDirection: 'row', gap: 6 },
  stageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: colors.charcoal,
  },
  tabs: { gap: 6 },
  tab: { height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: colors.surface, justifyContent: 'center' },
  styleRow: { flexDirection: 'row', gap: 10 },
  styleCard: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: { borderColor: colors.orange, backgroundColor: colors.peach },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: {
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  none: { alignItems: 'center', gap: 2 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatchRing: { padding: 3, borderRadius: 24, borderWidth: 2, borderColor: 'transparent' },
  swatch: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.hairline,
  },
});
