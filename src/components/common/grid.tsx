import { Children, type ReactNode } from 'react';
import { View, type DimensionValue } from 'react-native';

import { useDesktop } from '@/hooks/use-desktop';

/**
 * A stack of cards on a phone, and a grid of `cols` columns on a laptop. Use it for lists of cards
 * that look too stretched when each one fills the whole width.
 */
export function Grid({ children, cols = 2, gap = 14 }: { children: ReactNode; cols?: number; gap?: number }) {
  const desktop = useDesktop();
  if (!desktop) return <View style={{ gap }}>{children}</View>;
  const width = `calc(${100 / cols}% - ${(gap * (cols - 1)) / cols}px)` as unknown as DimensionValue;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={{ width }}>
          {child}
        </View>
      ))}
    </View>
  );
}
