// src/data/hunt-levels.ts
var t = (en) => ({ en });
var NAMES = [
  "Anbu",
  "Bala",
  "Chitra",
  "Divya",
  "Elango",
  "Fathima",
  "Gopi",
  "Hari",
  "Indhu",
  "Jaya",
  "Kavin",
  "Lakshmi",
  "Mani",
  "Nandhini",
  "Oviya",
  "Pavithra",
  "Ragu",
  "Sindhu",
  "Thamizh",
  "Uma",
  "Vasanth",
  "Yazhini"
];
var roll = (n) => String(n).padStart(3, "0");
var huntLevels = [
  {
    id: "front-desk",
    number: 1,
    room: t("The Front Desk"),
    story: t(
      "Kurinji, our school's old server, has gone silent. Before retiring, the caretaker locked every room and left a note at the front desk."
    ),
    goal: t("Read the note and unlock the next room."),
    skills: ["ls", "cat"],
    chips: ["ls", "cat note.txt"],
    xp: 30,
    coins: 5,
    hints: [
      t("Type ls to see what is on the desk."),
      t("cat shows what is inside a file. Try cat note.txt"),
      t("Send the note to the lock: cat note.txt | unlock")
    ],
    solution: ["cat note.txt | unlock"],
    learned: t(
      "ls lists files, cat reads them, and | sends one command's output into another."
    ),
    build: ({ key }) => ({
      "welcome.txt": "Welcome to Kurinji.\nPlease sign in at the front desk.\n",
      "note.txt": `To whoever finds this,
I locked each room before I left.
Here is the first key:

${key}

- The Caretaker
`
    })
  },
  {
    id: "filing-cabinet",
    number: 2,
    room: t("The Filing Cabinet"),
    story: t(
      "This room holds a cabinet with a drawer for every year. A notice says which year matters."
    ),
    goal: t("Find the right year's drawer and use its key."),
    skills: ["cd", "pwd"],
    chips: ["ls", "cat notice.txt", "cd cabinet", "cd .."],
    xp: 30,
    coins: 5,
    hints: [
      t("Read notice.txt to learn the year."),
      t("Move into a folder with cd, for example cd cabinet. Use ls to look around."),
      t("Use the year from the notice: cat cabinet/YEAR/receipt.txt | unlock")
    ],
    solution: ["cat notice.txt", "cat cabinet/<year>/receipt.txt | unlock"],
    learned: t(
      "cd moves between folders, and paths like cabinet/1987 reach deep folders in one step."
    ),
    build: ({ key, decoy, pick }) => {
      const years = [1979, 1985, 1987, 1992, 1998, 2004];
      const year = pick(years);
      const files = {
        "notice.txt": `The key is filed under the year this school opened.
Our school opened in ${year}.
`
      };
      years.forEach((y) => {
        files[`cabinet/${y}/receipt.txt`] = `Receipt for ${y}
Drawer code: ${y === year ? key : decoy()}
`;
      });
      return files;
    }
  },
  {
    id: "hidden-shelf",
    number: 3,
    room: t("The Hidden Shelf"),
    story: t(
      "The caretaker kept a spare key on the shelf, but a plain look shows only books."
    ),
    goal: t("Find the hidden file on the shelf."),
    skills: ["ls -a"],
    chips: ["ls", "cat note.txt", "ls shelf"],
    xp: 40,
    coins: 5,
    hints: [
      t("File names that start with a dot are hidden from plain ls."),
      t("ls -a shows everything, including hidden files. Try ls -a shelf"),
      t("Read it and send it to the lock: cat shelf/.spare-key | unlock")
    ],
    solution: ["ls -a shelf", "cat shelf/.spare-key | unlock"],
    learned: t("Hidden files start with a dot, and ls -a reveals them."),
    build: ({ key }) => ({
      "note.txt": "I keep the spare key on the shelf, out of plain sight.\n",
      "shelf/atlas.txt": "A dusty atlas of India.\n",
      "shelf/poems.txt": "A collection of Sangam poems.\n",
      "shelf/.spare-key": `${key}
`
    })
  },
  {
    id: "attendance-register",
    number: 4,
    room: t("The Attendance Register"),
    story: t(
      "The register has 150 rows, and every row has a code. Only the person marked keeper holds the real key."
    ),
    goal: t("Find the keeper's row."),
    skills: ["grep"],
    chips: ["ls", "head register.txt", "grep "],
    xp: 40,
    coins: 10,
    hints: [
      t("cat shows too much here. You need to search."),
      t("grep word file prints only the lines containing that word."),
      t("Search and send it to the lock: grep keeper register.txt | unlock")
    ],
    solution: ["grep keeper register.txt | unlock"],
    learned: t("grep finds matching lines in files of any size."),
    build: ({ key, decoy, int, pick }) => {
      const target = int(20, 140);
      const rows = Array.from(
        { length: 150 },
        (_, i) => i === target ? `${roll(i + 1)} ${pick(NAMES)} keeper ${key}` : `${roll(i + 1)} ${pick(NAMES)} ${pick(["present", "present", "present", "absent"])} ${decoy()}`
      );
      return { "register.txt": `${rows.join("\n")}
` };
    }
  },
  {
    id: "lost-parcel",
    number: 5,
    room: t("The Lost Parcel"),
    story: t(
      "A parcel came for the caretaker and was misplaced somewhere in the store room."
    ),
    goal: t("Locate the file ending in .parcel and use its key."),
    skills: ["find"],
    chips: ["ls", "ls store", "find store"],
    xp: 50,
    coins: 10,
    hints: [
      t("There are too many folders to check by hand."),
      t('find store -name "*.parcel" searches every folder. The * matches any name.'),
      t("Run that find command, then cat the path it prints and pipe it to unlock.")
    ],
    solution: ['find store -name "*.parcel"', "cat <that path> | unlock"],
    learned: t("find searches a whole folder tree by name."),
    build: ({ key, decoy, int, pick }) => {
      const rooms = ["room-a", "room-b", "room-c"];
      const shelves = ["shelf-1", "shelf-2", "shelf-3"];
      const files = {};
      rooms.forEach(
        (room) => shelves.forEach((shelf) => {
          for (let i = 1; i <= 3; i += 1) {
            files[`store/${room}/${shelf}/box-${i}.txt`] = `Stock label: ${decoy()}
`;
          }
        })
      );
      files[`store/${pick(rooms)}/${pick(shelves)}/delivery-${int(10, 99)}.parcel`] = `Parcel for the caretaker.
Inside: ${key}
`;
      return files;
    }
  },
  {
    id: "generator-log",
    number: 6,
    room: t("The Generator Log"),
    story: t(
      "The generator writes a new code each time it starts. Only its most recent code works."
    ),
    goal: t("Get the newest code from the log."),
    skills: ["head", "tail"],
    chips: ["ls", "head generator.log", "tail generator.log"],
    xp: 50,
    coins: 10,
    hints: [
      t("New log entries are added at the bottom."),
      t("tail shows the end of a file. tail -n 1 shows just the last line."),
      t("Send it to the lock: tail -n 1 generator.log | unlock")
    ],
    solution: ["tail -n 1 generator.log | unlock"],
    learned: t(
      "head reads the start of a file and tail reads the end, which is ideal for logs."
    ),
    build: ({ key, decoy, int }) => {
      const rows = Array.from({ length: 200 }, (_, i) => {
        const time = `${String(int(5, 9)).padStart(2, "0")}:${String(int(0, 59)).padStart(2, "0")}`;
        return `day ${roll(i + 1)} ${time} started, code ${i === 199 ? key : decoy()}`;
      });
      return { "generator.log": `${rows.join("\n")}
` };
    }
  },
  {
    id: "top-of-class",
    number: 7,
    room: t("Top of the Class"),
    story: t(
      "The prize cupboard opens with the code of the student who scored the highest mark."
    ),
    goal: t("Find the top mark in marks.txt."),
    skills: ["sort -n", "|"],
    chips: ["ls", "head marks.txt", "sort "],
    xp: 60,
    coins: 15,
    hints: [
      t("sort puts lines in order, but plain sort treats 100 as smaller than 20."),
      t("sort -n sorts by number, so the highest mark ends up last."),
      t("Chain them: sort -n marks.txt | tail -n 1 | unlock")
    ],
    solution: ["sort -n marks.txt | tail -n 1 | unlock"],
    learned: t(
      "Pipes chain small tools together, and sort -n orders numbers correctly."
    ),
    build: ({ key, decoy, pick, shuffle }) => {
      const marks = shuffle(Array.from({ length: 94 }, (_, i) => i + 5)).slice(0, 59);
      const rows = marks.map((mark) => `${mark} ${pick(NAMES)} ${decoy()}`);
      rows.push(`100 ${pick(NAMES)} ${key}`);
      return { "marks.txt": `${shuffle(rows).join("\n")}
` };
    }
  },
  {
    id: "busiest-token",
    number: 8,
    room: t("The Busiest Token"),
    story: t(
      "Students hand in tokens at the canteen. The token handed in most often opens this room."
    ),
    goal: t("Count the tokens and find the most common one."),
    skills: ["uniq -c", "sort"],
    chips: ["ls", "head tokens.txt", "sort tokens.txt"],
    xp: 60,
    coins: 15,
    hints: [
      t("uniq -c counts repeated lines, but they must be next to each other."),
      t("Sort first: sort tokens.txt | uniq -c"),
      t("Rank the counts: sort tokens.txt | uniq -c | sort -n | tail -n 1 | unlock")
    ],
    solution: ["sort tokens.txt | uniq -c | sort -n | tail -n 1 | unlock"],
    learned: t(
      "sort | uniq -c | sort -n is the classic way to find what appears most."
    ),
    build: ({ key, decoy, int, shuffle }) => {
      const groups = [];
      for (let i = 0; i < 14; i += 1) {
        const token = decoy();
        const run = Array.from({ length: int(3, 11) }, () => token);
        if (i === 0) groups.push(run);
        else run.forEach((value) => groups.push([value]));
      }
      const mixed = shuffle(groups);
      const gaps = new Set(shuffle(Array.from({ length: mixed.length + 1 }, (_, i) => i)).slice(0, int(13, 16)));
      const tokens = [];
      for (let i = 0; i <= mixed.length; i += 1) {
        if (gaps.has(i)) tokens.push(key);
        if (i < mixed.length) tokens.push(...mixed[i]);
      }
      return { "tokens.txt": `${tokens.join("\n")}
` };
    }
  },
  {
    id: "static-radio",
    number: 9,
    room: t("Static on the Radio"),
    story: t(
      "The old radio log is full of static. Somewhere in the noise is one clear message."
    ),
    goal: t("Remove the noise to reveal the message."),
    skills: ["grep -v"],
    chips: ["ls", "head radio.log", "grep "],
    xp: 70,
    coins: 15,
    hints: [
      t("Every noisy line contains the word STATIC."),
      t("grep -v shows only the lines that do NOT match."),
      t("Filter and unlock: grep -v STATIC radio.log | unlock")
    ],
    solution: ["grep -v STATIC radio.log | unlock"],
    learned: t(
      "grep -v removes what you don't want, which is often easier than searching for what you do."
    ),
    build: ({ key, decoy, int }) => {
      const target = int(25, 110);
      const rows = Array.from(
        { length: 120 },
        (_, i) => i === target ? `signal clear, the door code is ${key}` : `~~ STATIC ~~ ${decoy()} ~~`
      );
      return { "radio.log": `${rows.join("\n")}
` };
    }
  },
  {
    id: "caretaker-vault",
    number: 10,
    room: t("The Caretaker's Vault"),
    story: t(
      "The last door. The caretaker hid a master ledger in the vault and wrote the final key backwards."
    ),
    goal: t("Find the hidden ledger, take the caretaker's entry, and reverse it."),
    skills: ["find", "grep", "cut", "rev"],
    chips: ["ls", "ls vault", "find vault"],
    xp: 120,
    coins: 25,
    hints: [
      t('Hidden files still show up in find. Try find vault -name ".*"'),
      t("Rows look like id:owner:code. grep the caretaker, then cut -d: -f3 keeps only the code."),
      t("rev reverses text: grep caretaker FILE | cut -d: -f3 | rev | unlock")
    ],
    solution: ['find vault -name ".*"', "grep caretaker <that path> | cut -d: -f3 | rev | unlock"],
    learned: t(
      "You combined find, grep, cut and rev. Real system admins solve problems this way."
    ),
    build: ({ key, decoy, int, pick }) => {
      const reverse = (text) => [...text].reverse().join("");
      const owners = ["clerk", "librarian", "warden", "accountant", "teacher"];
      const ledger = (rows) => Array.from({ length: rows }, (_, i) => `${i + 1}:${pick(owners)}:${reverse(decoy())}`);
      const folders = ["archive/2019", "archive/2021", "archive/2023", "safe/top", "safe/bottom"];
      const files = {};
      folders.forEach((folder) => {
        files[`vault/${folder}/ledger.txt`] = `${ledger(12).join("\n")}
`;
      });
      const master = ledger(30);
      const row = int(5, 25);
      master[row] = `${row + 1}:caretaker:${reverse(key)}`;
      files[`vault/${pick(folders)}/.master.ledger`] = `${master.join("\n")}
`;
      return files;
    }
  }
];

// src/services/mock/huntShell.ts
var KEY_PATTERN = /\b[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}\b/g;
function findKeys(text) {
  return [...new Set(text.toUpperCase().match(KEY_PATTERN) ?? [])];
}

// src/services/mock/huntService.ts
var KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var HINT_COST = 0.15;
var MIN_XP_SHARE = 0.55;
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = state + 1831565813 | 0;
    let mixed = Math.imul(state ^ state >>> 15, 1 | state);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}
function createRoom(level, studentKey) {
  const random = seededRandom(hash(`${studentKey}:${level.id}`));
  const makeKey = () => {
    const part = () => Array.from({ length: 4 }, () => KEY_ALPHABET[Math.floor(random() * KEY_ALPHABET.length)]).join("");
    return `${part()}-${part()}`;
  };
  const key = makeKey();
  const used = /* @__PURE__ */ new Set([key]);
  const ctx = {
    key,
    decoy: () => {
      let value = makeKey();
      while (used.has(value)) value = makeKey();
      used.add(value);
      return value;
    },
    int: (min, max) => min + Math.floor(random() * (max - min + 1)),
    pick: (list) => list[Math.floor(random() * list.length)],
    shuffle: (list) => {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
  };
  return { key, files: level.build(ctx) };
}
function huntReward(level, hintsUsed) {
  const share = Math.max(MIN_XP_SHARE, 1 - HINT_COST * hintsUsed);
  return { xp: Math.round(level.xp * share), coins: level.coins };
}
function judgeUnlock(level, key, text, hintsUsed) {
  const keys = findKeys(text);
  if (keys.length === 0) {
    return { lines: [{ kind: "error", text: "unlock: no key found. A key looks like AB2C-D3EF." }] };
  }
  if (keys.length > 1) {
    return { lines: [{ kind: "error", text: `unlock: got ${keys.length} different keys. Filter until only one is left.` }] };
  }
  if (keys[0] !== key) return { lines: [{ kind: "error", text: "unlock: that key does not fit this door." }] };
  return {
    lines: [{ kind: "system", text: "The lock clicks open!" }],
    unlocked: { ...huntReward(level, hintsUsed), solution: level.solution, learned: level.learned }
  };
}
export {
  createRoom,
  huntLevels,
  judgeUnlock
};
