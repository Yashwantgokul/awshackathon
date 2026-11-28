import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ProgressBar } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { colors, radii } from '@/theme/tokens';

type Props = {
  /** Lines shown as time passes: first, after ~12s, after ~35s. */
  lines: [string, string, string];
  title: string;
};

/**
 * Starting a real cloud computer takes up to a minute. This tells the student what is happening
 * and moves a progress bar that slows down as it fills, so it never looks stuck or finished early.
 */
export function StartingCard({ lines, title }: Props) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const ratio = 1 - Math.exp(-seconds / 28);
  const line = seconds < 12 ? lines[0] : seconds < 35 ? lines[1] : lines[2];

  return (
    <View style={styles.card} accessibilityRole="progressbar" accessibilityLabel={`${title}. ${line}`} accessibilityLiveRegion="polite">
      <Byte size={64} pose="idle" mood="thinking" talking />
      <View style={{ flex: 1, gap: 6 }}>
        <Txt variant="label">{title}</Txt>
        <ProgressBar ratio={ratio} color={colors.orange} track={colors.white} height={6} />
        <Txt variant="small" color={colors.muted}>
          {line}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, paddingLeft: 6, borderRadius: radii.lg, backgroundColor: colors.lilacSoft },
});
