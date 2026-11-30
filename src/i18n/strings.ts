
/**
 * Interface strings. Navigation and section titles switch language today;
 * lesson content stays in English until translated course material exists.
 */
const en = {
  tabHome: 'Home',
  tabLearn: 'Learn',
  tabLabs: 'Labs',
  tabProfile: 'Me',
  goodMorning: 'Good morning',
  goodAfternoon: 'Good afternoon',
  goodEvening: 'Good evening',
  readyToLearn: 'Ready to learn something new today?',
  continueLearning: 'Continue learning',
  startLearning: 'Start learning',
  quickActions: 'Jump in',
  startLesson: 'Start a lesson',
  openLab: 'Virtual computer',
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
  profileTitle: 'Me',
};

type Key = keyof typeof en;



export function useT() {
  return (key: Key) => en[key];
}
