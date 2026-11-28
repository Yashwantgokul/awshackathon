import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { useResource } from '@/hooks/use-resource';
import { huntService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

const copy = {
  en: {
    title: 'Kurinji Key Hunt',
    intro: 'Our old school server is locked. Use Linux commands to find each key and wake Kurinji up.',
    cleared: 'rooms cleared',
    rooms: 'The rooms',
    note: 'Every student gets different keys, so answers cannot be copied from a friend.',
  },
  ta: {
    title: 'குறிஞ்சி சாவி வேட்டை',
    intro: 'நம் பழைய பள்ளி சர்வர் பூட்டப்பட்டுள்ளது. லினக்ஸ் கட்டளைகளால் ஒவ்வொரு சாவியையும் கண்டுபிடித்து குறிஞ்சியை எழுப்புங்கள்.',
    cleared: 'அறைகள் முடிந்தன',
    rooms: 'அறைகள்',
    note: 'ஒவ்வொரு மாணவருக்கும் வெவ்வேறு சாவிகள் கிடைக்கும், எனவே நண்பரிடமிருந்து விடையை நகலெடுக்க முடியாது.',
  },
};

/** The trail: story intro and rooms that unlock one after another. */
export default function HuntTrailScreen() {
  const { state } = useAppStore();
  const { data: levels, loading, error, reload } = useResource(() => huntService.listLevels(), []);
  const lang = state.language;
  const text = copy[lang];
  const cleared = state.hunt.cleared;
  const done = Object.keys(cleared).length;
  const total = levels?.length ?? 0;
  const currentIndex = levels?.findIndex((l) => !cleared[l.id]) ?? -1;

  return (
    <Screen>
      <ScreenHeader fallback="/home" title={text.title} right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>
        <View style={styles.hero}>
          <Byte size={104} pose={done === total && total > 0 ? 'cheer' : 'wave'} mood={done === total && total > 0 ? 'excited' : 'happy'} />
          <View style={{ flex: 1, gap: 6 }}>
            <Txt variant="small" color="#D8D7DE">
              {text.intro}
            </Txt>
            <ProgressBar ratio={total ? done / total : 0} color={colors.orange} track={colors.slate} height={6} />
            <Txt variant="label" color={colors.white}>
              {done}/{total} {text.cleared}
            </Txt>
          </View>
        </View>

        <View style={styles.notice}>
          <Icon name="shield" size={18} color={colors.violetDeep} />
          <Txt variant="small" style={{ flex: 1 }}>
            {text.note}
          </Txt>
        </View>

        <Txt variant="h2">{text.rooms}</Txt>
        {loading && !levels && <LoadingBlocks />}
        {error && !levels && (
          <EmptyState icon="info" title="Could not load rooms" body="Check your connection and try again." action="Try again" onAction={reload} />
        )}
        <View>
          {levels?.map((level, i) => {
            const isCleared = !!cleared[level.id];
            const isCurrent = i === currentIndex;
            const locked = !isCleared && !isCurrent;
            return (
              <View key={level.id} style={styles.stop}>
                <View style={styles.rail}>
                  <View style={[styles.node, isCleared && styles.nodeDone, isCurrent && styles.nodeNow]}>
                    {isCleared ? (
                      <Icon name="check" size={17} color={colors.white} strokeWidth={3} />
                    ) : locked ? (
                      <Icon name="lock" size={15} color={colors.subtle} />
                    ) : (
                      <Txt variant="title">{level.number}</Txt>
                    )}
                  </View>
                  {i < total - 1 && <View style={[styles.line, isCleared && styles.lineDone]} />}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: locked }}
                  accessibilityLabel={`${level.number}. ${level.room[lang]}${locked ? ', locked' : isCleared ? ', cleared' : ''}`}
                  disabled={locked}
                  onPress={() => router.push({ pathname: '/hunt/[id]', params: { id: level.id } })}
                  style={[styles.room, isCurrent && styles.roomNow, locked && { opacity: 0.55 }]}>
                  <View style={{ flex: 1, gap: 5 }}>
                    <Txt variant="title" color={isCurrent ? colors.white : colors.ink}>
                      {level.room[lang]}
                    </Txt>
                    <View style={styles.skills}>
                      {level.skills.map((skill) => (
                        <View key={skill} style={[styles.skill, isCurrent && { backgroundColor: colors.slate }]}>
                          <Txt variant="mono" color={isCurrent ? colors.white : colors.muted} style={{ fontSize: 11, lineHeight: 15 }}>
                            {skill}
                          </Txt>
                        </View>
                      ))}
                    </View>
                  </View>
                  <Txt variant="label" color={isCurrent ? colors.yellow : colors.muted}>
                    {isCleared ? `+${cleared[level.id].xp}` : `${level.xp}`} XP
                  </Txt>
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.md },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: space.lg, paddingLeft: 6, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.lilacSoft },
  stop: { flexDirection: 'row', gap: 10 },
  rail: { width: 36, alignItems: 'center' },
  node: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  nodeDone: { backgroundColor: colors.green },
  nodeNow: { backgroundColor: colors.orange },
  line: { flex: 1, width: 3, backgroundColor: colors.surfaceAlt },
  lineDone: { backgroundColor: colors.green },
  room: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 60, padding: 12, marginBottom: 8, borderRadius: radii.md, backgroundColor: colors.surface },
  roomNow: { backgroundColor: colors.charcoal },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  skill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.surfaceAlt },
});
