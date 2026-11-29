import { IdeWorkspace } from '@/components/code/ide-workspace';

/** The code editor, opened from Labs. It is a normal screen with a back button, not a tab. */
export default function CodeScreen() {
  return <IdeWorkspace standalone />;
}
