import { useAppStore } from '@/state/app-store';
import type { LanguageCode } from '@/types/user';

/**
 * Interface strings. Navigation and section titles switch language today;
 * lesson content stays in English until translated course material exists.
 */
const en = {
  tabHome: 'Home',
  tabLearn: 'Learn',
  tabIde: 'IDE',
  tabProgress: 'Progress',
  tabProfile: 'Profile',
  goodMorning: 'Good morning',
  goodAfternoon: 'Good afternoon',
  goodEvening: 'Good evening',
  readyToLearn: 'Ready to learn something new today?',
  continueLearning: 'Continue learning',
  startLearning: 'Start learning',
  quickActions: 'Jump in',
  startLesson: 'Start a lesson',
  openLab: 'Virtual lab',
  exploreCourses: 'Explore courses',
  recommended: 'Picked for you',
  seeAll: 'See all',
  dailyChallenge: 'Daily challenge',
  recentActivity: 'Recent activity',
  dayStreak: 'day streak',
  learnTitle: 'Learn',
  learnSubtitle: 'Practical skills, one small step at a time.',
  searchCourses: 'Search courses',
  all: 'All',
  progressTitle: 'Progress',
  profileTitle: 'Profile',
};

type Key = keyof typeof en;

const ta: Record<Key, string> = {
  tabHome: 'முகப்பு',
  tabLearn: 'கற்க',
  tabIde: 'IDE',
  tabProgress: 'வளர்ச்சி',
  tabProfile: 'சுயவிவரம்',
  goodMorning: 'காலை வணக்கம்',
  goodAfternoon: 'மதிய வணக்கம்',
  goodEvening: 'மாலை வணக்கம்',
  readyToLearn: 'இன்று புதிதாக ஏதாவது கற்கத் தயாரா?',
  continueLearning: 'தொடர்ந்து கற்க',
  startLearning: 'கற்கத் தொடங்கு',
  quickActions: 'விரைவாகத் தொடங்க',
  startLesson: 'பாடம் தொடங்கு',
  openLab: 'மெய்நிகர் ஆய்வகம்',
  exploreCourses: 'பாடநெறிகள்',
  recommended: 'உங்களுக்காக',
  seeAll: 'அனைத்தும்',
  dailyChallenge: 'இன்றைய சவால்',
  recentActivity: 'சமீபத்திய செயல்பாடு',
  dayStreak: 'நாள் தொடர்',
  learnTitle: 'கற்க',
  learnSubtitle: 'ஒவ்வொரு சிறு அடியிலும் நடைமுறைத் திறன்கள்.',
  searchCourses: 'பாடநெறிகளைத் தேடு',
  all: 'அனைத்தும்',
  progressTitle: 'முன்னேற்றம்',
  profileTitle: 'சுயவிவரம்',
};

const tables: Record<LanguageCode, Record<Key, string>> = { en, ta };

export const languages: { code: LanguageCode; name: string; native: string; sample: string }[] = [
  { code: 'en', name: 'English', native: 'English', sample: 'Hello! Let us learn together.' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', sample: 'வணக்கம்! சேர்ந்து கற்போம்.' },
];

export function useT() {
  const { state } = useAppStore();
  const table = tables[state.language];
  return (key: Key) => table[key];
}
