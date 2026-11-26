/* Pixel-art registry for the game layer. Every image lives in assets/game. */

export const badgeArt = {
  screen: require('../../../assets/game/badges/screen.png'),
  crate: require('../../../assets/game/badges/crate.png'),
  page: require('../../../assets/game/badges/page.png'),
  ruby: require('../../../assets/game/badges/ruby.png'),
  terminal: require('../../../assets/game/badges/terminal.png'),
  chalice: require('../../../assets/game/badges/chalice.png'),
  cabinet: require('../../../assets/game/badges/cabinet.png'),
  loop: require('../../../assets/game/badges/loop.png'),
  brush: require('../../../assets/game/badges/brush.png'),
  planet: require('../../../assets/game/badges/planet.png'),
  capsule: require('../../../assets/game/badges/capsule.png'),
  chip: require('../../../assets/game/badges/chip.png'),
  signal: require('../../../assets/game/badges/signal.png'),
  crest: require('../../../assets/game/badges/crest.png'),
  bug: require('../../../assets/game/badges/bug.png'),
  orb: require('../../../assets/game/badges/orb.png'),
  bubble: require('../../../assets/game/badges/bubble.png'),
  palette: require('../../../assets/game/badges/palette.png'),
  chart: require('../../../assets/game/badges/chart.png'),
};
export type BadgeArt = keyof typeof badgeArt;

/** Golden badges awarded for finishing a whole course. */
export const courseArt = {
  trophy: require('../../../assets/game/course/trophy.png'),
  terminal: require('../../../assets/game/course/terminal.png'),
  stack: require('../../../assets/game/course/stack.png'),
  mug: require('../../../assets/game/course/mug.png'),
  globe: require('../../../assets/game/course/globe.png'),
  keys: require('../../../assets/game/course/keys.png'),
};
export type CourseArt = keyof typeof courseArt;

export const achievementArt = {
  sprout: require('../../../assets/game/achievements/sprout.png'),
  fireHand: require('../../../assets/game/achievements/fire-hand.png'),
  pickaxe: require('../../../assets/game/achievements/pickaxe.png'),
  briefcase: require('../../../assets/game/achievements/briefcase.png'),
  flex: require('../../../assets/game/achievements/flex.png'),
  trophy: require('../../../assets/game/achievements/trophy.png'),
  mainCharacter: require('../../../assets/game/achievements/main-character.png'),
  coinStack: require('../../../assets/game/achievements/coin-stack.png'),
  starPerson: require('../../../assets/game/achievements/star-person.png'),
  sun: require('../../../assets/game/achievements/sun.png'),
  butterfly: require('../../../assets/game/achievements/butterfly.png'),
  pennant: require('../../../assets/game/achievements/pennant.png'),
  terminal: require('../../../assets/game/badges/terminal.png'),
  orb: require('../../../assets/game/badges/orb.png'),
};
export type AchievementArt = keyof typeof achievementArt;

export const rankArt = {
  Bronze: require('../../../assets/game/ranks/bronze.png'),
  Silver: require('../../../assets/game/ranks/silver.png'),
  Gold: require('../../../assets/game/ranks/gold.png'),
  Platinum: require('../../../assets/game/ranks/platinum.png'),
  Diamond: require('../../../assets/game/ranks/diamond.png'),
};
export type RankName = keyof typeof rankArt;

export const coinArt = require('../../../assets/game/coin.png');
