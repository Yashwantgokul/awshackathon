import type { DesignDecision, DesignDecisions, DesignScenario } from '@/types/design';

/** Illustrative hourly prices for small cloud instances. Used for budgeting practice. */
const PRICE = { loadBalancer: 0.025, database: 0.034, appServer: 0.017, cache: 0.017, replica: 0.034, worker: 0.017 };

const appServers: DesignDecision = {
  id: 'instances',
  title: 'App servers',
  help: 'More servers share the requests, but cost more and do not speed up a slow database.',
  options: [
    { id: '1', label: '1 server', detail: 'Cheapest', costPerHour: PRICE.appServer },
    { id: '2', label: '2 servers', detail: 'Shared load', costPerHour: PRICE.appServer * 2 },
    { id: '3', label: '3 servers', detail: 'Most capacity', costPerHour: PRICE.appServer * 3 },
  ],
};

const cache = (detail: string): DesignDecision => ({
  id: 'cache',
  title: 'Redis cache',
  help: 'Keeps popular answers in memory, so many reads never reach the database.',
  options: [
    { id: 'none', label: 'No cache', detail: 'Every read hits the database', costPerHour: 0 },
    { id: 'redis', label: 'Redis', detail, costPerHour: PRICE.cache },
  ],
});

export const designScenarios: DesignScenario[] = [
  {
    id: 'url-shortener',
    title: 'URL Shortener',
    tagline: 'Indexes and caching',
    brief: 'A school link service holds 200,000 short links. Almost all traffic is people opening a link, so reads must stay fast.',
    difficulty: 'Starter',
    xp: 120,
    coins: 30,
    load: { rate: 150, seconds: 15, mix: '95% reads, 5% writes' },
    target: { p95Ms: 120, errorPct: 2 },
    budgetPerHour: 0.1,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'index',
        title: 'Database index',
        help: 'Without an index, the database reads the whole table to find one link.',
        options: [
          { id: 'none', label: 'No index', detail: 'Scan every row', costPerHour: 0 },
          { id: 'short_code', label: 'Index short_code', detail: 'Jump straight to the row', costPerHour: 0 },
        ],
      },
      cache('Serve popular links from memory'),
      appServers,
    ],
    hints: {
      database: 'The database was the bottleneck. Find a way to make each lookup cheaper before paying for more servers.',
      app: 'The app servers were at their limit. Try sharing the requests across more servers.',
      waiting: 'Requests spent their time waiting. Look at what each request has to wait for.',
      backlog: 'Work was left unfinished when the test ended.',
      budget: 'It performs well but costs too much. Remove the part that adds the least speed.',
    },
    lesson: 'An index is often the cheapest performance win. Add capacity only after each query is efficient.',
  },
  {
    id: 'news-feed',
    title: 'News Feed',
    tagline: 'Caching and read replicas',
    brief: 'Students open a feed built from 150,000 posts. Each feed must find and sort recent posts from the people they follow.',
    difficulty: 'Intermediate',
    xp: 180,
    coins: 45,
    load: { rate: 120, seconds: 15, mix: '90% reads, 10% writes' },
    target: { p95Ms: 150, errorPct: 2 },
    budgetPerHour: 0.115,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'index',
        title: 'Feed index',
        help: 'A combined index on author and time avoids scanning all posts for every feed.',
        options: [
          { id: 'none', label: 'No index', detail: 'Scan and sort everything', costPerHour: 0 },
          { id: 'author_time', label: 'Author + time', detail: 'Find recent posts quickly', costPerHour: 0 },
        ],
      },
      cache('Reuse feeds for 30 seconds'),
      {
        id: 'replica',
        title: 'Read replica',
        help: 'A second database copy takes the reads, leaving the primary free for writes.',
        options: [
          { id: 'none', label: 'Primary only', detail: 'One database does everything', costPerHour: 0 },
          { id: 'one', label: '1 replica', detail: 'Reads go to a copy', costPerHour: PRICE.replica },
        ],
      },
      appServers,
    ],
    hints: {
      database: 'The database was overloaded. Make feed queries cheaper first, then reduce how many reach it.',
      app: 'The app servers were at their limit. Share the requests across more servers.',
      waiting: 'Requests spent their time waiting. Look at what each feed has to wait for.',
      backlog: 'Work was left unfinished when the test ended.',
      budget: 'It performs well but is over budget. Keep the changes with the biggest measured effect.',
    },
    lesson: 'Fix the query first. A cache then removes repeated work, often for less than a replica costs.',
  },
  {
    id: 'order-queue',
    title: 'Order Queue',
    tagline: 'Async processing',
    brief: 'The canteen app takes orders, and each payment call takes 100 ms. Students should not have to wait for it at rush hour.',
    difficulty: 'Advanced',
    xp: 240,
    coins: 60,
    load: { rate: 60, seconds: 15, mix: '100% new orders' },
    target: { p95Ms: 100, errorPct: 2, backlogPct: 10 },
    budgetPerHour: 0.13,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'processing',
        title: 'Payment processing',
        help: 'Decide whether students wait for the payment, or get a reply while it finishes in the background.',
        options: [
          { id: 'sync', label: 'During request', detail: 'Student waits for payment', costPerHour: 0 },
          { id: 'queue', label: 'Redis queue', detail: 'Reply now, pay in background', costPerHour: PRICE.cache },
        ],
      },
      {
        id: 'workers',
        title: 'Background workers',
        help: 'Workers empty the queue. Too few and unpaid orders pile up.',
        onlyWhen: { decision: 'processing', option: 'queue' },
        options: [
          { id: '1', label: '1 worker', detail: 'About 40 payments/s', costPerHour: PRICE.worker },
          { id: '2', label: '2 workers', detail: 'About 80 payments/s', costPerHour: PRICE.worker * 2 },
          { id: '3', label: '3 workers', detail: 'About 120 payments/s', costPerHour: PRICE.worker * 3 },
        ],
      },
      appServers,
    ],
    hints: {
      database: 'The database was the bottleneck. Reduce how long each request holds a connection.',
      app: 'The app servers were at their limit. Share the requests across more servers.',
      waiting: 'Requests were stuck waiting for the slow payment. Could that work happen after you reply?',
      backlog: 'Replies were fast, but unpaid orders piled up. The workers could not keep up.',
      budget: 'It performs well but is over budget. Use only as many workers and servers as the load needs.',
    },
    lesson: 'A queue separates replying from doing slow work, but you must run enough workers to keep up.',
  },
];

export function isDecisionActive(decision: DesignDecision, decisions: DesignDecisions) {
  return !decision.onlyWhen || decisions[decision.onlyWhen.decision] === decision.onlyWhen.option;
}

export function defaultDecisions(scenario: DesignScenario): DesignDecisions {
  return Object.fromEntries(scenario.decisions.map((d) => [d.id, d.options[0].id]));
}

export function designCost(scenario: DesignScenario, decisions: DesignDecisions) {
  const total = scenario.decisions.reduce((sum, decision) => {
    if (!isDecisionActive(decision, decisions)) return sum;
    return sum + (decision.options.find((o) => o.id === decisions[decision.id])?.costPerHour ?? 0);
  }, scenario.baseCostPerHour);
  return Math.round(total * 1000) / 1000;
}
