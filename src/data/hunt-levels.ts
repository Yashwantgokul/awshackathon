import type { HuntLevel, HuntText } from '@/types/hunt';

/** Random helpers, seeded per student and room so keys and files differ. */
export interface HuntBuildContext {
  key: string;
  decoy: () => string;
  int: (min: number, max: number) => number;
  pick: <T>(list: readonly T[]) => T;
  shuffle: <T>(list: readonly T[]) => T[];
}

export interface HuntLevelData extends HuntLevel {
  solution: string[];
  learned: HuntText;
  build: (ctx: HuntBuildContext) => Record<string, string>;
}

const t = (en: string, ta: string): HuntText => ({ en, ta });

const NAMES = [
  'Anbu', 'Bala', 'Chitra', 'Divya', 'Elango', 'Fathima', 'Gopi', 'Hari', 'Indhu', 'Jaya', 'Kavin',
  'Lakshmi', 'Mani', 'Nandhini', 'Oviya', 'Pavithra', 'Ragu', 'Sindhu', 'Thamizh', 'Uma', 'Vasanth', 'Yazhini',
];

const roll = (n: number) => String(n).padStart(3, '0');

/**
 * Original rooms for Kurinji, the school's old server. Every room teaches one
 * Linux skill, and the shell's unlock command checks the key it receives.
 */
export const huntLevels: HuntLevelData[] = [
  {
    id: 'front-desk',
    number: 1,
    room: t('The Front Desk', 'முன் மேசை'),
    story: t(
      "Kurinji, our school's old server, has gone silent. Before retiring, the caretaker locked every room and left a note at the front desk.",
      'நம் பள்ளியின் பழைய சர்வர் குறிஞ்சி அமைதியாகிவிட்டது. ஓய்வு பெறும் முன், காப்பாளர் ஒவ்வொரு அறையையும் பூட்டி, முன் மேசையில் ஒரு குறிப்பை வைத்துச் சென்றார்.',
    ),
    goal: t('Read the note and unlock the next room.', 'குறிப்பைப் படித்து அடுத்த அறையைத் திறக்கவும்.'),
    skills: ['ls', 'cat'],
    chips: ['ls', 'cat note.txt'],
    xp: 30,
    coins: 5,
    hints: [
      t('Type ls to see what is on the desk.', 'மேசையில் என்ன இருக்கிறது என்று பார்க்க ls என்று தட்டச்சு செய்யவும்.'),
      t('cat shows what is inside a file. Try cat note.txt', 'கோப்பின் உள்ளே இருப்பதை cat காட்டும். cat note.txt முயற்சிக்கவும்.'),
      t('Send the note to the lock: cat note.txt | unlock', 'குறிப்பைப் பூட்டுக்கு அனுப்பவும்: cat note.txt | unlock'),
    ],
    solution: ['cat note.txt | unlock'],
    learned: t(
      "ls lists files, cat reads them, and | sends one command's output into another.",
      'ls கோப்புகளைப் பட்டியலிடும், cat அவற்றைப் படிக்கும், | ஒரு கட்டளையின் வெளியீட்டை மற்றொன்றுக்கு அனுப்பும்.',
    ),
    build: ({ key }) => ({
      'welcome.txt': 'Welcome to Kurinji.\nPlease sign in at the front desk.\n',
      'note.txt': `To whoever finds this,\nI locked each room before I left.\nHere is the first key:\n\n${key}\n\n- The Caretaker\n`,
    }),
  },
  {
    id: 'filing-cabinet',
    number: 2,
    room: t('The Filing Cabinet', 'கோப்பு அலமாரி'),
    story: t(
      'This room holds a cabinet with a drawer for every year. A notice says which year matters.',
      'இந்த அறையில் ஒவ்வொரு ஆண்டுக்கும் ஒரு இழுப்பறை கொண்ட அலமாரி உள்ளது. எந்த ஆண்டு முக்கியம் என்று ஓர் அறிவிப்பு சொல்கிறது.',
    ),
    goal: t("Find the right year's drawer and use its key.", 'சரியான ஆண்டின் இழுப்பறையைக் கண்டுபிடித்து அதன் சாவியைப் பயன்படுத்தவும்.'),
    skills: ['cd', 'pwd'],
    chips: ['ls', 'cat notice.txt', 'cd cabinet', 'cd ..'],
    xp: 30,
    coins: 5,
    hints: [
      t('Read notice.txt to learn the year.', 'ஆண்டை அறிய notice.txt-ஐப் படிக்கவும்.'),
      t('Move into a folder with cd, for example cd cabinet. Use ls to look around.', 'cd கொண்டு கோப்புறைக்குள் செல்லவும், உதாரணம் cd cabinet. சுற்றிப் பார்க்க ls பயன்படுத்தவும்.'),
      t('Use the year from the notice: cat cabinet/YEAR/receipt.txt | unlock', 'அறிவிப்பில் உள்ள ஆண்டைப் பயன்படுத்தவும்: cat cabinet/YEAR/receipt.txt | unlock'),
    ],
    solution: ['cat notice.txt', 'cat cabinet/<year>/receipt.txt | unlock'],
    learned: t(
      'cd moves between folders, and paths like cabinet/1987 reach deep folders in one step.',
      'cd கோப்புறைகளுக்கு இடையே நகர்த்தும். cabinet/1987 போன்ற பாதைகள் உள்ளே இருக்கும் கோப்புறையை ஒரே படியில் அடையும்.',
    ),
    build: ({ key, decoy, pick }) => {
      const years = [1979, 1985, 1987, 1992, 1998, 2004];
      const year = pick(years);
      const files: Record<string, string> = {
        'notice.txt': `The key is filed under the year this school opened.\nOur school opened in ${year}.\n`,
      };
      years.forEach((y) => {
        files[`cabinet/${y}/receipt.txt`] = `Receipt for ${y}\nDrawer code: ${y === year ? key : decoy()}\n`;
      });
      return files;
    },
  },
  {
    id: 'hidden-shelf',
    number: 3,
    room: t('The Hidden Shelf', 'மறைவான அடுக்கு'),
    story: t(
      'The caretaker kept a spare key on the shelf, but a plain look shows only books.',
      'காப்பாளர் ஓர் உதிரிச் சாவியை அடுக்கில் வைத்தார், ஆனால் சாதாரணமாகப் பார்த்தால் புத்தகங்கள் மட்டுமே தெரியும்.',
    ),
    goal: t('Find the hidden file on the shelf.', 'அடுக்கில் மறைந்திருக்கும் கோப்பைக் கண்டுபிடிக்கவும்.'),
    skills: ['ls -a'],
    chips: ['ls', 'cat note.txt', 'ls shelf'],
    xp: 40,
    coins: 5,
    hints: [
      t('File names that start with a dot are hidden from plain ls.', 'புள்ளியில் தொடங்கும் கோப்புப் பெயர்கள் சாதாரண ls-இல் தெரியாது.'),
      t('ls -a shows everything, including hidden files. Try ls -a shelf', 'ls -a மறைந்த கோப்புகள் உட்பட அனைத்தையும் காட்டும். ls -a shelf முயற்சிக்கவும்.'),
      t('Read it and send it to the lock: cat shelf/.spare-key | unlock', 'அதைப் படித்துப் பூட்டுக்கு அனுப்பவும்: cat shelf/.spare-key | unlock'),
    ],
    solution: ['ls -a shelf', 'cat shelf/.spare-key | unlock'],
    learned: t('Hidden files start with a dot, and ls -a reveals them.', 'மறைந்த கோப்புகள் புள்ளியில் தொடங்கும். ls -a அவற்றைக் காட்டும்.'),
    build: ({ key }) => ({
      'note.txt': 'I keep the spare key on the shelf, out of plain sight.\n',
      'shelf/atlas.txt': 'A dusty atlas of Tamil Nadu.\n',
      'shelf/poems.txt': 'A collection of Sangam poems.\n',
      'shelf/.spare-key': `${key}\n`,
    }),
  },
  {
    id: 'attendance-register',
    number: 4,
    room: t('The Attendance Register', 'வருகைப் பதிவேடு'),
    story: t(
      'The register has 150 rows, and every row has a code. Only the person marked keeper holds the real key.',
      'பதிவேட்டில் 150 வரிகள் உள்ளன, ஒவ்வொன்றிலும் ஒரு குறியீடு உள்ளது. keeper எனக் குறிக்கப்பட்டவரிடம் மட்டுமே உண்மையான சாவி உள்ளது.',
    ),
    goal: t("Find the keeper's row.", 'keeper இருக்கும் வரியைக் கண்டுபிடிக்கவும்.'),
    skills: ['grep'],
    chips: ['ls', 'head register.txt', 'grep '],
    xp: 40,
    coins: 10,
    hints: [
      t('cat shows too much here. You need to search.', 'இங்கே cat அதிகமாகக் காட்டும். தேட வேண்டும்.'),
      t('grep word file prints only the lines containing that word.', 'grep சொல் கோப்பு என்பது அந்தச் சொல் உள்ள வரிகளை மட்டும் காட்டும்.'),
      t('Search and send it to the lock: grep keeper register.txt | unlock', 'தேடிப் பூட்டுக்கு அனுப்பவும்: grep keeper register.txt | unlock'),
    ],
    solution: ['grep keeper register.txt | unlock'],
    learned: t('grep finds matching lines in files of any size.', 'எவ்வளவு பெரிய கோப்பிலும் பொருந்தும் வரிகளை grep கண்டுபிடிக்கும்.'),
    build: ({ key, decoy, int, pick }) => {
      const target = int(20, 140);
      const rows = Array.from({ length: 150 }, (_, i) =>
        i === target
          ? `${roll(i + 1)} ${pick(NAMES)} keeper ${key}`
          : `${roll(i + 1)} ${pick(NAMES)} ${pick(['present', 'present', 'present', 'absent'])} ${decoy()}`,
      );
      return { 'register.txt': `${rows.join('\n')}\n` };
    },
  },
  {
    id: 'lost-parcel',
    number: 5,
    room: t('The Lost Parcel', 'தொலைந்த பார்சல்'),
    story: t(
      'A parcel came for the caretaker and was misplaced somewhere in the store room.',
      'காப்பாளருக்கு வந்த ஒரு பார்சல் கிடங்கு அறையில் எங்கோ தவறி வைக்கப்பட்டது.',
    ),
    goal: t('Locate the file ending in .parcel and use its key.', '.parcel என முடியும் கோப்பைக் கண்டுபிடித்து அதன் சாவியைப் பயன்படுத்தவும்.'),
    skills: ['find'],
    chips: ['ls', 'ls store', 'find store'],
    xp: 50,
    coins: 10,
    hints: [
      t('There are too many folders to check by hand.', 'கையால் பார்க்க முடியாத அளவுக்கு நிறைய கோப்புறைகள் உள்ளன.'),
      t('find store -name "*.parcel" searches every folder. The * matches any name.', 'find store -name "*.parcel" எல்லாக் கோப்புறைகளிலும் தேடும். * எந்தப் பெயருக்கும் பொருந்தும்.'),
      t('Run that find command, then cat the path it prints and pipe it to unlock.', 'அந்த find கட்டளையை இயக்கி, அது காட்டும் பாதையை cat செய்து unlock-க்கு அனுப்பவும்.'),
    ],
    solution: ['find store -name "*.parcel"', 'cat <that path> | unlock'],
    learned: t('find searches a whole folder tree by name.', 'find ஒரு முழு கோப்புறை அமைப்பிலும் பெயரால் தேடும்.'),
    build: ({ key, decoy, int, pick }) => {
      const rooms = ['room-a', 'room-b', 'room-c'];
      const shelves = ['shelf-1', 'shelf-2', 'shelf-3'];
      const files: Record<string, string> = {};
      rooms.forEach((room) =>
        shelves.forEach((shelf) => {
          for (let i = 1; i <= 3; i += 1) {
            files[`store/${room}/${shelf}/box-${i}.txt`] = `Stock label: ${decoy()}\n`;
          }
        }),
      );
      files[`store/${pick(rooms)}/${pick(shelves)}/delivery-${int(10, 99)}.parcel`] = `Parcel for the caretaker.\nInside: ${key}\n`;
      return files;
    },
  },
  {
    id: 'generator-log',
    number: 6,
    room: t('The Generator Log', 'ஜெனரேட்டர் பதிவு'),
    story: t(
      'The generator writes a new code each time it starts. Only its most recent code works.',
      'ஜெனரேட்டர் ஒவ்வொரு முறை இயங்கும்போதும் புதிய குறியீட்டை எழுதும். கடைசிக் குறியீடு மட்டுமே வேலை செய்யும்.',
    ),
    goal: t('Get the newest code from the log.', 'பதிவிலிருந்து புதிய குறியீட்டை எடுக்கவும்.'),
    skills: ['head', 'tail'],
    chips: ['ls', 'head generator.log', 'tail generator.log'],
    xp: 50,
    coins: 10,
    hints: [
      t('New log entries are added at the bottom.', 'புதிய பதிவுகள் கீழே சேர்க்கப்படும்.'),
      t('tail shows the end of a file. tail -n 1 shows just the last line.', 'tail கோப்பின் இறுதியைக் காட்டும். tail -n 1 கடைசி வரியை மட்டும் காட்டும்.'),
      t('Send it to the lock: tail -n 1 generator.log | unlock', 'பூட்டுக்கு அனுப்பவும்: tail -n 1 generator.log | unlock'),
    ],
    solution: ['tail -n 1 generator.log | unlock'],
    learned: t(
      'head reads the start of a file and tail reads the end, which is ideal for logs.',
      'head கோப்பின் தொடக்கத்தையும் tail இறுதியையும் படிக்கும். பதிவுகளுக்கு இது மிகவும் உதவும்.',
    ),
    build: ({ key, decoy, int }) => {
      const rows = Array.from({ length: 200 }, (_, i) => {
        const time = `${String(int(5, 9)).padStart(2, '0')}:${String(int(0, 59)).padStart(2, '0')}`;
        return `day ${roll(i + 1)} ${time} started, code ${i === 199 ? key : decoy()}`;
      });
      return { 'generator.log': `${rows.join('\n')}\n` };
    },
  },
  {
    id: 'top-of-class',
    number: 7,
    room: t('Top of the Class', 'வகுப்பில் முதலிடம்'),
    story: t(
      'The prize cupboard opens with the code of the student who scored the highest mark.',
      'அதிக மதிப்பெண் பெற்ற மாணவரின் குறியீட்டால் பரிசு அலமாரி திறக்கும்.',
    ),
    goal: t('Find the top mark in marks.txt.', 'marks.txt-இல் அதிக மதிப்பெண்ணைக் கண்டுபிடிக்கவும்.'),
    skills: ['sort -n', '|'],
    chips: ['ls', 'head marks.txt', 'sort '],
    xp: 60,
    coins: 15,
    hints: [
      t('sort puts lines in order, but plain sort treats 100 as smaller than 20.', 'sort வரிகளை வரிசைப்படுத்தும். ஆனால் சாதாரண sort 100-ஐ 20-ஐ விடச் சிறியதாகக் கருதும்.'),
      t('sort -n sorts by number, so the highest mark ends up last.', 'sort -n எண் வரிசையில் அடுக்கும். அதனால் அதிக மதிப்பெண் கடைசியில் வரும்.'),
      t('Chain them: sort -n marks.txt | tail -n 1 | unlock', 'இவற்றை இணைக்கவும்: sort -n marks.txt | tail -n 1 | unlock'),
    ],
    solution: ['sort -n marks.txt | tail -n 1 | unlock'],
    learned: t(
      'Pipes chain small tools together, and sort -n orders numbers correctly.',
      'பைப்புகள் சிறிய கருவிகளை இணைக்கும். sort -n எண்களைச் சரியாக வரிசைப்படுத்தும்.',
    ),
    build: ({ key, decoy, pick, shuffle }) => {
      const marks = shuffle(Array.from({ length: 94 }, (_, i) => i + 5)).slice(0, 59);
      const rows = marks.map((mark) => `${mark} ${pick(NAMES)} ${decoy()}`);
      rows.push(`100 ${pick(NAMES)} ${key}`);
      return { 'marks.txt': `${shuffle(rows).join('\n')}\n` };
    },
  },
  {
    id: 'busiest-token',
    number: 8,
    room: t('The Busiest Token', 'அதிகம் வந்த டோக்கன்'),
    story: t(
      'Students hand in tokens at the canteen. The token handed in most often opens this room.',
      'மாணவர்கள் உணவகத்தில் டோக்கன்களைக் கொடுக்கிறார்கள். அதிக முறை கொடுக்கப்பட்ட டோக்கன் இந்த அறையைத் திறக்கும்.',
    ),
    goal: t('Count the tokens and find the most common one.', 'டோக்கன்களை எண்ணி அதிகம் வந்ததைக் கண்டுபிடிக்கவும்.'),
    skills: ['uniq -c', 'sort'],
    chips: ['ls', 'head tokens.txt', 'sort tokens.txt'],
    xp: 60,
    coins: 15,
    hints: [
      t('uniq -c counts repeated lines, but they must be next to each other.', 'uniq -c மீண்டும் வரும் வரிகளை எண்ணும், ஆனால் அவை அடுத்தடுத்து இருக்க வேண்டும்.'),
      t('Sort first: sort tokens.txt | uniq -c', 'முதலில் வரிசைப்படுத்தவும்: sort tokens.txt | uniq -c'),
      t('Rank the counts: sort tokens.txt | uniq -c | sort -n | tail -n 1 | unlock', 'எண்ணிக்கையை வரிசைப்படுத்தவும்: sort tokens.txt | uniq -c | sort -n | tail -n 1 | unlock'),
    ],
    solution: ['sort tokens.txt | uniq -c | sort -n | tail -n 1 | unlock'],
    learned: t(
      'sort | uniq -c | sort -n is the classic way to find what appears most.',
      'அதிகம் வருவதைக் கண்டுபிடிக்க sort | uniq -c | sort -n ஒரு சிறந்த வழி.',
    ),
    build: ({ key, decoy, int, shuffle }) => {
      // One decoy stays in a run and the key is never adjacent, so uniq without sort always misleads.
      const groups: string[][] = [];
      for (let i = 0; i < 14; i += 1) {
        const token = decoy();
        const run = Array.from({ length: int(3, 11) }, () => token);
        if (i === 0) groups.push(run);
        else run.forEach((value) => groups.push([value]));
      }
      const mixed = shuffle(groups);
      const gaps = new Set(shuffle(Array.from({ length: mixed.length + 1 }, (_, i) => i)).slice(0, int(13, 16)));
      const tokens: string[] = [];
      for (let i = 0; i <= mixed.length; i += 1) {
        if (gaps.has(i)) tokens.push(key);
        if (i < mixed.length) tokens.push(...mixed[i]);
      }
      return { 'tokens.txt': `${tokens.join('\n')}\n` };
    },
  },
  {
    id: 'static-radio',
    number: 9,
    room: t('Static on the Radio', 'இரைச்சல் நிறைந்த வானொலி'),
    story: t(
      'The old radio log is full of static. Somewhere in the noise is one clear message.',
      'பழைய வானொலிப் பதிவு முழுவதும் இரைச்சல். அதற்குள் ஒரே ஒரு தெளிவான செய்தி உள்ளது.',
    ),
    goal: t('Remove the noise to reveal the message.', 'இரைச்சலை நீக்கிச் செய்தியைக் கண்டுபிடிக்கவும்.'),
    skills: ['grep -v'],
    chips: ['ls', 'head radio.log', 'grep '],
    xp: 70,
    coins: 15,
    hints: [
      t('Every noisy line contains the word STATIC.', 'இரைச்சல் உள்ள ஒவ்வொரு வரியிலும் STATIC என்ற சொல் இருக்கும்.'),
      t('grep -v shows only the lines that do NOT match.', 'grep -v பொருந்தாத வரிகளை மட்டும் காட்டும்.'),
      t('Filter and unlock: grep -v STATIC radio.log | unlock', 'வடிகட்டித் திறக்கவும்: grep -v STATIC radio.log | unlock'),
    ],
    solution: ['grep -v STATIC radio.log | unlock'],
    learned: t(
      "grep -v removes what you don't want, which is often easier than searching for what you do.",
      'grep -v தேவையில்லாததை நீக்கும். தேவையானதைத் தேடுவதை விட இது பல நேரம் எளிது.',
    ),
    build: ({ key, decoy, int }) => {
      const target = int(25, 110);
      const rows = Array.from({ length: 120 }, (_, i) =>
        i === target ? `signal clear, the door code is ${key}` : `~~ STATIC ~~ ${decoy()} ~~`,
      );
      return { 'radio.log': `${rows.join('\n')}\n` };
    },
  },
  {
    id: 'caretaker-vault',
    number: 10,
    room: t("The Caretaker's Vault", 'காப்பாளரின் பெட்டகம்'),
    story: t(
      'The last door. The caretaker hid a master ledger in the vault and wrote the final key backwards.',
      'இதுவே கடைசிக் கதவு. காப்பாளர் ஒரு முதன்மைப் பேரேட்டைப் பெட்டகத்தில் மறைத்து, இறுதிச் சாவியைத் தலைகீழாக எழுதினார்.',
    ),
    goal: t("Find the hidden ledger, take the caretaker's entry, and reverse it.", 'மறைந்த பேரேட்டைக் கண்டுபிடித்து, காப்பாளரின் பதிவை எடுத்து, அதைத் தலைகீழாக்கவும்.'),
    skills: ['find', 'grep', 'cut', 'rev'],
    chips: ['ls', 'ls vault', 'find vault'],
    xp: 120,
    coins: 25,
    hints: [
      t('Hidden files still show up in find. Try find vault -name ".*"', 'மறைந்த கோப்புகளும் find-இல் தெரியும். find vault -name ".*" முயற்சிக்கவும்.'),
      t('Rows look like id:owner:code. grep the caretaker, then cut -d: -f3 keeps only the code.', 'வரிகள் id:owner:code வடிவில் இருக்கும். caretaker-ஐ grep செய்து, cut -d: -f3 மூலம் குறியீட்டை மட்டும் எடுக்கவும்.'),
      t('rev reverses text: grep caretaker FILE | cut -d: -f3 | rev | unlock', 'rev உரையைத் தலைகீழாக்கும்: grep caretaker FILE | cut -d: -f3 | rev | unlock'),
    ],
    solution: ['find vault -name ".*"', 'grep caretaker <that path> | cut -d: -f3 | rev | unlock'],
    learned: t(
      'You combined find, grep, cut and rev. Real system admins solve problems this way.',
      'find, grep, cut, rev ஆகியவற்றை இணைத்தீர்கள். உண்மையான கணினி நிர்வாகிகள் இப்படித்தான் சிக்கல்களைத் தீர்க்கிறார்கள்.',
    ),
    build: ({ key, decoy, int, pick }) => {
      const reverse = (text: string) => [...text].reverse().join('');
      const owners = ['clerk', 'librarian', 'warden', 'accountant', 'teacher'];
      const ledger = (rows: number) =>
        Array.from({ length: rows }, (_, i) => `${i + 1}:${pick(owners)}:${reverse(decoy())}`);
      const folders = ['archive/2019', 'archive/2021', 'archive/2023', 'safe/top', 'safe/bottom'];
      const files: Record<string, string> = {};
      folders.forEach((folder) => {
        files[`vault/${folder}/ledger.txt`] = `${ledger(12).join('\n')}\n`;
      });
      const master = ledger(30);
      const row = int(5, 25);
      master[row] = `${row + 1}:caretaker:${reverse(key)}`;
      files[`vault/${pick(folders)}/.master.ledger`] = `${master.join('\n')}\n`;
      return files;
    },
  },
];
