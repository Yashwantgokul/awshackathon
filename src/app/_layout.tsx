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

import { AppStoreProvider } from '@/state/app-store';
import { colors } from '@/theme/tokens';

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
      <AppStoreProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.canvas },
            animation: 'slide_from_right',
          }}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="onboarding/index" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="lab/launching" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="lab/workspace" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="complete" options={{ gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="rca/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="hunt/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="design/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="web-lab/[projectId]" options={{ gestureEnabled: false, contentStyle: { backgroundColor: colors.night } }} />
        </Stack>
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
