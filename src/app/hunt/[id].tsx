import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { Coin, StatIcon } from '@/components/game/game-icon';
import { HuntTerminal } from '@/components/hunt/hunt-terminal';
import { StartingCard } from '@/components/hunt/starting-card';
import { useResource } from '@/hooks/use-resource';
import { huntService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { HuntLevel, HuntSession, HuntUnlock } from '@/types/hunt';
import type { LanguageCode } from '@/types/user';

type Phase = 'brief' | 'play' | 'cleared';

const copy = {
  en: {
    room: 'ROOM',
    goal: 'YOUR GOAL',
    teaches: 'You will use',
    enter: 'Enter the room',
    opening: 'Opening…',
    starting: 'Starting your Linux computer',
    startingLines: ['Getting a real computer ready, just for you.', 'Setting up the room and hiding the key.', 'Almost there. The first start takes about a minute.'] as [string, string, string],
    hints: 'Hints',
    hintCost: 'Each hint lowers this room\'s XP by 15%.',
    replayHint: 'This is a replay, so hints are free.',
    showHint: 'Show hint',
    noMore: 'That was the last hint.',
    close: 'Back to the terminal',
    unlocked: 'Room unlocked!',
    wokeUp: 'You woke up Kurinji!',
    finalBody: 'Every door is open. You solved all ten rooms with Linux commands.',
    learned: 'What you learned',
    solution: 'One way to solve it',
    replay: 'Replay, so no new XP this time.',
    next: 'Next room',
    trail: 'Back to the rooms',
    lockedTitle: 'This room is locked',
    lockedBody: 'Clear the room before it to get in.',
    openError: 'Could not open this room. Try again.',
  },
  ta: {
    room: 'அறை',
    goal: 'உங்கள் இலக்கு',
    teaches: 'பயன்படுத்தும் கட்டளைகள்',
    enter: 'அறைக்குள் செல்லவும்',
    opening: 'திறக்கிறது…',
    starting: 'உங்கள் லினக்ஸ் கணினி தொடங்குகிறது',
    startingLines: ['உங்களுக்காக உண்மையான கணினியைத் தயார் செய்கிறோம்.', 'அறையை அமைத்து சாவியை மறைக்கிறோம்.', 'கிட்டத்தட்ட முடிந்தது. முதல் முறை சுமார் ஒரு நிமிடம் ஆகும்.'] as [string, string, string],
    hints: 'குறிப்புகள்',
    hintCost: 'ஒவ்வொரு குறிப்பும் இந்த அறையின் XP-ஐ 15% குறைக்கும்.',
    replayHint: 'இது மறுமுயற்சி, எனவே குறிப்புகள் இலவசம்.',
    showHint: 'குறிப்பைக் காட்டு',
    noMore: 'இதுவே கடைசிக் குறிப்பு.',
    close: 'டெர்மினலுக்குத் திரும்பு',
    unlocked: 'அறை திறந்தது!',
    wokeUp: 'குறிஞ்சியை எழுப்பிவிட்டீர்கள்!',
    finalBody: 'எல்லாக் கதவுகளும் திறந்தன. பத்து அறைகளையும் லினக்ஸ் கட்டளைகளால் முடித்தீர்கள்.',
    learned: 'நீங்கள் கற்றது',
    solution: 'தீர்க்க ஒரு வழி',
    replay: 'இது மறுமுயற்சி, எனவே புதிய XP இல்லை.',
    next: 'அடுத்த அறை',
    trail: 'அறைகளுக்குத் திரும்பு',
    lockedTitle: 'இந்த அறை பூட்டப்பட்டுள்ளது',
    lockedBody: 'உள்ளே செல்ல முந்தைய அறையை முடிக்கவும்.',
    openError: 'இந்த அறையைத் திறக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  },
};

export default function HuntRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useAppStore();
  const { data: levels, loading } = useResource(() => huntService.listLevels(), []);
  const text = copy[state.language];

  if (loading && !levels) {
    return (
      <Screen>
        <ScreenHeader fallback="/hunt" />
        <View style={{ height: space.lg }} />
        <LoadingBlocks />
      </Screen>
    );
  }

  const index = levels?.findIndex((l) => l.id === id) ?? -1;
  const level = levels?.[index];
  if (!levels || !level) {
    return (
      <Screen>
        <ScreenHeader fallback="/hunt" />
        <EmptyState icon="lock" title="Room not found" body="This room is not available right now." action={text.trail} onAction={() => router.replace('/hunt')} />
      </Screen>
    );
  }

  const previous = levels[index - 1];
  if (previous && !state.hunt.cleared[previous.id] && !state.hunt.cleared[level.id]) {
    return (
      <Screen>
        <ScreenHeader fallback="/hunt" />
        <EmptyState icon="lock" title={text.lockedTitle} body={text.lockedBody} action={text.trail} onAction={() => router.replace('/hunt')} />
      </Screen>
    );
  }

  return <HuntRoom key={level.id} level={level} next={levels[index + 1] ?? null} />;
}

function HuntRoom({ level, next }: { level: HuntLevel; next: HuntLevel | null }) {
  const insets = useSafeAreaInsets();
  const { state, actions } = useAppStore();
  const lang = state.language;
  const text = copy[lang];
  const [phase, setPhase] = useState<Phase>('brief');
  const [session, setSession] = useState<HuntSession | null>(null);
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [hintLang, setHintLang] = useState<LanguageCode>(lang);
  const [outcome, setOutcome] = useState<HuntUnlock | null>(null);
  // Fixed on entry, so saving this clear doesn't turn the result into a replay.
  const [firstClear] = useState(() => !state.hunt.cleared[level.id]);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!session) return;
    return () => {
      void huntService.closeLevel(session.id);
    };
  }, [session]);

  const enter = async () => {
    setOpening(true);
    setOpenError(false);
    try {
      const opened = await huntService.openLevel(level.id, state.hunt.studentKey);
      startedAt.current = Date.now();
      setSession(opened);
      setPhase('play');
    } catch {
      setOpenError(true);
    } finally {
      setOpening(false);
    }
  };

  const unlocked = (unlock: HuntUnlock) => {
    setOutcome(unlock);
    setHintsOpen(false);
    if (firstClear) {
      actions.completeHuntLevel({
        levelId: level.id,
        room: level.room.en,
        xp: unlock.xp,
        coins: unlock.coins,
        hintsUsed,
        minutes: Math.max(1, Math.ceil((Date.now() - startedAt.current) / 60000)),
      });
    }
    setPhase('cleared');
  };

  if (phase === 'cleared' && outcome) {
    return (
      <Screen
        footer={
          <>
            {next && (
              <Button
                label={text.next}
                iconRight="arrowRight"
                variant="accent"
                onPress={() => router.replace({ pathname: '/hunt/[id]', params: { id: next.id } })}
              />
            )}
            <Button label={text.trail} variant={next ? 'secondary' : 'primary'} size={next ? 'md' : 'lg'} onPress={() => goBack('/hunt')} />
          </>
        }>
        <View style={styles.page}>
          <View style={styles.clearedHero}>
            <Byte size={128} pose="cheer" mood="excited" />
            <Txt variant="kicker" color={colors.orangeSoft}>
              {text.room} {level.number}
            </Txt>
            <Txt variant="h1" color={colors.white} align="center">
              {next ? text.unlocked : text.wokeUp}
            </Txt>
            {!next && (
              <Txt variant="body" color="#D8D7DE" align="center">
                {text.finalBody}
              </Txt>
            )}
          </View>

          {firstClear ? (
            <View style={styles.rewards}>
              <View style={styles.reward}>
                <StatIcon name="xp" size={22} />
                <Txt variant="title">+{outcome.xp} XP</Txt>
              </View>
              <View style={styles.reward}>
                <Coin size={22} />
                <Txt variant="title">+{outcome.coins}</Txt>
              </View>
            </View>
          ) : (
            <View style={styles.replay}>
              <Icon name="info" size={17} color={colors.violetDeep} />
              <Txt variant="small" style={{ flex: 1 }}>
                {text.replay}
              </Txt>
            </View>
          )}

          <View style={styles.block}>
            <Txt variant="h3">{text.learned}</Txt>
            <Txt variant="body">{outcome.learned[lang]}</Txt>
          </View>

          <View style={{ gap: space.sm }}>
            <Txt variant="h3">{text.solution}</Txt>
            <View style={styles.code}>
              {outcome.solution.map((line) => (
                <Txt key={line} variant="mono" color="#7FD9A6" selectable style={{ fontSize: 12.5, lineHeight: 19 }}>
                  $ {line}
                </Txt>
              ))}
            </View>
          </View>
        </View>
      </Screen>
    );
  }

  if (phase === 'play' && session) {
    return (
      <Screen background={colors.night} statusBar="light" scroll={false} contentStyle={{ paddingBottom: Math.max(insets.bottom, space.sm) }}>
        <View style={styles.playHead}>
          <Pressable accessibilityRole="button" accessibilityLabel="Leave room" onPress={() => goBack('/hunt')} style={styles.headBtn}>
            <Icon name="close" size={18} color={colors.white} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Txt variant="kicker" color={colors.orangeSoft}>
              {text.room} {level.number}
            </Txt>
            <Txt variant="title" color={colors.white} numberOfLines={1}>
              {level.room[lang]}
            </Txt>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`${text.hints}, ${hintsUsed} of 3 used`} onPress={() => setHintsOpen(true)} style={styles.hintBtn}>
            <Icon name="help" size={16} color={colors.ink} />
            <Txt variant="label">{hintsUsed}/3</Txt>
          </Pressable>
        </View>
        <View style={styles.goalBar}>
          <Icon name="target" size={15} color={colors.orange} />
          <Txt variant="small" color={colors.white} style={{ flex: 1 }}>
            {level.goal[lang]}
          </Txt>
        </View>

        <HuntTerminal session={session} chips={level.chips} hintsUsed={hintsUsed} onUnlock={unlocked} />

        <Modal visible={hintsOpen} transparent animationType="fade" onRequestClose={() => setHintsOpen(false)}>
          <View style={styles.backdrop}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setHintsOpen(false)} accessibilityLabel={text.close} />
            <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.lg) + space.sm }]}>
              <View style={styles.sheetHead}>
                <Byte size={72} pose="idle" mood="thinking" />
                <Txt variant="h2" style={{ flex: 1 }}>
                  {copy[hintLang].hints}
                </Txt>
                <View style={styles.langSwitch} accessibilityRole="radiogroup" accessibilityLabel="Hint language">
                  {(['en', 'ta'] as const).map((code) => (
                    <Pressable
                      key={code}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: hintLang === code }}
                      accessibilityLabel={code === 'en' ? 'English' : 'Tamil'}
                      onPress={() => setHintLang(code)}
                      style={[styles.langOption, hintLang === code && styles.langOn]}>
                      <Txt variant="label" color={hintLang === code ? colors.white : colors.ink} style={{ fontSize: 12 }}>
                        {code === 'en' ? 'EN' : 'தமிழ்'}
                      </Txt>
                    </Pressable>
                  ))}
                </View>
              </View>
              <Txt variant="small" color={colors.muted}>
                {firstClear ? copy[hintLang].hintCost : copy[hintLang].replayHint}
              </Txt>
              <ScrollView style={{ maxHeight: 260 }} contentContainerStyle={{ gap: space.sm }}>
                {level.hints.slice(0, hintsUsed).map((hint, i) => (
                  <View key={hint.en} style={styles.hint}>
                    <View style={styles.hintNumber}>
                      <Txt variant="label">{i + 1}</Txt>
                    </View>
                    <Txt variant="body" selectable style={{ flex: 1 }}>
                      {hint[hintLang]}
                    </Txt>
                  </View>
                ))}
              </ScrollView>
              {hintsUsed < 3 ? (
                <Button label={`${copy[hintLang].showHint} ${hintsUsed + 1}`} icon="help" variant="accent" onPress={() => setHintsUsed((n) => Math.min(3, n + 1))} />
              ) : (
                <Txt variant="small" color={colors.muted} align="center">
                  {copy[hintLang].noMore}
                </Txt>
              )}
              <Button label={copy[hintLang].close} variant="secondary" size="md" onPress={() => setHintsOpen(false)} />
            </View>
          </View>
        </Modal>
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label={opening ? text.opening : text.enter} icon="terminal" variant="accent" loading={opening} onPress={() => void enter()} />}>
      <ScreenHeader fallback="/hunt" title={`${text.room} ${level.number}`} right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>
        <View style={styles.brief}>
          <Byte size={104} pose="wave" mood="happy" />
          <Txt variant="h1" color={colors.white} align="center" style={{ fontSize: 24, lineHeight: 31 }}>
            {level.room[lang]}
          </Txt>
          <Txt variant="body" color="#D8D7DE" align="center">
            {level.story[lang]}
          </Txt>
        </View>
        <View style={styles.goalCard}>
          <Txt variant="kicker" color={colors.orangeDeep}>
            {text.goal}
          </Txt>
          <Txt variant="bodyStrong">{level.goal[lang]}</Txt>
        </View>
        <View style={{ gap: space.sm }}>
          <Txt variant="h3">{text.teaches}</Txt>
          <View style={styles.tags}>
            {level.skills.map((skill) => (
              <View key={skill} style={styles.tag}>
                <Txt variant="mono" color={colors.white} style={{ fontSize: 12.5 }}>
                  {skill}
                </Txt>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.rewards}>
          <View style={styles.reward}>
            <StatIcon name="xp" size={22} />
            <Txt variant="title">{level.xp} XP</Txt>
          </View>
          <View style={styles.reward}>
            <Coin size={22} />
            <Txt variant="title">{level.coins}</Txt>
          </View>
        </View>
        {opening && <StartingCard title={text.starting} lines={text.startingLines} />}
        {openError && (
          <Txt variant="small" color={colors.red}>
            {text.openError}
          </Txt>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  brief: { alignItems: 'center', gap: 8, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  goalCard: { gap: 4, padding: 14, borderRadius: radii.md, backgroundColor: colors.peach },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: colors.charcoal },
  rewards: { flexDirection: 'row', gap: 10 },
  reward: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: radii.md, backgroundColor: colors.yellowSoft },
  playHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.md, paddingBottom: 8 },
  headBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.graphite, alignItems: 'center', justifyContent: 'center' },
  hintBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 40, paddingHorizontal: 12, borderRadius: 20, backgroundColor: colors.yellow },
  goalBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: space.md, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14, backgroundColor: colors.graphite },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,15,0.6)' },
  sheet: { gap: space.md, padding: space.xl, borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: colors.white },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  langSwitch: { flexDirection: 'row', padding: 3, borderRadius: 14, backgroundColor: colors.surface },
  langOption: { minHeight: 34, paddingHorizontal: 10, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  langOn: { backgroundColor: colors.charcoal },
  hint: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.surface },
  hintNumber: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' },
  clearedHero: { alignItems: 'center', gap: 6, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  replay: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.lilacSoft },
  block: { gap: 6, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  code: { gap: 4, padding: 14, borderRadius: 14, backgroundColor: colors.night },
});
