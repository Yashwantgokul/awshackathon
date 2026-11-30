import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useTour } from '@/components/tour/tour';
import { colors } from '@/theme/tokens';

/**
 * The app guide is a coach-mark tour over the real app, not a separate screen. This route only
 * hands over to it: go to Home, then start the tour.
 */
export default function GuideScreen() {
  const { start } = useTour();
  useEffect(() => {
    router.replace('/home');
    setTimeout(start, 450);
  }, [start]);
  return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
}
