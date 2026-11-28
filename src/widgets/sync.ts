import type { WidgetSnapshot } from './types';

/** Widgets only exist on phones. On the web this does nothing. */
export function syncWidgets(_snapshot: WidgetSnapshot) {}
