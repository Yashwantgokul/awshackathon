import { useNow } from '@/components/dsa/wallet';
import { findSqlProblem, sqlDailyPool } from '@/data/sql';
import { useSqlProgress } from '@/services/mock/sqlProgressStore';
import { dailyProblemId, dayKey } from '@/utils/dsa-rules';

/** Today's shared SQL problem. It depends only on the date. */
export function useDailySql() {
  const progress = useSqlProgress();
  const now = useNow(60000);
  const problem = findSqlProblem(dailyProblemId(sqlDailyPool, now));
  return { problem, done: progress.dailyDone.includes(dayKey(now)) };
}
