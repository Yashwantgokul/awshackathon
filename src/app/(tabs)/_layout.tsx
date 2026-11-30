import { useState } from 'react';
import JsTabs, { type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSoftKeyboardVisible } from '@/components/code/coding-keys';
import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { useTour } from '@/components/tour/tour';
import { useDesktop } from '@/hooks/use-desktop';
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
  const desktop = useDesktop();
  if (desktop) return <SideBar state={state} navigateToTab={navigateToTab} />;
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


/**
 * Laptop navigation: the same four places as a labelled column on the left, with the logo on top
 * and Byte at the bottom. The phone bar above is not used on wide screens.
 */
function SideBar({ state, navigateToTab }: Pick<BottomTabBarProps, 'state' | 'navigateToTab'>) {
  const t = useT();
  const tour = useTour();
  // The student can fold the sidebar down to icons to give the lesson more room. We remember it.
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem('uptime.sidebar') === 'collapsed';
    } catch {
      return false;
    }
  });
  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem('uptime.sidebar', next ? 'collapsed' : 'open');
    } catch {}
  };
  return (
    <View style={[styles.side, collapsed && styles.sideCollapsed]} accessibilityRole="tablist">
      <View style={[styles.brand, collapsed && { justifyContent: 'center', paddingHorizontal: 0 }]}>
        <View style={styles.logo}>
          <Icon name="terminal" size={20} color={colors.white} strokeWidth={2.4} />
        </View>
        {!collapsed && (
          <Txt variant="h2" style={{ fontSize: 24, flex: 1 }}>
            uptime
          </Txt>
        )}
        {!collapsed && (
          <Pressable accessibilityRole="button" accessibilityLabel="Collapse the sidebar" onPress={toggle} hitSlop={8} style={styles.fold}>
            <Icon name="chevronLeft" size={18} color={colors.muted} strokeWidth={2.2} />
          </Pressable>
        )}
      </View>
      {collapsed && (
        <Pressable accessibilityRole="button" accessibilityLabel="Expand the sidebar" onPress={toggle} hitSlop={8} style={[styles.fold, { alignSelf: 'center', marginTop: -12 }]}>
          <Icon name="chevronRight" size={18} color={colors.muted} strokeWidth={2.2} />
        </Pressable>
      )}
      <View style={{ gap: 6 }}>
        {state.routes.map((route, index) => {
          const tab = TABS.find((x) => x.name === route.name);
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
              style={({ hovered }: { hovered?: boolean }) => [
                styles.sideItem,
                collapsed && { justifyContent: 'center', paddingHorizontal: 0 },
                focused && styles.sideItemActive,
                !focused && hovered && styles.sideItemHover,
              ]}>
              <Icon name={tab.icon} size={22} color={focused ? colors.violetDeep : colors.muted} strokeWidth={focused ? 2.3 : 1.9} />
              {!collapsed && (
                <Txt variant="body" color={focused ? colors.ink : colors.muted} style={{ fontFamily: focused ? 'PlusJakartaSans_700Bold' : 'PlusJakartaSans_600SemiBold', fontSize: 15 }}>
                  {label}
                </Txt>
              )}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.sideFoot}>
        <Byte size={collapsed ? 48 : 96} pose="wave" mood="happy" />
        {!collapsed && (
          <Txt variant="small" color={colors.muted} align="center">
            A little every day beats a lot once.
          </Txt>
        )}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const desktop = useDesktop();
  return (
    <JsTabs screenOptions={{ headerShown: false, tabBarPosition: desktop ? 'left' : 'bottom' }} tabBar={(props) => <TabBar {...props} />}>
      {TABS.map((t) => (
        <JsTabs.Screen key={t.name} name={t.name} />
      ))}
    </JsTabs>
  );
}

const styles = StyleSheet.create({
  side: { width: 232, paddingHorizontal: 16, paddingTop: 28, paddingBottom: 20, gap: 28, backgroundColor: colors.white, borderRightWidth: 1, borderRightColor: colors.hairline },
  sideCollapsed: { width: 76, paddingHorizontal: 10 },
  fold: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8 },
  logo: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  sideItem: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 48, paddingHorizontal: 14, borderRadius: 14 },
  sideItemActive: { backgroundColor: colors.lilacSoft },
  sideItemHover: { backgroundColor: colors.surface },
  sideFoot: { marginTop: 'auto', alignItems: 'center', gap: 6, paddingHorizontal: 8 },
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
