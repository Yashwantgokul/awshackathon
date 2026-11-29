import type { DesignDecision, DesignDecisions, DesignScenario, LivePlan, TrafficSetting } from '@/types/design';

/** Illustrative prices in rupees per hour for small cloud servers. For budgeting practice only. */
const PRICE = { loadBalancer: 1, database: 3, server: 1.5, cache: 1.5, replica: 3, worker: 1.5, storage: 0.5 };

const servers = (what = 'Web servers'): DesignDecision => ({
  id: 'servers',
  title: what,
  help: 'More servers share the work, but cost more and do not help if the database is the slow part.',
  options: [
    { id: '1', label: '1 server', detail: 'Cheapest', costPerHour: PRICE.server },
    { id: '2', label: '2 servers', detail: 'Shared load', costPerHour: PRICE.server * 2 },
    { id: '3', label: '3 servers', detail: 'Most capacity', costPerHour: PRICE.server * 3 },
  ],
});

const levels = (calm: Omit<TrafficSetting, 'id'>, busy: Omit<TrafficSetting, 'id'>, peak: Omit<TrafficSetting, 'id'>): TrafficSetting[] => [
  { id: 'calm', ...calm },
  { id: 'busy', ...busy },
  { id: 'peak', ...peak },
];

const BOOT = (seed: string) => ['Creating a private network', 'Starting the database', seed, 'Starting your servers', 'Opening your live link', 'Letting the crowd in'];

export const designScenarios: DesignScenario[] = [
  {
    id: 'results-day',
    title: 'Results Day',
    org: 'Uptime University',
    tagline: 'Crashes, indexes, caching and waiting rooms',
    moment: 'At 10 AM the results site crashes with "500 Internal Server Error", and every refresh makes it worse.',
    brief:
      'Semester results go live at 10:00 AM for 1,00,000 students. The portal signs each student in, prepares their marksheet, then finds their marks among 5,00,000 rows. Each server has 128 MB of memory.',
    role: 'You are the engineer on duty. When the whole university presses refresh at once, first keep the site up, then make it fast.',
    difficulty: 'Starter',
    status: 'live',
    xp: 150,
    coins: 40,
    people: { one: 'student', many: 'students' },
    outcomes: { good: 'saw their result within 5 s', slow: 'saw it, but waited longer', failed: 'gave up or got an error' },
    goal: {
      goodPct: 90,
      text: 'At 10:00 AM the site never goes down, and at least 90 of every 100 students see their result within 5 seconds, within budget.',
    },
    traffic: levels(
      { label: 'Calm', clock: '9:50 AM', perSecond: 3, detail: 'A few early students' },
      { label: 'Busy', clock: '9:59 AM', perSecond: 15, detail: 'Everyone is getting ready' },
      { label: 'Results out', clock: '10:00 AM', perSecond: 45, detail: 'The whole university at once' },
    ),
    budgetPerHour: 9,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'overload',
        title: 'When more people arrive than a server can handle',
        help: 'Every waiting request holds its marksheet in memory (about 120 KB). Keep a few hundred waiting and a 128 MB server runs out of memory and crashes.',
        options: [
          { id: 'accept', label: 'Keep everyone waiting', detail: 'No limit on the line', costPerHour: 0 },
          { id: 'shed', label: 'Turn extra requests away', detail: 'Say "busy, try again" when 40 are waiting', costPerHour: 0 },
        ],
      },
      {
        id: 'index',
        title: "Finding a student's marks",
        help: 'Without an index, the database reads all 5,00,000 rows to find one student.',
        options: [
          { id: 'none', label: 'Scan every row', detail: 'No index', costPerHour: 0 },
          { id: 'on', label: 'Index on register no.', detail: 'Jump straight to the rows', costPerHour: 0 },
        ],
      },
      {
        id: 'results',
        title: 'Where results come from',
        help: 'A cache only helps when the same thing is read again. Think about how often one student opens their own result.',
        options: [
          { id: 'db', label: 'Database', detail: 'Ask every time', costPerHour: 0 },
          { id: 'cache', label: 'Cache on first read', detail: 'Redis keeps each result after it is read', costPerHour: PRICE.cache },
          { id: 'preload', label: 'Pre-load at 9:55', detail: 'Every result in Redis before 10 AM', costPerHour: PRICE.cache },
        ],
      },
      servers(),
      {
        id: 'login',
        title: 'How students sign in',
        help: 'Safe password checks are slow on purpose. Do students really need a password just to see results?',
        options: [
          { id: 'password', label: 'Password', detail: 'Secure, uses a lot of CPU', costPerHour: 0 },
          { id: 'dob', label: 'Register no. + birth date', detail: 'A quick lookup', costPerHour: 0 },
        ],
      },
      {
        id: 'waiting',
        title: 'Waiting room',
        help: 'Lets a few students in at a time. It adds no capacity, but stops a crowd from overwhelming the servers.',
        options: [
          { id: 'off', label: 'Everyone at once', detail: 'No limit', costPerHour: 0 },
          { id: 'on', label: 'Waiting room', detail: 'Others wait their turn', costPerHour: 0 },
        ],
      },
    ],
    truth: [{ id: 'downSeconds', label: 'Seconds the site was down', mustBeZero: true }],
    bootSteps: BOOT('Loading 1,00,000 students and 5,00,000 marks'),
    siteHint: 'Use it yourself while the crowd does. Try "Fill in a sample student", and press Reload when it crashes.',
    lesson:
      'A server that never says no will crash. Limit the line so it stays up, then fix the slowest step so the line never builds. A cache only helps if the same answer is read again, unless you load it before the rush.',
  },
  {
    id: 'tatkal',
    title: 'Tatkal Booking',
    org: 'Uptime Railway',
    tagline: 'Transactions and locking',
    moment: 'Two passengers get a confirmed ticket for the same berth.',
    brief:
      "Tatkal for tomorrow's trains from Uptime Nagar to Malai Junction opens at 10:00 AM. Four trains have 1,152 sleeper berths between them. Each booking waits a moment while the passenger's bank takes the fare.",
    role: 'You own the booking service. Every berth must be sold exactly once, even when hundreds of people tap Book at the same moment.',
    difficulty: 'Intermediate',
    status: 'live',
    xp: 200,
    coins: 50,
    people: { one: 'passenger', many: 'passengers' },
    outcomes: { good: 'got a clear answer within 5 s', slow: 'got an answer after a wait', failed: 'got an error or gave up' },
    goal: {
      goodPct: 90,
      text: 'No berth is ever sold twice, and 90 of every 100 passengers get a ticket or a clear "sold out" within 5 seconds, within budget.',
    },
    traffic: levels(
      { label: 'Quiet', clock: 'Tuesday', perSecond: 3, detail: 'An ordinary weekday' },
      { label: 'Busy', clock: 'Long weekend', perSecond: 12, detail: 'Everyone is heading home' },
      { label: 'Rush', clock: 'Diwali eve', perSecond: 40, detail: 'Everyone taps Book at 10:00:00' },
    ),
    budgetPerHour: 8,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'booking',
        title: 'How a berth gets booked',
        help: 'Taking the fare from the bank takes a moment. In that gap, someone else can pick the same berth.',
        options: [
          { id: 'check', label: 'Check, then book', detail: 'Find a free berth, take payment, save', costPerHour: 0 },
          { id: 'lock', label: 'Lock it while paying', detail: 'Row lock held until payment is done', costPerHour: 0 },
          { id: 'unique', label: 'Unique rule per berth', detail: 'Claim it first. The database refuses a second claim', costPerHour: 0 },
        ],
      },
      {
        id: 'seats',
        title: 'Which berth to offer',
        help: 'If everyone reaches for the same berth, they get in each other’s way.',
        options: [
          { id: 'first', label: 'Lowest free berth', detail: 'S1-1, then S1-2, and so on', costPerHour: 0 },
          { id: 'spread', label: 'Any free berth', detail: 'At random, skipping ones being booked', costPerHour: 0 },
        ],
      },
      servers('Booking servers'),
    ],
    truth: [
      { id: 'doubleSold', label: 'Seats sold twice', mustBeZero: true },
      { id: 'confirmed', label: 'Tickets confirmed' },
      { id: 'seatsLeft', label: 'Seats left' },
    ],
    bootSteps: BOOT('Opening 1,152 Tatkal berths on 4 trains'),
    siteHint: 'Pick a train and book a berth yourself. The coach chart fills as the crowd books, and berths sold twice turn red.',
    lesson: 'Correctness first: let the database guarantee one booking per berth. Then keep the critical step short, so people are not all waiting on one row.',
  },
  {
    id: 'fee-payment',
    title: 'Fee Payment',
    org: 'Uptime University',
    tagline: 'Safe retries and timeouts',
    moment: 'The bank is slow, the student taps Pay twice, and the fee is charged twice.',
    brief: "It is the last day to pay the ₹48,500 semester fee. The bank's payment gateway gets slower as more students pay.",
    role: 'You run the fee portal. A slow bank must never turn one tap into two charges.',
    difficulty: 'Intermediate',
    status: 'soon',
    xp: 200,
    coins: 50,
    people: { one: 'student', many: 'students' },
    outcomes: { good: 'paid once, confirmed within 6 s', slow: 'paid once, but waited', failed: 'got an error or gave up' },
    goal: { goodPct: 85, text: 'Nobody is charged twice, and 85 of every 100 students get a clear answer within 6 seconds.' },
    traffic: levels(
      { label: 'Calm', clock: '2 weeks before', perSecond: 2, detail: 'A few early payers' },
      { label: 'Busy', clock: 'Last day, noon', perSecond: 8, detail: 'Many students paying' },
      { label: 'Last hour', clock: 'Last day, 11 PM', perSecond: 20, detail: 'Everyone pays at once' },
    ),
    budgetPerHour: 8,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'retries',
        title: 'When a student taps Pay again',
        help: 'A second tap might be a new payment, or the same payment asked twice. Can the bank tell them apart?',
        options: [
          { id: 'new', label: 'Start a new payment', detail: 'Every tap charges', costPerHour: 0 },
          { id: 'key', label: 'Reuse a payment ID', detail: 'The bank charges once per ID', costPerHour: 0 },
        ],
      },
      {
        id: 'waiting',
        title: 'Waiting for the bank',
        help: 'While a request waits for the bank, it holds a server and a database connection.',
        options: [
          { id: 'wait', label: 'Wait as long as it takes', detail: 'Hold everything open', costPerHour: 0 },
          { id: 'timeout', label: 'Answer within 3 s', detail: 'Say "pending", confirm later', costPerHour: PRICE.worker },
        ],
      },
      servers('Portal servers'),
    ],
    truth: [
      { id: 'doubleCharged', label: 'Students charged twice', mustBeZero: true },
      { id: 'overcharged', label: 'Extra money taken', unit: 'rupees' },
    ],
    bootSteps: BOOT('Creating 50,000 fee invoices'),
    lesson: 'Give every payment one ID so retries are safe, and never let a slow outside service hold your servers hostage.',
  },
  {
    id: 'scholarship',
    title: 'Scholarship Last Date',
    org: 'Uptime Scholarship Portal',
    tagline: 'Uploads, queues and autosave',
    moment: 'At 11:50 PM the certificate upload fails, and the whole form is lost.',
    brief: 'Applications close at 11:59 PM. Each student fills a form and uploads an income certificate, which must be checked.',
    role: 'You run the portal on the last night. Nobody should lose an application because the site was busy.',
    difficulty: 'Intermediate',
    status: 'soon',
    xp: 200,
    coins: 50,
    people: { one: 'applicant', many: 'applicants' },
    outcomes: { good: 'submitted within 8 s', slow: 'submitted after a struggle', failed: 'lost their application' },
    goal: { goodPct: 85, text: 'At 11:50 PM, 85 of every 100 applicants submit within 8 seconds, and no application is lost.' },
    traffic: levels(
      { label: 'Calm', clock: 'A week before', perSecond: 2, detail: 'A few early applicants' },
      { label: 'Busy', clock: 'Last day, 6 PM', perSecond: 6, detail: 'Many applicants' },
      { label: '11:50 PM', clock: 'Last 10 minutes', perSecond: 15, detail: 'Everyone at the last minute' },
    ),
    budgetPerHour: 9,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'uploads',
        title: 'Where certificates go',
        help: 'Big files tie up a web server for as long as they take to arrive.',
        options: [
          { id: 'app', label: 'Through the web server', detail: 'Stored in the database', costPerHour: 0 },
          { id: 'storage', label: 'Straight to file storage', detail: 'The server only records it', costPerHour: PRICE.storage },
        ],
      },
      {
        id: 'checking',
        title: 'Checking certificates',
        help: 'Checking a certificate takes time. Does the applicant need to wait for it?',
        options: [
          { id: 'now', label: 'While they wait', detail: 'Check before replying', costPerHour: 0 },
          { id: 'queue', label: 'In the background', detail: 'Queue + worker', costPerHour: PRICE.cache + PRICE.worker },
        ],
      },
      {
        id: 'autosave',
        title: 'Saving the form',
        help: 'If Submit fails, is the typing lost?',
        options: [
          { id: 'off', label: 'Only on Submit', detail: 'A failure loses everything', costPerHour: 0 },
          { id: 'on', label: 'Autosave drafts', detail: 'Saved as they type', costPerHour: 0 },
        ],
      },
      servers('Portal servers'),
    ],
    truth: [
      { id: 'lost', label: 'Applications lost', mustBeZero: true },
      { id: 'submitted', label: 'Applications submitted' },
    ],
    bootSteps: BOOT('Opening the 2026 scholarship form'),
    lesson: 'Keep slow work out of the request: send files to storage, check them in the background, and save drafts so a failure costs nothing.',
  },
  {
    id: 'hospital-slots',
    title: 'Hospital Slots at 4 PM',
    org: 'City General Hospital',
    tagline: 'Rate limits and fairness',
    moment: 'Bots grab every appointment in seconds, and real patients get nothing.',
    brief: "Tomorrow's 200 outpatient slots open at 4:00 PM. Patients book from their phones, and scalper bots book thousands of times a second.",
    role: 'You run the booking site. Slots must go to real patients, not bots.',
    difficulty: 'Advanced',
    status: 'soon',
    xp: 250,
    coins: 60,
    people: { one: 'patient', many: 'patients' },
    outcomes: { good: 'got a clear answer within 5 s', slow: 'got an answer after a wait', failed: 'got an error or gave up' },
    goal: { goodPct: 85, text: 'Patients get at least 9 of every 10 slots, and 85 of every 100 patients get a clear answer within 5 seconds.' },
    traffic: levels(
      { label: 'Calm', clock: '3:55 PM', perSecond: 3, detail: 'Patients waiting' },
      { label: 'Busy', clock: '4:00 PM', perSecond: 8, detail: 'Slots just opened' },
      { label: 'Bot attack', clock: '4:00 PM', perSecond: 15, detail: 'Patients and scalper bots' },
    ),
    budgetPerHour: 7,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'limit',
        title: 'Requests per device',
        help: 'A person taps a few times a second. A bot can send hundreds.',
        options: [
          { id: 'none', label: 'No limit', detail: 'Anyone can send anything', costPerHour: 0 },
          { id: 'device', label: '2 per second', detail: 'Extra requests are refused', costPerHour: 0 },
        ],
      },
      {
        id: 'human',
        title: 'Human check',
        help: 'A quick check before booking that people can pass and simple bots cannot.',
        options: [
          { id: 'off', label: 'No check', detail: 'Book straight away', costPerHour: 0 },
          { id: 'on', label: 'Human check', detail: 'Prove you are a person', costPerHour: 0 },
        ],
      },
      servers('Booking servers'),
    ],
    truth: [
      { id: 'botSharePct', label: 'Slots taken by bots (%)' },
      { id: 'patientSlots', label: 'Slots for patients' },
    ],
    bootSteps: BOOT("Releasing tomorrow's 200 slots"),
    lesson: 'Fairness is a design choice. Limit what one device can do and make bots prove they are people.',
  },
  {
    id: 'train-tracker',
    title: 'Live Train Tracker',
    org: 'Metro City Suburban Rail',
    tagline: 'Push instead of polling',
    moment: "At rush hour the tracker freezes, and the train on your phone is a minute out of date.",
    brief: '40 suburban trains report their position every second. At rush hour, thousands of commuters keep the tracker open.',
    role: 'You run the tracker. Positions on every phone must stay fresh at rush hour.',
    difficulty: 'Advanced',
    status: 'soon',
    xp: 250,
    coins: 60,
    people: { one: 'commuter', many: 'commuters' },
    outcomes: { good: 'saw positions under 3 s old', slow: 'saw old positions', failed: 'saw nothing or an error' },
    goal: { goodPct: 90, text: 'At rush hour, 90 of every 100 commuters see train positions less than 3 seconds old.' },
    traffic: levels(
      { label: 'Calm', clock: '11 AM', perSecond: 3, detail: 'About 60 phones open' },
      { label: 'Busy', clock: '5 PM', perSecond: 10, detail: 'About 200 phones open' },
      { label: 'Rush hour', clock: '6 PM', perSecond: 25, detail: 'About 500 phones open' },
    ),
    budgetPerHour: 8,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'updates',
        title: 'How phones get updates',
        help: 'Asking every second sends the same question thousands of times, even when nothing changed.',
        options: [
          { id: 'poll', label: 'Phones ask every second', detail: 'Polling', costPerHour: 0 },
          { id: 'push', label: 'Server pushes changes', detail: 'One live stream per phone', costPerHour: 0 },
        ],
      },
      {
        id: 'reads',
        title: 'Where positions are read from',
        help: 'Only the latest position matters. Does it need a database query each time?',
        options: [
          { id: 'db', label: 'Database', detail: 'Query every time', costPerHour: 0 },
          { id: 'cache', label: 'Latest in Redis', detail: 'Memory, not disk', costPerHour: PRICE.cache },
        ],
      },
      servers('Tracker servers'),
    ],
    truth: [{ id: 'staleSec', label: 'Average age of positions (s)' }],
    bootSteps: BOOT('Putting 40 trains on the line'),
    lesson: 'When many people want the same changing data, push each change once instead of answering the same question again and again.',
  },
  {
    id: 'ration-shop',
    title: 'Village Ration Shop',
    org: 'Uptime District Fair Price Shops',
    tagline: 'Offline-first and syncing',
    moment: 'The network drops, and families are turned away without their rice.',
    brief: 'Three village shops check each ration card with the district server before handing out rice. In the monsoon, the network keeps dropping.',
    role: 'You design the shop system. Families must get their ration even when the network is down, and no card may be served twice.',
    difficulty: 'Advanced',
    status: 'soon',
    xp: 250,
    coins: 60,
    people: { one: 'family', many: 'families' },
    outcomes: { good: 'were served within 5 s', slow: 'were served after a wait', failed: 'were turned away' },
    goal: { goodPct: 90, text: 'During the storm, 90 of every 100 families are served, and no card gets two rations.' },
    traffic: levels(
      { label: 'Normal day', clock: 'Morning', perSecond: 2, detail: 'A steady line' },
      { label: 'Month start', clock: '1st of the month', perSecond: 6, detail: 'Long lines everywhere' },
      { label: 'Storm', clock: 'Monsoon', perSecond: 6, detail: 'The network keeps dropping' },
    ),
    budgetPerHour: 6,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'offline',
        title: 'When the network drops',
        help: 'Without the district server, the shop cannot check a card. Is waiting the only option?',
        options: [
          { id: 'online', label: 'Turn families away', detail: 'Online only', costPerHour: 0 },
          { id: 'offline', label: 'Serve offline', detail: 'Record now, sync later', costPerHour: 0 },
        ],
      },
      {
        id: 'rule',
        title: 'Offline rule',
        help: 'Offline, a shop cannot see what other shops did. One card could be served twice.',
        onlyWhen: { decision: 'offline', option: 'offline' },
        options: [
          { id: 'any', label: 'Any ration card', detail: 'Serve everyone', costPerHour: 0 },
          { id: 'home', label: "Only this shop's cards", detail: 'Others come back later', costPerHour: 0 },
        ],
      },
    ],
    truth: [
      { id: 'doubleServed', label: 'Cards served twice', mustBeZero: true },
      { id: 'turnedAway', label: 'Families turned away' },
    ],
    bootSteps: BOOT('Registering 20,000 ration cards'),
    lesson: 'Design for the network failing. Work offline where it is safe, and choose rules that cannot be broken while shops are cut off.',
  },
];

export function isDecisionActive(decision: DesignDecision, decisions: DesignDecisions) {
  return !decision.onlyWhen || decisions[decision.onlyWhen.decision] === decision.onlyWhen.option;
}

export function defaultDecisions(scenario: DesignScenario): DesignDecisions {
  return Object.fromEntries(scenario.decisions.map((d) => [d.id, d.options[0].id]));
}

/** Fills missing or inactive choices with defaults. Returns null if any choice is unknown. */
export function cleanDecisions(scenario: DesignScenario, supplied: unknown): DesignDecisions | null {
  if (supplied !== undefined && (typeof supplied !== 'object' || supplied === null)) return null;
  const given = (supplied ?? {}) as Record<string, unknown>;
  const known = new Set(scenario.decisions.map((d) => d.id));
  if (Object.keys(given).some((key) => !known.has(key))) return null;
  const decisions = defaultDecisions(scenario);
  for (const decision of scenario.decisions) {
    const value = given[decision.id];
    if (value === undefined) continue;
    if (typeof value !== 'string' || !decision.options.some((o) => o.id === value)) return null;
    decisions[decision.id] = value;
  }
  for (const decision of scenario.decisions) {
    if (!isDecisionActive(decision, decisions)) decisions[decision.id] = decision.options[0].id;
  }
  return decisions;
}

export function designCost(scenario: DesignScenario, decisions: DesignDecisions) {
  const total = scenario.decisions.reduce((sum, decision) => {
    if (!isDecisionActive(decision, decisions)) return sum;
    return sum + (decision.options.find((o) => o.id === decisions[decision.id])?.costPerHour ?? 0);
  }, scenario.baseCostPerHour);
  return Math.round(total * 100) / 100;
}

/** Turns a student's choices into what actually runs. Shared by the app (diagram) and the lab engine. */
export function livePlan(scenario: DesignScenario, d: DesignDecisions): LivePlan {
  const apps = Number(d.servers ?? 1);
  switch (scenario.id) {
    case 'results-day':
      return {
        apps,
        workers: 0,
        cache: d.results !== 'db',
        replica: false,
        extras: [],
        env: { INDEX: d.index === 'on' ? 'on' : 'off', RESULTS: d.results, LOGIN: d.login, OVERLOAD: d.overload },
        proxy: { waitingRoom: d.waiting === 'on' },
      };
    case 'tatkal':
      return {
        apps,
        workers: 0,
        cache: false,
        replica: false,
        // The bank is outside the student's system: it takes the fare, and takes its time.
        extras: ['bank'],
        env: { BOOKING: d.booking, SEATS: d.seats, DB_POOL: '10' },
        proxy: {},
      };
    case 'fee-payment':
      return {
        apps,
        workers: d.waiting === 'timeout' ? 1 : 0,
        cache: false,
        replica: false,
        extras: ['bank'],
        env: { RETRIES: d.retries, WAITING: d.waiting },
        proxy: {},
      };
    case 'scholarship':
      return {
        apps,
        workers: d.checking === 'queue' ? 1 : 0,
        cache: d.checking === 'queue',
        replica: false,
        extras: d.uploads === 'storage' ? ['storage'] : [],
        env: { UPLOADS: d.uploads, CHECKING: d.checking, AUTOSAVE: d.autosave },
        proxy: { uploadMb: 2, routes: d.uploads === 'storage' ? [{ path: '/files/', target: 'storage:3000' }] : [] },
      };
    case 'hospital-slots':
      return {
        apps,
        workers: 0,
        cache: false,
        replica: false,
        extras: [],
        env: { HUMAN: d.human },
        proxy: { rateLimitPerSecond: d.limit === 'device' ? 2 : undefined },
      };
    case 'train-tracker':
      return {
        apps,
        workers: 0,
        cache: d.reads === 'cache',
        replica: false,
        extras: ['updater'],
        env: { UPDATES: d.updates, READS: d.reads },
        proxy: { streamPaths: ['/api/stream'] },
      };
    case 'ration-shop':
      return {
        apps: 1,
        workers: 0,
        cache: false,
        replica: false,
        extras: ['shop1', 'shop2', 'shop3'],
        env: { OFFLINE: d.offline, RULE: d.rule ?? 'any' },
        proxy: { routes: [1, 2, 3].map((n) => ({ path: `/shop/${n}/`, target: `shop${n}:3000` })) },
      };
    default:
      return { apps, workers: 0, cache: false, replica: false, extras: [], env: {}, proxy: {} };
  }
}

export const liveScenario = (id: string) => designScenarios.find((s) => s.id === id) ?? null;
