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

const option = (id: string, label: string, detail: string, costPerHour = 0) => ({ id, label, detail, costPerHour });

const coreTraffic = (peak: string, detail: string) => levels(
  { label: 'Calm', clock: 'Before the rush', perSecond: 1, detail: 'Try the app yourself' },
  { label: 'Busy', clock: 'Getting busy', perSecond: 3, detail: 'Compare the first queues' },
  { label: peak, clock: 'Peak demand', perSecond: 6, detail },
);

export const designScenarios: DesignScenario[] = [
  {
    id: 'premiere-night', subject: 'cn', title: 'Premiere Night', org: 'Uptime Cinema',
    tagline: 'Computer Networks · CDNs, bitrate and buffering',
    moment: 'A new film premieres and the player keeps stopping.',
    brief: 'Viewers request video segments during a premiere. A distant origin can congest, and the viewer’s mobile connection can slow down independently.',
    role: 'Keep the stream playing through the premiere and a mobile data slowdown.',
    difficulty: 'Intermediate', status: 'live', xp: 200, coins: 50,
    people: { one: 'viewer', many: 'viewers' },
    outcomes: { good: 'started quickly and played without stalls', slow: 'waited or saw buffering', failed: 'could not start playback' },
    goal: { goodPct: 90, text: 'At least 90 of every 100 viewers start within 2 seconds and finish without rebuffering, within budget.' },
    traffic: coreTraffic('Premiere', 'Viewers arrive while mobile data slows down'),
    baseCostPerHour: 4, budgetPerHour: 7,
    decisions: [
      { id: 'delivery', title: 'Where segments come from', help: 'Edge servers shorten the path and share traffic that would otherwise reach one origin.',
        options: [option('origin', 'One origin', 'All viewers fetch the same segments from one region'), option('edge', 'Nearby CDN edges', 'Serve popular segments closer to viewers', 2)] },
      { id: 'quality', title: 'How the player selects quality', help: 'A connection that cannot sustain the selected bitrate drains the player’s buffer.',
        options: [option('fixed', 'Fixed high quality', 'Request HD throughout'), option('adaptive', 'Adaptive bitrate', 'Lower quality during a slowdown and recover when bandwidth returns')] },
      { id: 'buffer', title: 'How much to download before playing', help: 'A larger buffer can absorb a brief dip and increases startup delay.',
        options: [option('small', '2 seconds of video', 'Start after one segment'), option('large', '6 seconds of video', 'Build a larger cushion before starting')] },
    ],
    truth: [], bootSteps: BOOT('Preparing the premiere player'),
    siteHint: 'Replay the film under premiere traffic or weak mobile data. Watch the player, buffer and segment log.',
    lesson: 'Edge delivery relieves the origin. Adaptive bitrate helps when the viewer’s own connection slows down.',
  },
  {
    id: 'celebrity-hotspot', subject: 'dbms', title: 'Celebrity Hotspot', org: 'Uptime Social',
    tagline: 'DBMS · Hot keys, sharding and caching',
    moment: 'A viral post overloads one database shard while the others have room.',
    brief: 'Fans open and like one post at the same time. Ordinary posts share the same database fleet.',
    role: 'Keep reads and likes responsive while preserving one like per user.',
    difficulty: 'Intermediate', status: 'live', xp: 200, coins: 50,
    people: { one: 'fan', many: 'fans' },
    outcomes: { good: 'got a response within 1 s', slow: 'waited over 1 s', failed: 'received no response' },
    goal: { goodPct: 90, text: 'At least 90 of every 100 fans get an answer within 1 second across the read and like rushes, with one like per user and within budget.' },
    traffic: coreTraffic('Viral', 'Read and like requests converge on a single post'),
    baseCostPerHour: 4, budgetPerHour: 9,
    decisions: [
      { id: 'shards', title: 'Number of database shards', help: 'Extra shards help only if the routing key sends work to them.',
        options: [option('2', '2 shards', 'Start with two request queues'), option('4', '4 shards', 'Add two more queues', 2)] },
      { id: 'reads', title: 'How the feed reads popular posts', help: 'Caching popular content can absorb repeated reads while writes still reach the database.',
        options: [option('database', 'Read the database', 'Every open reaches its shard'), option('cache', 'Cache popular posts', 'Repeated opens use the cached post', 1.5)] },
      { id: 'likes', title: 'Where likes are written', help: 'A stable user bucket splits writes for one post across shards and keeps retries on the same shard.',
        options: [option('post', 'Shard by post ID', 'All likes for a post share one shard'), option('bucket', 'Shard likes by user bucket', 'Spread likes and combine shard totals when reading the count', 1)] },
    ],
    truth: [], bootSteps: BOOT('Preparing the feed and shard queues'),
    siteHint: 'Run a read rush and a like rush. Compare the viral post with the ordinary post and watch the shard queues.',
    lesson: 'A popular key remains concentrated when ordinary keys spread evenly. Read caching and write partitioning address different workloads.',
  },
  {
    id: 'print-shop', subject: 'os', title: 'Print Shop at Submission Time', org: 'Uptime Campus Print',
    tagline: 'Operating Systems · Scheduling, waiting time and starvation',
    moment: 'One large project blocks short forms, or short jobs keep overtaking the project.',
    brief: 'A campus print shop has one printer. A 60-page project and three one-page forms arrive together, with more forms arriving during the rush.',
    role: 'Get forms out quickly while making sure the long job gets its turn.',
    difficulty: 'Starter', status: 'live', xp: 150, coins: 40,
    people: { one: 'queue', many: 'queues' },
    outcomes: { good: 'served the forms quickly and started the project on time', slow: 'made forms or the project wait', failed: 'did not finish printing' },
    goal: { goodPct: 90, text: 'In at least 90 of every 100 queues, the first three forms finish within 3 seconds and the project starts within 5 seconds.' },
    traffic: coreTraffic('Deadline rush', 'One-page forms keep arriving'),
    baseCostPerHour: 4, budgetPerHour: 4,
    decisions: [
      { id: 'schedule', title: 'Which job the printer takes next', help: 'The printer finishes its current job before choosing another. Shortest job first reduces form waits but can keep overtaking the project.',
        options: [option('fifo', 'First come, first served', 'Print in arrival order'), option('short', 'Shortest job first', 'Print the fewest pages next'), option('aging', 'Shortest job first with aging', 'Promote jobs that have waited 5 seconds')] },
    ],
    truth: [], bootSteps: BOOT('Loading the printer queue'),
    siteHint: 'Send the project and forms, then replay with more forms arriving. Watch each job move through the printer.',
    lesson: 'Shortest job first can reduce waits for small jobs. Aging gives a waiting long job its turn.',
  },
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
    tagline: 'Idempotency, timeouts and async work',
    moment: 'The bank is slow, the student taps Pay twice, and the fee is charged twice.',
    brief: "It is the last day to pay the ₹48,500 semester fee. The bank's payment gateway gets slower as more students pay.",
    role: 'You run the fee portal. Every invoice must be charged once, even when a student taps Pay again.',
    difficulty: 'Intermediate',
    status: 'live',
    xp: 200,
    coins: 50,
    people: { one: 'student', many: 'students' },
    outcomes: { good: 'received a status within 6 s and eventually paid once', slow: 'paid once, but got a late response', failed: 'were charged twice, got an error or gave up' },
    goal: { goodPct: 85, text: 'In the last-hour rush, nobody is charged twice. At least 85 of every 100 students get a pending status or receipt within 6 seconds and eventually pay once, within budget.' },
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
        title: 'Duplicate payment protection',
        help: 'A retry and a new payment look the same to the bank unless something links them. Where do you stop the second charge: in the browser, at the bank, or in your own database?',
        options: [
          { id: 'new', label: 'None', detail: 'New payment ID on every request', costPerHour: 0 },
          { id: 'button', label: 'Disable the Pay button', detail: 'Client side only. A reload resends', costPerHour: 0 },
          { id: 'key', label: 'Idempotency key', detail: 'Invoice ID as the key. The bank dedupes', costPerHour: 0 },
          { id: 'unique', label: 'UNIQUE(invoice) in the portal DB', detail: 'INSERT first. Duplicates never reach the bank', costPerHour: 0 },
        ],
      },
      {
        id: 'waiting',
        title: 'Calling the bank',
        help: 'The bank takes up to 7 s at the last hour. A synchronous call holds a request slot that whole time. A timeout frees the student but not the bank: the charge still goes through.',
        options: [
          { id: 'wait', label: 'Synchronous', detail: 'Hold the request until the bank settles', costPerHour: 0 },
          { id: 'deadline', label: 'Synchronous, 3 s timeout', detail: 'Return 504 after 3 s. The bank may still charge', costPerHour: 0 },
          { id: 'timeout', label: 'Async: 202 Accepted', detail: 'Reply "pending" now, confirm later', costPerHour: 0 },
        ],
      },
      {
        id: 'confirm',
        title: 'Confirming pending payments',
        help: 'After a 202, something must mark the payment as confirmed once the bank settles. A worker costs money but runs on its own. Confirming on read is free, but only happens when someone checks.',
        onlyWhen: { decision: 'waiting', option: 'timeout' },
        options: [
          { id: 'worker', label: 'Background worker', detail: 'Polls the ledger every 300 ms', costPerHour: PRICE.worker },
          { id: 'onread', label: 'Confirm on read', detail: 'The receipt API settles it when asked', costPerHour: 0 },
        ],
      },
      {
        id: 'slots',
        title: 'Concurrent requests per server',
        help: 'Each server handles a fixed number of requests at once, like a thread pool. Waiting requests queue, and after 5 s the server answers "busy". More slots need more memory.',
        options: [
          { id: '16', label: '16 slots', detail: 'Default pool size', costPerHour: 0 },
          { id: '64', label: '64 slots', detail: 'Bigger pool, more memory', costPerHour: PRICE.storage },
        ],
      },
      servers('Portal servers'),
    ],
    truth: [
      { id: 'doubleCharged', label: 'Students charged twice', mustBeZero: true },
      { id: 'overcharged', label: 'Extra money taken', unit: 'rupees' },
      { id: 'paid', label: 'Invoices paid' },
      { id: 'pending', label: 'Invoices awaiting confirmation' },
    ],
    bootSteps: BOOT('Opening the practice bank ledger'),
    siteHint: 'Pay your fee, then tap Pay again while the bank is slow. Watch the bank SMS on your phone and the live board turn red, even when the crowd is at its peak.',
    lesson: 'Make retries safe on the server (an idempotency key or a unique constraint), not just in the browser. A timeout does not cancel a payment. Reply 202 and confirm in the background, so a slow bank cannot hold your servers hostage.',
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
    tagline: 'Polling, long polling and push',
    moment: 'At the 6 PM rush the tracker freezes, and the train on your phone is a minute out of date.',
    brief: '40 suburban trains on 4 lines report their position every second. At the evening rush, about 600 commuters keep the tracker open on their phones, and every position is also kept in a history table.',
    role: 'You run the tracker. Every phone must show positions less than 3 seconds old, even at the rush.',
    difficulty: 'Advanced',
    status: 'live',
    xp: 250,
    coins: 60,
    people: { one: 'commuter', many: 'commuters' },
    outcomes: { good: 'saw positions under 3 s old', slow: 'saw old positions', failed: 'saw nothing or an error' },
    goal: { goodPct: 90, text: 'At the 6 PM rush, 90 of every 100 commuters see train positions less than 3 seconds old almost all the time, within budget.' },
    traffic: levels(
      { label: 'Calm', clock: '11 AM', perSecond: 3, detail: 'About 70 phones open' },
      { label: 'Busy', clock: '5 PM', perSecond: 10, detail: 'About 240 phones open' },
      { label: 'Rush hour', clock: '6 PM', perSecond: 25, detail: 'About 600 phones open' },
    ),
    budgetPerHour: 8,
    baseCostPerHour: PRICE.loadBalancer + PRICE.database,
    decisions: [
      {
        id: 'updates',
        title: 'How phones get positions',
        help: 'Trains move every second. Polling asks again and again whether anything changed. Long polling holds each request until something does. Server-Sent Events keep one stream open and push each change.',
        options: [
          { id: 'poll1', label: 'Short polling, every 1 s', detail: 'GET /api/trains every second', costPerHour: 0 },
          { id: 'poll5', label: 'Short polling, every 5 s', detail: 'Fewer requests, older positions', costPerHour: 0 },
          { id: 'long', label: 'Long polling', detail: 'Server holds the request until trains move', costPerHour: 0 },
          { id: 'sse', label: 'Server-Sent Events', detail: 'One open stream per phone. Server pushes', costPerHour: 0 },
        ],
      },
      {
        id: 'reads',
        title: 'Where the latest positions are read from',
        help: 'The history table has hours of rows. "Latest per train" there is a SELECT DISTINCT ON that sorts the whole table. Redis keeps only the latest snapshot, and publishes a message on every update.',
        options: [
          { id: 'db', label: 'History table in Postgres', detail: 'SELECT DISTINCT ON (train) … ORDER BY at DESC', costPerHour: 0 },
          { id: 'cache', label: 'Latest snapshot in Redis', detail: 'GET one key. Pub/sub on every update', costPerHour: PRICE.cache },
        ],
      },
      {
        id: 'fanout',
        title: 'How each server reads them',
        help: 'Six hundred phones want the same 40 positions. Does every request read the store, or does each server read once per update and send the same JSON to everyone?',
        options: [
          { id: 'each', label: 'Every request reads the store', detail: 'One read per poll or pushed event', costPerHour: 0 },
          { id: 'shared', label: 'One shared read per update', detail: 'Read once per server, fan out from memory', costPerHour: 0 },
        ],
      },
      servers('Tracker servers'),
    ],
    truth: [
      { id: 'ageMs', label: 'Average age of positions on phones (ms)' },
      { id: 'phones', label: 'Phones watching now' },
    ],
    bootSteps: BOOT('Loading 2 hours of train history and putting 40 trains on the line'),
    siteHint: 'Tap a train to follow it, and watch "Your phone on the network". When the tracker falls behind, the trains freeze and the badge turns red.',
    lesson: 'When many people want the same changing data, read it once and push each change, instead of answering the same question from every phone every second.',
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
    case 'premiere-night':
    case 'celebrity-hotspot':
    case 'print-shop':
      return { apps, workers: 0, cache: false, replica: false, extras: [], env: { SIMULATION_DESIGN: JSON.stringify(d) }, proxy: {} };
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
        // Only "Async" with "Background worker" runs a worker.
        workers: d.waiting === 'timeout' && (d.confirm ?? 'worker') === 'worker' ? 1 : 0,
        cache: false,
        replica: false,
        extras: ['bank'],
        env: { RETRIES: d.retries, WAITING: d.waiting, CONFIRM: d.confirm ?? 'worker', SLOTS: d.slots ?? '16' },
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
        env: { UPDATES: d.updates, READS: d.reads, FANOUT: d.fanout ?? 'each' },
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

export const systemDesignScenarios = designScenarios.filter((scenario) => !scenario.subject);
export const liveScenario = (id: string) => designScenarios.find((s) => s.id === id) ?? null;
