import { router, type Href } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { useDesktop } from '@/hooks/use-desktop';
import { colors, radii } from '@/theme/tokens';

type Step = { target?: string; route?: Href; title: string; text: string };

/**
 * A short coach-mark tour. It dims the screen, lights up one real part of the app (here the bottom
 * tabs), and shows a small card that says what it is for. The app moves to that tab as it goes,
 * so the screen behind the card is the one being explained.
 */
const STEPS: Step[] = [
  { title: 'Welcome to Uptime', text: "I'm Byte. Here is a 30 second tour of the four tabs." },
  { target: 'tab-home', route: '/home', title: 'Home', text: 'Your next best step, your streak and your week. Start here every day.' },
  { target: 'tab-learn', route: '/learn', title: 'Learn', text: 'Courses with short lessons. Answer a quick question after each idea.' },
  { target: 'tab-labs', route: '/labs', title: 'Labs', text: 'Run real systems, solve incidents and practise coding.' },
  { target: 'tab-profile', route: '/profile', title: 'Me', text: 'Your rewards, certificates and settings. You can replay this tour here.' },
  { title: "You're ready", text: 'Pick a course on Learn to begin.' },
];

type Rect = { step: number; x: number; y: number; w: number; h: number };
type Handle = { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void };

type TourApi = { start: () => void; target: (id: string) => (node: Handle | null) => void };
const TourContext = createContext<TourApi>({ start: () => {}, target: () => () => {} });

export const useTour = () => useContext(TourContext);

const PAD = 6;

export function TourProvider({ children }: { children: ReactNode }) {
  const nodes = useRef(new Map<string, Handle>());
  const callbacks = useRef(new Map<string, (node: Handle | null) => void>());
  const [index, setIndex] = useState<number | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const { width, height } = useWindowDimensions();
  const desktop = useDesktop();

  const target = useCallback((id: string) => {
    let cb = callbacks.current.get(id);
    if (!cb) {
      cb = (node: Handle | null) => {
        if (node) nodes.current.set(id, node);
        else nodes.current.delete(id);
      };
      callbacks.current.set(id, cb);
    }
    return cb;
  }, []);

  const start = useCallback(() => setIndex(0), []);
  const api = useMemo(() => ({ start, target }), [start, target]);

  const step = index === null ? null : STEPS[index];

  useEffect(() => {
    if (!step) return;
    if (step.route) router.navigate(step.route);
    if (!step.target) return;
    // Measure after the tab has switched, so the highlight sits on the final position.
    const timer = setTimeout(() => {
      nodes.current.get(step.target!)?.measureInWindow((x, y, w, h) => setRect({ step: index!, x, y, w, h }));
    }, 180);
    return () => clearTimeout(timer);
  }, [step, index]);

  const close = () => setIndex(null);
  const next = () => (index !== null && index < STEPS.length - 1 ? setIndex(index + 1) : close());
  const back = () => index !== null && index > 0 && setIndex(index - 1);

  const hole = step?.target && rect && rect.step === index ? { x: Math.max(0, rect.x - PAD), y: Math.max(0, rect.y - PAD), w: rect.w + PAD * 2, h: rect.h + PAD * 2 } : null;
  const cardWidth = Math.min(300, width - 32);
  // A target in a left sidebar gets the card on its right. A bottom tab gets the card above it.
  const beside = desktop && !!hole && hole.x + hole.w < width * 0.3 && hole.h < height * 0.3 && hole.x + hole.w + 16 + cardWidth <= width;
  const cardLeft = hole
    ? beside
      ? hole.x + hole.w + 16
      : Math.min(Math.max(16, hole.x + hole.w / 2 - cardWidth / 2), width - cardWidth - 16)
    : (width - cardWidth) / 2;
  const last = index === STEPS.length - 1;

  return (
    <TourContext.Provider value={api}>
      {children}
      {step && (
        <View style={styles.root} pointerEvents="box-none" accessibilityViewIsModal>
          {hole ? (
            <>
              <View style={[styles.dim, { top: 0, left: 0, right: 0, height: hole.y }]} />
              <View style={[styles.dim, { top: hole.y + hole.h, left: 0, right: 0, bottom: 0 }]} />
              <View style={[styles.dim, { top: hole.y, left: 0, width: hole.x, height: hole.h }]} />
              <View style={[styles.dim, { top: hole.y, left: hole.x + hole.w, right: 0, height: hole.h }]} />
              <View pointerEvents="none" style={[styles.ring, { top: hole.y, left: hole.x, width: hole.w, height: hole.h }]} />
            </>
          ) : (
            <View style={[styles.dim, StyleSheet.absoluteFill]} />
          )}

          <View
            style={[
              styles.card,
              { width: cardWidth, left: cardLeft },
              hole ? (beside ? { top: Math.max(16, hole.y + hole.h / 2 - 52) } : { bottom: height - hole.y + 14 }) : { top: height * 0.28 },
            ]}>
            {!hole && (
              <View style={styles.byte}>
                <Byte size={84} pose={last ? 'cheer' : 'wave'} mood="happy" />
              </View>
            )}
            <Txt variant="h3">{step.title}</Txt>
            <Txt variant="small" color={colors.muted} style={{ marginTop: 2 }}>
              {step.text}
            </Txt>
            <View style={styles.row}>
              <Txt variant="label" color={colors.muted} style={{ flex: 1 }}>
                {(index ?? 0) + 1} of {STEPS.length}
              </Txt>
              {!last && (
                <Pressable accessibilityRole="button" onPress={close} hitSlop={10} style={styles.skip}>
                  <Txt variant="label" color={colors.muted}>
                    Skip
                  </Txt>
                </Pressable>
              )}
              {(index ?? 0) > 0 && !last && (
                <Pressable accessibilityRole="button" onPress={back} hitSlop={10} style={styles.skip}>
                  <Txt variant="label">Back</Txt>
                </Pressable>
              )}
              <Pressable accessibilityRole="button" onPress={next} style={styles.next}>
                <Txt variant="label" color={colors.white}>
                  {last ? 'Done' : 'Next'}
                </Txt>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </TourContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, zIndex: 1000, elevation: 1000 },
  dim: { position: 'absolute', backgroundColor: 'rgba(24,22,44,0.66)' },
  ring: { position: 'absolute', borderRadius: radii.lg, borderWidth: 2.5, borderColor: colors.white },
  card: {
    position: 'absolute',
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  byte: { alignItems: 'center', marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  skip: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 4 },
  next: { minHeight: 36, paddingHorizontal: 16, borderRadius: radii.pill, backgroundColor: colors.violetDeep, alignItems: 'center', justifyContent: 'center' },
});
