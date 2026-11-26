/** Daily quests: small goals that reset each day and pay out coins. */
export type QuestMetric = 'lessons' | 'xp' | 'practice';

export interface Quest {
  id: string;
  title: string;
  metric: QuestMetric;
  goal: number;
  reward: number;
}

export const dailyQuests: Quest[] = [
  { id: 'q-lessons', title: 'Finish 2 lessons', metric: 'lessons', goal: 2, reward: 20 },
  { id: 'q-xp', title: 'Earn 80 XP', metric: 'xp', goal: 80, reward: 25 },
  { id: 'q-practice', title: 'Pass a lab or quiz', metric: 'practice', goal: 1, reward: 20 },
];

/** Bonus for clearing every quest in a day. */
export const QUEST_CHEST = 30;

export type ShopItemId = 'freeze' | 'boost' | 'frame';

export interface ShopItem {
  id: ShopItemId;
  title: string;
  description: string;
  price: number;
  /** Most a student can hold at once. */
  max: number;
}

export const shopItems: ShopItem[] = [
  { id: 'freeze', title: 'Streak freeze', description: 'Miss a day without losing your streak.', price: 50, max: 2 },
  { id: 'boost', title: 'Double XP', description: 'Your next lesson earns twice the XP.', price: 80, max: 3 },
  { id: 'frame', title: 'Gold avatar frame', description: 'A shiny gold ring around your profile picture.', price: 150, max: 1 },
];
