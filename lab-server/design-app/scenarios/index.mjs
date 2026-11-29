import resultsDay from './results-day.mjs';
import tatkal from './tatkal.mjs';

/** Every scenario the live app can run, by id. */
export const scenarios = {
  [resultsDay.id]: resultsDay,
  [tatkal.id]: tatkal,
};
