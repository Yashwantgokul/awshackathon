import JsTabs, { type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSoftKeyboardVisible } from '@/components/code/coding-keys';
import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useTour } from '@/components/tour/tour';
import { useT } from '@/i18n/strings';
import { colors, TAB_BAR_HEIGHT } from '@/theme/tokens';

const TABS: { name: string; icon: IconName; label: 'tabHome' | 'tabLearn' | 'tabLabs' | 'tabProfile' }[] = [
  { name: 'home', icon: 'home', label: 'tabHome' },
  { name: 'learn', icon: 'book', label: 'tabLearn' },
  { name: 'labs', icon: 'terminal', label: 'tabLabs' },
  { name: 'profile', icon: 'user', label: 'tabProfile' },
];

/**
 * Bottom navigation: four top-level places, always labelled, anchored to the screen edge so it
 * never covers content. The active tab gets a tinted pill behind its icon and a bold label.
 */
function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const t = useT();
  const keyboard = useSoftKeyboardVisible();
  const tour = useTour();
  if (keyboard) return null;
  return (
    <View style={[styles.bar, { height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const tab = TABS.find((t) => t.name === route.name);
        if (!tab) return null;
        const focused = state.index === index;
        const label = t(tab.label);
        return (
          <Pressable
            key={route.key}
            ref={tour.target(`tab-${route.name}`)}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
            style={styles.item}>
            <View style={[styles.pill, focused && styles.pillActive]}>
              <Icon name={tab.icon} size={22} color={focused ? colors.violetDeep : colors.muted} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
            <Txt variant="small" numberOfLines={1} color={focused ? colors.ink : colors.muted} style={[styles.label, focused && styles.labelActive]}>
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <JsTabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      {TABS.map((t) => (
        <JsTabs.Screen key={t.name} name={t.name} />
      ))}
    </JsTabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 48 },
  pill: { width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  pillActive: { backgroundColor: colors.lilacSoft },
  label: { fontSize: 11.5, lineHeight: 14, fontFamily: 'PlusJakartaSans_600SemiBold' },
  labelActive: { fontFamily: 'PlusJakartaSans_700Bold' },
});
