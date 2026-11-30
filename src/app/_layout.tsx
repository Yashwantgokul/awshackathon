import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '@/auth/auth-provider';
import { TourProvider } from '@/components/tour/tour';
import { JsSandboxHost } from '@/services/mock/js-sandbox';
import { PySandboxHost } from '@/services/mock/py-sandbox';
import { SqlSandboxHost } from '@/services/mock/sql-sandbox';
import { AppStoreProvider } from '@/state/app-store';
import { CloudSyncProvider } from '@/state/cloud-sync';
import { colors } from '@/theme/tokens';
import { WidgetSync } from '@/widgets/widget-sync';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.violet }} />;

  return (
    <SafeAreaProvider>
      <AuthProvider>
      <AppStoreProvider>
      <CloudSyncProvider>
        <WidgetSync />
        <TourProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.canvas },
            animation: 'slide_from_right',
          }}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="sign-in" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="onboarding/index" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="lab/launching" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="lab/workspace" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="complete" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="rca/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="hunt/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="design/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="subject-labs/[subject]/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="web-lab/[projectId]" options={{ gestureEnabled: false, contentStyle: { backgroundColor: colors.night } }} />
          <Stack.Screen name="code" options={{ gestureEnabled: false, contentStyle: { backgroundColor: colors.night } }} />
          <Stack.Screen name="dsa/lesson/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="dsa/problem/[id]" options={{ gestureEnabled: false, contentStyle: { backgroundColor: colors.night } }} />
          <Stack.Screen name="sql/lesson/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="sql/problem/[id]" options={{ gestureEnabled: false, contentStyle: { backgroundColor: colors.night } }} />
        </Stack>
        {/* One shared runner, because the IDE tab stays mounted under other screens. */}
        <JsSandboxHost />
        <PySandboxHost />
        <SqlSandboxHost />
        </TourProvider>
      </CloudSyncProvider>
      </AppStoreProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
