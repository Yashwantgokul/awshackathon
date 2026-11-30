import resultsDay from './results-day.mjs';
import tatkal from './tatkal.mjs';
import feePayment from './fee-payment.mjs';
import trainTracker from './train-tracker.mjs';
import { coreSubjects } from './core-subjects.mjs';

/** Every scenario the live app can run, by id. */
export const scenarios = {
  [resultsDay.id]: resultsDay,
  [tatkal.id]: tatkal,
  [feePayment.id]: feePayment,
  [trainTracker.id]: trainTracker,
  ...Object.fromEntries(coreSubjects.map((scenario) => [scenario.id, scenario])),
};
