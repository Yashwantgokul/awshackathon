import JsTabs, { type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSoftKeyboardVisible } from '@/components/code/coding-keys';
import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useT } from '@/i18n/strings';
import { colors, space, TAB_BAR_HEIGHT } from '@/theme/tokens';

const TABS: { name: string; icon: IconName; label: 'tabHome' | 'tabLearn' | 'tabIde' | 'tabProgress' | 'tabProfile' }[] = [
  { name: 'home', icon: 'home', label: 'tabHome' },
  { name: 'learn', icon: 'book', label: 'tabLearn' },
  { name: 'ide', icon: 'code', label: 'tabIde' },
  { name: 'progress', icon: 'chart', label: 'tabProgress' },
  { name: 'profile', icon: 'user', label: 'tabProfile' },
];

/** The template's floating charcoal dock, extended with labels and four destinations. */
function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const t = useT();
  // The editor needs this space while the phone keyboard is open.
  const keyboard = useSoftKeyboardVisible();
  if (keyboard) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, space.md) }]}>
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const tab = TABS.find((t) => t.name === route.name);
          if (!tab) return null;
          const focused = state.index === index;
          const label = t(tab.label);
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={() => {
                if (!focused) navigateToTab(route.key);
              }}
              style={[styles.item, focused && styles.itemActive]}>
              <Icon
                name={tab.icon}
                size={21}
                color={focused ? colors.lavender : colors.subtle}
                strokeWidth={focused ? 2.2 : 1.9}
              />
              <Txt
                variant="small"
                numberOfLines={1}
                color={focused ? colors.white : colors.subtle}
                style={styles.label}>
                {label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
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
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.gutter },
  bar: {
    height: TAB_BAR_HEIGHT,
    borderRadius: 40,
    backgroundColor: colors.graphite,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 2,
    shadowColor: colors.night,
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  item: {
    flex: 1,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  itemActive: { backgroundColor: colors.night },
  label: { fontSize: 10.5, lineHeight: 13, fontFamily: 'PlusJakartaSans_600SemiBold' },
});
