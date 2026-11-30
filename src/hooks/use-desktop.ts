import { Platform, useWindowDimensions } from 'react-native';

/** Laptop layout starts here. Phones, tablets in portrait and small windows keep the phone layout. */
export const DESKTOP_MIN = 1024;
/** Widest the content column grows, so lines and cards never stretch across a big monitor. */
export const DESKTOP_MAX = 1080;

/** True only in the browser on a wide window. Native apps never get the laptop layout. */
export function useDesktop() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= DESKTOP_MIN;
}
