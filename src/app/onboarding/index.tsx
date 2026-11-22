import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { CourseArt } from '@/components/common/art';
import { Logo, Sparkles } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { Screen } from '@/components/common/screen';
import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii, space } from '@/theme/tokens';
import type { ArtKind } from '@/types/course';

type Slide = {
  key: string;
  kicker: string;
  title: string;
  body: string;
  bg: string;
  art: ArtKind;
  badge: 'phone' | 'cloud' | 'xp';
};

const slides: Slide[] = [
  {
    key: 'learn',
    kicker: 'STEP 1',
    title: 'Learn computer skills',
    body: 'Build practical skills like files, documents and the terminal, using only your phone.',
    bg: colors.violet,
    art: 'computer',
    badge: 'phone',
  },
  {
    key: 'lab',
    kicker: 'STEP 2',
    title: 'Your own virtual computer',
    body: 'When a lesson needs practice, open a temporary computer that runs right inside the app.',
    bg: colors.charcoal,
    art: 'terminal',
    badge: 'cloud',
  },
  {
    key: 'do',
    kicker: 'STEP 3',
    title: 'Learn by doing',
    body: 'Short lessons, hands-on tasks and quick quizzes. Earn XP and watch your progress grow.',
    bg: colors.orange,
    art: 'folders',
    badge: 'xp',
  },
];

function Badge({ kind }: { kind: Slide['badge'] }) {
  if (kind === 'cloud') {
    return (
      <View style={[styles.badge, { backgroundColor: colors.violet }]}>
        <Logo size={44} />
      </View>
    );
  }
  if (kind === 'xp') {
    return (
      <View style={[styles.badgePill, { backgroundColor: colors.charcoal }]}>
        <Icon name="bolt" size={16} color={colors.yellow} />
        <Txt variant="label" color={colors.white}>
          +50 XP
        </Txt>
      </View>
    );
  }
  return (
    <View style={[styles.badge, { backgroundColor: colors.white }]}>
      <Icon name="book" size={26} color={colors.violetDeep} />
    </View>
  );
}

export default function OnboardingScreen() {
  const { width, height } = useWindowDimensions();
  const cardHeight = Math.max(240, Math.min(380, height * 0.42));
  const [page, setPage] = useState(0);
  const list = useRef<FlatList<Slide>>(null);
  const last = page === slides.length - 1;
  const cardWidth = width - space.gutter * 2;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    if (next !== page) setPage(next);
  };

  const finish = () => router.push('/onboarding/language');
  const advance = () => {
    if (last) return finish();
    list.current?.scrollToIndex({ index: page + 1, animated: true });
    setPage(page + 1);
  };

  return (
    <Screen
      scroll={false}
      footer={
        <>
          <View style={styles.dots} accessibilityLabel={`Slide ${page + 1} of ${slides.length}`}>
            {slides.map((s, i) => (
              <View key={s.key} style={[styles.dot, i === page && styles.dotActive]} />
            ))}
          </View>
          <Button
            label={last ? 'Get started' : 'Continue'}
            iconRight="arrowRight"
            onPress={advance}
          />
        </>
      }>
      <View style={styles.top}>
        <View style={styles.brand}>
          <Logo size={30} cloud={colors.violet} />
          <Txt variant="title">EduCloud</Txt>
        </View>
        {!last && (
          <Pressable accessibilityRole="button" onPress={finish} hitSlop={12} style={styles.skip}>
            <Txt variant="label" color={colors.muted}>
              Skip
            </Txt>
          </Pressable>
        )}
      </View>
      <FlatList
        ref={list}
        data={slides}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={(s) => s.key}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        renderItem={({ item }) => (
          <View style={{ width, paddingHorizontal: space.gutter }}>
            <View style={[styles.card, { backgroundColor: item.bg, width: cardWidth, height: cardHeight }]}>
              <Sparkles width={cardWidth} height={cardHeight} variant={item.bg === colors.charcoal ? 'dark' : 'hero'} />
              <CourseArt kind={item.art} width={Math.min(cardWidth * 0.72, 250)} />
              <View style={styles.badgeSlot}>
                <Badge kind={item.badge} />
              </View>
            </View>
            <View style={styles.copy}>
              <Txt variant="kicker" color={colors.orangeDeep}>
                {item.kicker}
              </Txt>
              <Txt variant="h1">{item.title}</Txt>
              <Txt variant="body" color={colors.muted}>
                {item.body}
              </Txt>
            </View>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.gutter,
    height: 48,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  skip: { height: 40, justifyContent: 'center', paddingHorizontal: 6 },
  card: {
    borderRadius: radii.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginTop: space.md,
  },
  badgeSlot: { position: 'absolute', left: 20, bottom: 20 },
  badge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
  },
  copy: { gap: space.sm, paddingTop: space.xxl, paddingBottom: space.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: space.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.hairline },
  dotActive: { width: 24, backgroundColor: colors.charcoal },
});
