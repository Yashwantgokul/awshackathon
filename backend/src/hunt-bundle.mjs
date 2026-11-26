// src/data/hunt-levels.ts
var t = (en, ta) => ({ en, ta });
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
    room: t("The Front Desk", "\u0BAE\u0BC1\u0BA9\u0BCD \u0BAE\u0BC7\u0B9A\u0BC8"),
    story: t(
      "Kurinji, our school's old server, has gone silent. Before retiring, the caretaker locked every room and left a note at the front desk.",
      "\u0BA8\u0BAE\u0BCD \u0BAA\u0BB3\u0BCD\u0BB3\u0BBF\u0BAF\u0BBF\u0BA9\u0BCD \u0BAA\u0BB4\u0BC8\u0BAF \u0B9A\u0BB0\u0BCD\u0BB5\u0BB0\u0BCD \u0B95\u0BC1\u0BB1\u0BBF\u0B9E\u0BCD\u0B9A\u0BBF \u0B85\u0BAE\u0BC8\u0BA4\u0BBF\u0BAF\u0BBE\u0B95\u0BBF\u0BB5\u0BBF\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1. \u0B93\u0BAF\u0BCD\u0BB5\u0BC1 \u0BAA\u0BC6\u0BB1\u0BC1\u0BAE\u0BCD \u0BAE\u0BC1\u0BA9\u0BCD, \u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BBE\u0BB3\u0BB0\u0BCD \u0B92\u0BB5\u0BCD\u0BB5\u0BCA\u0BB0\u0BC1 \u0B85\u0BB1\u0BC8\u0BAF\u0BC8\u0BAF\u0BC1\u0BAE\u0BCD \u0BAA\u0BC2\u0B9F\u0BCD\u0B9F\u0BBF, \u0BAE\u0BC1\u0BA9\u0BCD \u0BAE\u0BC7\u0B9A\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B92\u0BB0\u0BC1 \u0B95\u0BC1\u0BB1\u0BBF\u0BAA\u0BCD\u0BAA\u0BC8 \u0BB5\u0BC8\u0BA4\u0BCD\u0BA4\u0BC1\u0B9A\u0BCD \u0B9A\u0BC6\u0BA9\u0BCD\u0BB1\u0BBE\u0BB0\u0BCD."
    ),
    goal: t("Read the note and unlock the next room.", "\u0B95\u0BC1\u0BB1\u0BBF\u0BAA\u0BCD\u0BAA\u0BC8\u0BAA\u0BCD \u0BAA\u0B9F\u0BBF\u0BA4\u0BCD\u0BA4\u0BC1 \u0B85\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4 \u0B85\u0BB1\u0BC8\u0BAF\u0BC8\u0BA4\u0BCD \u0BA4\u0BBF\u0BB1\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["ls", "cat"],
    chips: ["ls", "cat note.txt"],
    xp: 30,
    coins: 5,
    hints: [
      t("Type ls to see what is on the desk.", "\u0BAE\u0BC7\u0B9A\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B8E\u0BA9\u0BCD\u0BA9 \u0B87\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1 \u0B8E\u0BA9\u0BCD\u0BB1\u0BC1 \u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95 ls \u0B8E\u0BA9\u0BCD\u0BB1\u0BC1 \u0BA4\u0B9F\u0BCD\u0B9F\u0B9A\u0BCD\u0B9A\u0BC1 \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BB5\u0BC1\u0BAE\u0BCD."),
      t("cat shows what is inside a file. Try cat note.txt", "\u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BBF\u0BA9\u0BCD \u0B89\u0BB3\u0BCD\u0BB3\u0BC7 \u0B87\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BA4\u0BC8 cat \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD. cat note.txt \u0BAE\u0BC1\u0BAF\u0BB1\u0BCD\u0B9A\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
      t("Send the note to the lock: cat note.txt | unlock", "\u0B95\u0BC1\u0BB1\u0BBF\u0BAA\u0BCD\u0BAA\u0BC8\u0BAA\u0BCD \u0BAA\u0BC2\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BB5\u0BC1\u0BAE\u0BCD: cat note.txt | unlock")
    ],
    solution: ["cat note.txt | unlock"],
    learned: t(
      "ls lists files, cat reads them, and | sends one command's output into another.",
      "ls \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BC8\u0BAA\u0BCD \u0BAA\u0B9F\u0BCD\u0B9F\u0BBF\u0BAF\u0BB2\u0BBF\u0B9F\u0BC1\u0BAE\u0BCD, cat \u0B85\u0BB5\u0BB1\u0BCD\u0BB1\u0BC8\u0BAA\u0BCD \u0BAA\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD, | \u0B92\u0BB0\u0BC1 \u0B95\u0B9F\u0BCD\u0B9F\u0BB3\u0BC8\u0BAF\u0BBF\u0BA9\u0BCD \u0BB5\u0BC6\u0BB3\u0BBF\u0BAF\u0BC0\u0B9F\u0BCD\u0B9F\u0BC8 \u0BAE\u0BB1\u0BCD\u0BB1\u0BCA\u0BA9\u0BCD\u0BB1\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1\u0BAE\u0BCD."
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
    room: t("The Filing Cabinet", "\u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1 \u0B85\u0BB2\u0BAE\u0BBE\u0BB0\u0BBF"),
    story: t(
      "This room holds a cabinet with a drawer for every year. A notice says which year matters.",
      "\u0B87\u0BA8\u0BCD\u0BA4 \u0B85\u0BB1\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B92\u0BB5\u0BCD\u0BB5\u0BCA\u0BB0\u0BC1 \u0B86\u0BA3\u0BCD\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD \u0B92\u0BB0\u0BC1 \u0B87\u0BB4\u0BC1\u0BAA\u0BCD\u0BAA\u0BB1\u0BC8 \u0B95\u0BCA\u0BA3\u0BCD\u0B9F \u0B85\u0BB2\u0BAE\u0BBE\u0BB0\u0BBF \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1. \u0B8E\u0BA8\u0BCD\u0BA4 \u0B86\u0BA3\u0BCD\u0B9F\u0BC1 \u0BAE\u0BC1\u0B95\u0BCD\u0B95\u0BBF\u0BAF\u0BAE\u0BCD \u0B8E\u0BA9\u0BCD\u0BB1\u0BC1 \u0B93\u0BB0\u0BCD \u0B85\u0BB1\u0BBF\u0BB5\u0BBF\u0BAA\u0BCD\u0BAA\u0BC1 \u0B9A\u0BCA\u0BB2\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1."
    ),
    goal: t("Find the right year's drawer and use its key.", "\u0B9A\u0BB0\u0BBF\u0BAF\u0BBE\u0BA9 \u0B86\u0BA3\u0BCD\u0B9F\u0BBF\u0BA9\u0BCD \u0B87\u0BB4\u0BC1\u0BAA\u0BCD\u0BAA\u0BB1\u0BC8\u0BAF\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0BA4\u0BCD\u0BA4\u0BC1 \u0B85\u0BA4\u0BA9\u0BCD \u0B9A\u0BBE\u0BB5\u0BBF\u0BAF\u0BC8\u0BAA\u0BCD \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["cd", "pwd"],
    chips: ["ls", "cat notice.txt", "cd cabinet", "cd .."],
    xp: 30,
    coins: 5,
    hints: [
      t("Read notice.txt to learn the year.", "\u0B86\u0BA3\u0BCD\u0B9F\u0BC8 \u0B85\u0BB1\u0BBF\u0BAF notice.txt-\u0B90\u0BAA\u0BCD \u0BAA\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
      t("Move into a folder with cd, for example cd cabinet. Use ls to look around.", "cd \u0B95\u0BCA\u0BA3\u0BCD\u0B9F\u0BC1 \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0BB1\u0BC8\u0B95\u0BCD\u0B95\u0BC1\u0BB3\u0BCD \u0B9A\u0BC6\u0BB2\u0BCD\u0BB2\u0BB5\u0BC1\u0BAE\u0BCD, \u0B89\u0BA4\u0BBE\u0BB0\u0BA3\u0BAE\u0BCD cd cabinet. \u0B9A\u0BC1\u0BB1\u0BCD\u0BB1\u0BBF\u0BAA\u0BCD \u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95 ls \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BB5\u0BC1\u0BAE\u0BCD."),
      t("Use the year from the notice: cat cabinet/YEAR/receipt.txt | unlock", "\u0B85\u0BB1\u0BBF\u0BB5\u0BBF\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3 \u0B86\u0BA3\u0BCD\u0B9F\u0BC8\u0BAA\u0BCD \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BB5\u0BC1\u0BAE\u0BCD: cat cabinet/YEAR/receipt.txt | unlock")
    ],
    solution: ["cat notice.txt", "cat cabinet/<year>/receipt.txt | unlock"],
    learned: t(
      "cd moves between folders, and paths like cabinet/1987 reach deep folders in one step.",
      "cd \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0BB1\u0BC8\u0B95\u0BB3\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B87\u0B9F\u0BC8\u0BAF\u0BC7 \u0BA8\u0B95\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BC1\u0BAE\u0BCD. cabinet/1987 \u0BAA\u0BCB\u0BA9\u0BCD\u0BB1 \u0BAA\u0BBE\u0BA4\u0BC8\u0B95\u0BB3\u0BCD \u0B89\u0BB3\u0BCD\u0BB3\u0BC7 \u0B87\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0BB1\u0BC8\u0BAF\u0BC8 \u0B92\u0BB0\u0BC7 \u0BAA\u0B9F\u0BBF\u0BAF\u0BBF\u0BB2\u0BCD \u0B85\u0B9F\u0BC8\u0BAF\u0BC1\u0BAE\u0BCD."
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
    room: t("The Hidden Shelf", "\u0BAE\u0BB1\u0BC8\u0BB5\u0BBE\u0BA9 \u0B85\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BC1"),
    story: t(
      "The caretaker kept a spare key on the shelf, but a plain look shows only books.",
      "\u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BBE\u0BB3\u0BB0\u0BCD \u0B93\u0BB0\u0BCD \u0B89\u0BA4\u0BBF\u0BB0\u0BBF\u0B9A\u0BCD \u0B9A\u0BBE\u0BB5\u0BBF\u0BAF\u0BC8 \u0B85\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BBF\u0BB2\u0BCD \u0BB5\u0BC8\u0BA4\u0BCD\u0BA4\u0BBE\u0BB0\u0BCD, \u0B86\u0BA9\u0BBE\u0BB2\u0BCD \u0B9A\u0BBE\u0BA4\u0BBE\u0BB0\u0BA3\u0BAE\u0BBE\u0B95\u0BAA\u0BCD \u0BAA\u0BBE\u0BB0\u0BCD\u0BA4\u0BCD\u0BA4\u0BBE\u0BB2\u0BCD \u0BAA\u0BC1\u0BA4\u0BCD\u0BA4\u0B95\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0BAE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BC7 \u0BA4\u0BC6\u0BB0\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD."
    ),
    goal: t("Find the hidden file on the shelf.", "\u0B85\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BBF\u0BB2\u0BCD \u0BAE\u0BB1\u0BC8\u0BA8\u0BCD\u0BA4\u0BBF\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["ls -a"],
    chips: ["ls", "cat note.txt", "ls shelf"],
    xp: 40,
    coins: 5,
    hints: [
      t("File names that start with a dot are hidden from plain ls.", "\u0BAA\u0BC1\u0BB3\u0BCD\u0BB3\u0BBF\u0BAF\u0BBF\u0BB2\u0BCD \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BC1\u0BAE\u0BCD \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0BAA\u0BCD \u0BAA\u0BC6\u0BAF\u0BB0\u0BCD\u0B95\u0BB3\u0BCD \u0B9A\u0BBE\u0BA4\u0BBE\u0BB0\u0BA3 ls-\u0B87\u0BB2\u0BCD \u0BA4\u0BC6\u0BB0\u0BBF\u0BAF\u0BBE\u0BA4\u0BC1."),
      t("ls -a shows everything, including hidden files. Try ls -a shelf", "ls -a \u0BAE\u0BB1\u0BC8\u0BA8\u0BCD\u0BA4 \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD \u0B89\u0B9F\u0BCD\u0BAA\u0B9F \u0B85\u0BA9\u0BC8\u0BA4\u0BCD\u0BA4\u0BC8\u0BAF\u0BC1\u0BAE\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD. ls -a shelf \u0BAE\u0BC1\u0BAF\u0BB1\u0BCD\u0B9A\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
      t("Read it and send it to the lock: cat shelf/.spare-key | unlock", "\u0B85\u0BA4\u0BC8\u0BAA\u0BCD \u0BAA\u0B9F\u0BBF\u0BA4\u0BCD\u0BA4\u0BC1\u0BAA\u0BCD \u0BAA\u0BC2\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BB5\u0BC1\u0BAE\u0BCD: cat shelf/.spare-key | unlock")
    ],
    solution: ["ls -a shelf", "cat shelf/.spare-key | unlock"],
    learned: t("Hidden files start with a dot, and ls -a reveals them.", "\u0BAE\u0BB1\u0BC8\u0BA8\u0BCD\u0BA4 \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD \u0BAA\u0BC1\u0BB3\u0BCD\u0BB3\u0BBF\u0BAF\u0BBF\u0BB2\u0BCD \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BC1\u0BAE\u0BCD. ls -a \u0B85\u0BB5\u0BB1\u0BCD\u0BB1\u0BC8\u0B95\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD."),
    build: ({ key }) => ({
      "note.txt": "I keep the spare key on the shelf, out of plain sight.\n",
      "shelf/atlas.txt": "A dusty atlas of Tamil Nadu.\n",
      "shelf/poems.txt": "A collection of Sangam poems.\n",
      "shelf/.spare-key": `${key}
`
    })
  },
  {
    id: "attendance-register",
    number: 4,
    room: t("The Attendance Register", "\u0BB5\u0BB0\u0BC1\u0B95\u0BC8\u0BAA\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BC7\u0B9F\u0BC1"),
    story: t(
      "The register has 150 rows, and every row has a code. Only the person marked keeper holds the real key.",
      "\u0BAA\u0BA4\u0BBF\u0BB5\u0BC7\u0B9F\u0BCD\u0B9F\u0BBF\u0BB2\u0BCD 150 \u0BB5\u0BB0\u0BBF\u0B95\u0BB3\u0BCD \u0B89\u0BB3\u0BCD\u0BB3\u0BA9, \u0B92\u0BB5\u0BCD\u0BB5\u0BCA\u0BA9\u0BCD\u0BB1\u0BBF\u0BB2\u0BC1\u0BAE\u0BCD \u0B92\u0BB0\u0BC1 \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BC1 \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1. keeper \u0B8E\u0BA9\u0B95\u0BCD \u0B95\u0BC1\u0BB1\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BB5\u0BB0\u0BBF\u0B9F\u0BAE\u0BCD \u0BAE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BC7 \u0B89\u0BA3\u0BCD\u0BAE\u0BC8\u0BAF\u0BBE\u0BA9 \u0B9A\u0BBE\u0BB5\u0BBF \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1."
    ),
    goal: t("Find the keeper's row.", "keeper \u0B87\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD \u0BB5\u0BB0\u0BBF\u0BAF\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["grep"],
    chips: ["ls", "head register.txt", "grep "],
    xp: 40,
    coins: 10,
    hints: [
      t("cat shows too much here. You need to search.", "\u0B87\u0B99\u0BCD\u0B95\u0BC7 cat \u0B85\u0BA4\u0BBF\u0B95\u0BAE\u0BBE\u0B95\u0B95\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD. \u0BA4\u0BC7\u0B9F \u0BB5\u0BC7\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD."),
      t("grep word file prints only the lines containing that word.", "grep \u0B9A\u0BCA\u0BB2\u0BCD \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1 \u0B8E\u0BA9\u0BCD\u0BAA\u0BA4\u0BC1 \u0B85\u0BA8\u0BCD\u0BA4\u0B9A\u0BCD \u0B9A\u0BCA\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3 \u0BB5\u0BB0\u0BBF\u0B95\u0BB3\u0BC8 \u0BAE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD."),
      t("Search and send it to the lock: grep keeper register.txt | unlock", "\u0BA4\u0BC7\u0B9F\u0BBF\u0BAA\u0BCD \u0BAA\u0BC2\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BB5\u0BC1\u0BAE\u0BCD: grep keeper register.txt | unlock")
    ],
    solution: ["grep keeper register.txt | unlock"],
    learned: t("grep finds matching lines in files of any size.", "\u0B8E\u0BB5\u0BCD\u0BB5\u0BB3\u0BB5\u0BC1 \u0BAA\u0BC6\u0BB0\u0BBF\u0BAF \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BC1\u0BAE\u0BCD \u0BAA\u0BCA\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1\u0BAE\u0BCD \u0BB5\u0BB0\u0BBF\u0B95\u0BB3\u0BC8 grep \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD."),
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
    room: t("The Lost Parcel", "\u0BA4\u0BCA\u0BB2\u0BC8\u0BA8\u0BCD\u0BA4 \u0BAA\u0BBE\u0BB0\u0BCD\u0B9A\u0BB2\u0BCD"),
    story: t(
      "A parcel came for the caretaker and was misplaced somewhere in the store room.",
      "\u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BBE\u0BB3\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0BB5\u0BA8\u0BCD\u0BA4 \u0B92\u0BB0\u0BC1 \u0BAA\u0BBE\u0BB0\u0BCD\u0B9A\u0BB2\u0BCD \u0B95\u0BBF\u0B9F\u0B99\u0BCD\u0B95\u0BC1 \u0B85\u0BB1\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B8E\u0B99\u0BCD\u0B95\u0BCB \u0BA4\u0BB5\u0BB1\u0BBF \u0BB5\u0BC8\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BA4\u0BC1."
    ),
    goal: t("Locate the file ending in .parcel and use its key.", ".parcel \u0B8E\u0BA9 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0BA4\u0BCD\u0BA4\u0BC1 \u0B85\u0BA4\u0BA9\u0BCD \u0B9A\u0BBE\u0BB5\u0BBF\u0BAF\u0BC8\u0BAA\u0BCD \u0BAA\u0BAF\u0BA9\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["find"],
    chips: ["ls", "ls store", "find store"],
    xp: 50,
    coins: 10,
    hints: [
      t("There are too many folders to check by hand.", "\u0B95\u0BC8\u0BAF\u0BBE\u0BB2\u0BCD \u0BAA\u0BBE\u0BB0\u0BCD\u0B95\u0BCD\u0B95 \u0BAE\u0BC1\u0B9F\u0BBF\u0BAF\u0BBE\u0BA4 \u0B85\u0BB3\u0BB5\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0BA8\u0BBF\u0BB1\u0BC8\u0BAF \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0BB1\u0BC8\u0B95\u0BB3\u0BCD \u0B89\u0BB3\u0BCD\u0BB3\u0BA9."),
      t('find store -name "*.parcel" searches every folder. The * matches any name.', 'find store -name "*.parcel" \u0B8E\u0BB2\u0BCD\u0BB2\u0BBE\u0B95\u0BCD \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0BB1\u0BC8\u0B95\u0BB3\u0BBF\u0BB2\u0BC1\u0BAE\u0BCD \u0BA4\u0BC7\u0B9F\u0BC1\u0BAE\u0BCD. * \u0B8E\u0BA8\u0BCD\u0BA4\u0BAA\u0BCD \u0BAA\u0BC6\u0BAF\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD \u0BAA\u0BCA\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1\u0BAE\u0BCD.'),
      t("Run that find command, then cat the path it prints and pipe it to unlock.", "\u0B85\u0BA8\u0BCD\u0BA4 find \u0B95\u0B9F\u0BCD\u0B9F\u0BB3\u0BC8\u0BAF\u0BC8 \u0B87\u0BAF\u0B95\u0BCD\u0B95\u0BBF, \u0B85\u0BA4\u0BC1 \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD \u0BAA\u0BBE\u0BA4\u0BC8\u0BAF\u0BC8 cat \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BC1 unlock-\u0B95\u0BCD\u0B95\u0BC1 \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BB5\u0BC1\u0BAE\u0BCD.")
    ],
    solution: ['find store -name "*.parcel"', "cat <that path> | unlock"],
    learned: t("find searches a whole folder tree by name.", "find \u0B92\u0BB0\u0BC1 \u0BAE\u0BC1\u0BB4\u0BC1 \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0BB1\u0BC8 \u0B85\u0BAE\u0BC8\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BC1\u0BAE\u0BCD \u0BAA\u0BC6\u0BAF\u0BB0\u0BBE\u0BB2\u0BCD \u0BA4\u0BC7\u0B9F\u0BC1\u0BAE\u0BCD."),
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
    room: t("The Generator Log", "\u0B9C\u0BC6\u0BA9\u0BB0\u0BC7\u0B9F\u0BCD\u0B9F\u0BB0\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1"),
    story: t(
      "The generator writes a new code each time it starts. Only its most recent code works.",
      "\u0B9C\u0BC6\u0BA9\u0BB0\u0BC7\u0B9F\u0BCD\u0B9F\u0BB0\u0BCD \u0B92\u0BB5\u0BCD\u0BB5\u0BCA\u0BB0\u0BC1 \u0BAE\u0BC1\u0BB1\u0BC8 \u0B87\u0BAF\u0B99\u0BCD\u0B95\u0BC1\u0BAE\u0BCD\u0BAA\u0BCB\u0BA4\u0BC1\u0BAE\u0BCD \u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BCD\u0B9F\u0BC8 \u0B8E\u0BB4\u0BC1\u0BA4\u0BC1\u0BAE\u0BCD. \u0B95\u0B9F\u0BC8\u0B9A\u0BBF\u0B95\u0BCD \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BC1 \u0BAE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BC7 \u0BB5\u0BC7\u0BB2\u0BC8 \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BC1\u0BAE\u0BCD."
    ),
    goal: t("Get the newest code from the log.", "\u0BAA\u0BA4\u0BBF\u0BB5\u0BBF\u0BB2\u0BBF\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BC1 \u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BCD\u0B9F\u0BC8 \u0B8E\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["head", "tail"],
    chips: ["ls", "head generator.log", "tail generator.log"],
    xp: 50,
    coins: 10,
    hints: [
      t("New log entries are added at the bottom.", "\u0BAA\u0BC1\u0BA4\u0BBF\u0BAF \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1\u0B95\u0BB3\u0BCD \u0B95\u0BC0\u0BB4\u0BC7 \u0B9A\u0BC7\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BAE\u0BCD."),
      t("tail shows the end of a file. tail -n 1 shows just the last line.", "tail \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BBF\u0BA9\u0BCD \u0B87\u0BB1\u0BC1\u0BA4\u0BBF\u0BAF\u0BC8\u0B95\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD. tail -n 1 \u0B95\u0B9F\u0BC8\u0B9A\u0BBF \u0BB5\u0BB0\u0BBF\u0BAF\u0BC8 \u0BAE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD."),
      t("Send it to the lock: tail -n 1 generator.log | unlock", "\u0BAA\u0BC2\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BB5\u0BC1\u0BAE\u0BCD: tail -n 1 generator.log | unlock")
    ],
    solution: ["tail -n 1 generator.log | unlock"],
    learned: t(
      "head reads the start of a file and tail reads the end, which is ideal for logs.",
      "head \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BBF\u0BA9\u0BCD \u0BA4\u0BCA\u0B9F\u0B95\u0BCD\u0B95\u0BA4\u0BCD\u0BA4\u0BC8\u0BAF\u0BC1\u0BAE\u0BCD tail \u0B87\u0BB1\u0BC1\u0BA4\u0BBF\u0BAF\u0BC8\u0BAF\u0BC1\u0BAE\u0BCD \u0BAA\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD. \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1\u0B95\u0BB3\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B87\u0BA4\u0BC1 \u0BAE\u0BBF\u0B95\u0BB5\u0BC1\u0BAE\u0BCD \u0B89\u0BA4\u0BB5\u0BC1\u0BAE\u0BCD."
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
    room: t("Top of the Class", "\u0BB5\u0B95\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF\u0BB2\u0BCD \u0BAE\u0BC1\u0BA4\u0BB2\u0BBF\u0B9F\u0BAE\u0BCD"),
    story: t(
      "The prize cupboard opens with the code of the student who scored the highest mark.",
      "\u0B85\u0BA4\u0BBF\u0B95 \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC6\u0BA3\u0BCD \u0BAA\u0BC6\u0BB1\u0BCD\u0BB1 \u0BAE\u0BBE\u0BA3\u0BB5\u0BB0\u0BBF\u0BA9\u0BCD \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BCD\u0B9F\u0BBE\u0BB2\u0BCD \u0BAA\u0BB0\u0BBF\u0B9A\u0BC1 \u0B85\u0BB2\u0BAE\u0BBE\u0BB0\u0BBF \u0BA4\u0BBF\u0BB1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD."
    ),
    goal: t("Find the top mark in marks.txt.", "marks.txt-\u0B87\u0BB2\u0BCD \u0B85\u0BA4\u0BBF\u0B95 \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC6\u0BA3\u0BCD\u0BA3\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["sort -n", "|"],
    chips: ["ls", "head marks.txt", "sort "],
    xp: 60,
    coins: 15,
    hints: [
      t("sort puts lines in order, but plain sort treats 100 as smaller than 20.", "sort \u0BB5\u0BB0\u0BBF\u0B95\u0BB3\u0BC8 \u0BB5\u0BB0\u0BBF\u0B9A\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1\u0BAE\u0BCD. \u0B86\u0BA9\u0BBE\u0BB2\u0BCD \u0B9A\u0BBE\u0BA4\u0BBE\u0BB0\u0BA3 sort 100-\u0B90 20-\u0B90 \u0BB5\u0BBF\u0B9F\u0B9A\u0BCD \u0B9A\u0BBF\u0BB1\u0BBF\u0BAF\u0BA4\u0BBE\u0B95\u0B95\u0BCD \u0B95\u0BB0\u0BC1\u0BA4\u0BC1\u0BAE\u0BCD."),
      t("sort -n sorts by number, so the highest mark ends up last.", "sort -n \u0B8E\u0BA3\u0BCD \u0BB5\u0BB0\u0BBF\u0B9A\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD \u0B85\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD. \u0B85\u0BA4\u0BA9\u0BBE\u0BB2\u0BCD \u0B85\u0BA4\u0BBF\u0B95 \u0BAE\u0BA4\u0BBF\u0BAA\u0BCD\u0BAA\u0BC6\u0BA3\u0BCD \u0B95\u0B9F\u0BC8\u0B9A\u0BBF\u0BAF\u0BBF\u0BB2\u0BCD \u0BB5\u0BB0\u0BC1\u0BAE\u0BCD."),
      t("Chain them: sort -n marks.txt | tail -n 1 | unlock", "\u0B87\u0BB5\u0BB1\u0BCD\u0BB1\u0BC8 \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD: sort -n marks.txt | tail -n 1 | unlock")
    ],
    solution: ["sort -n marks.txt | tail -n 1 | unlock"],
    learned: t(
      "Pipes chain small tools together, and sort -n orders numbers correctly.",
      "\u0BAA\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BCD \u0B9A\u0BBF\u0BB1\u0BBF\u0BAF \u0B95\u0BB0\u0BC1\u0BB5\u0BBF\u0B95\u0BB3\u0BC8 \u0B87\u0BA3\u0BC8\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD. sort -n \u0B8E\u0BA3\u0BCD\u0B95\u0BB3\u0BC8\u0B9A\u0BCD \u0B9A\u0BB0\u0BBF\u0BAF\u0BBE\u0B95 \u0BB5\u0BB0\u0BBF\u0B9A\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1\u0BAE\u0BCD."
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
    room: t("The Busiest Token", "\u0B85\u0BA4\u0BBF\u0B95\u0BAE\u0BCD \u0BB5\u0BA8\u0BCD\u0BA4 \u0B9F\u0BCB\u0B95\u0BCD\u0B95\u0BA9\u0BCD"),
    story: t(
      "Students hand in tokens at the canteen. The token handed in most often opens this room.",
      "\u0BAE\u0BBE\u0BA3\u0BB5\u0BB0\u0BCD\u0B95\u0BB3\u0BCD \u0B89\u0BA3\u0BB5\u0B95\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0B9F\u0BCB\u0B95\u0BCD\u0B95\u0BA9\u0BCD\u0B95\u0BB3\u0BC8\u0B95\u0BCD \u0B95\u0BCA\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BBF\u0BB1\u0BBE\u0BB0\u0BCD\u0B95\u0BB3\u0BCD. \u0B85\u0BA4\u0BBF\u0B95 \u0BAE\u0BC1\u0BB1\u0BC8 \u0B95\u0BCA\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F \u0B9F\u0BCB\u0B95\u0BCD\u0B95\u0BA9\u0BCD \u0B87\u0BA8\u0BCD\u0BA4 \u0B85\u0BB1\u0BC8\u0BAF\u0BC8\u0BA4\u0BCD \u0BA4\u0BBF\u0BB1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD."
    ),
    goal: t("Count the tokens and find the most common one.", "\u0B9F\u0BCB\u0B95\u0BCD\u0B95\u0BA9\u0BCD\u0B95\u0BB3\u0BC8 \u0B8E\u0BA3\u0BCD\u0BA3\u0BBF \u0B85\u0BA4\u0BBF\u0B95\u0BAE\u0BCD \u0BB5\u0BA8\u0BCD\u0BA4\u0BA4\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["uniq -c", "sort"],
    chips: ["ls", "head tokens.txt", "sort tokens.txt"],
    xp: 60,
    coins: 15,
    hints: [
      t("uniq -c counts repeated lines, but they must be next to each other.", "uniq -c \u0BAE\u0BC0\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD \u0BB5\u0BB0\u0BC1\u0BAE\u0BCD \u0BB5\u0BB0\u0BBF\u0B95\u0BB3\u0BC8 \u0B8E\u0BA3\u0BCD\u0BA3\u0BC1\u0BAE\u0BCD, \u0B86\u0BA9\u0BBE\u0BB2\u0BCD \u0B85\u0BB5\u0BC8 \u0B85\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1 \u0B87\u0BB0\u0BC1\u0B95\u0BCD\u0B95 \u0BB5\u0BC7\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD."),
      t("Sort first: sort tokens.txt | uniq -c", "\u0BAE\u0BC1\u0BA4\u0BB2\u0BBF\u0BB2\u0BCD \u0BB5\u0BB0\u0BBF\u0B9A\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BB5\u0BC1\u0BAE\u0BCD: sort tokens.txt | uniq -c"),
      t("Rank the counts: sort tokens.txt | uniq -c | sort -n | tail -n 1 | unlock", "\u0B8E\u0BA3\u0BCD\u0BA3\u0BBF\u0B95\u0BCD\u0B95\u0BC8\u0BAF\u0BC8 \u0BB5\u0BB0\u0BBF\u0B9A\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BB5\u0BC1\u0BAE\u0BCD: sort tokens.txt | uniq -c | sort -n | tail -n 1 | unlock")
    ],
    solution: ["sort tokens.txt | uniq -c | sort -n | tail -n 1 | unlock"],
    learned: t(
      "sort | uniq -c | sort -n is the classic way to find what appears most.",
      "\u0B85\u0BA4\u0BBF\u0B95\u0BAE\u0BCD \u0BB5\u0BB0\u0BC1\u0BB5\u0BA4\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0B95\u0BCD\u0B95 sort | uniq -c | sort -n \u0B92\u0BB0\u0BC1 \u0B9A\u0BBF\u0BB1\u0BA8\u0BCD\u0BA4 \u0BB5\u0BB4\u0BBF."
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
    room: t("Static on the Radio", "\u0B87\u0BB0\u0BC8\u0B9A\u0BCD\u0B9A\u0BB2\u0BCD \u0BA8\u0BBF\u0BB1\u0BC8\u0BA8\u0BCD\u0BA4 \u0BB5\u0BBE\u0BA9\u0BCA\u0BB2\u0BBF"),
    story: t(
      "The old radio log is full of static. Somewhere in the noise is one clear message.",
      "\u0BAA\u0BB4\u0BC8\u0BAF \u0BB5\u0BBE\u0BA9\u0BCA\u0BB2\u0BBF\u0BAA\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BC1 \u0BAE\u0BC1\u0BB4\u0BC1\u0BB5\u0BA4\u0BC1\u0BAE\u0BCD \u0B87\u0BB0\u0BC8\u0B9A\u0BCD\u0B9A\u0BB2\u0BCD. \u0B85\u0BA4\u0BB1\u0BCD\u0B95\u0BC1\u0BB3\u0BCD \u0B92\u0BB0\u0BC7 \u0B92\u0BB0\u0BC1 \u0BA4\u0BC6\u0BB3\u0BBF\u0BB5\u0BBE\u0BA9 \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BBF \u0B89\u0BB3\u0BCD\u0BB3\u0BA4\u0BC1."
    ),
    goal: t("Remove the noise to reveal the message.", "\u0B87\u0BB0\u0BC8\u0B9A\u0BCD\u0B9A\u0BB2\u0BC8 \u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BBF\u0B9A\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BBF\u0BAF\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["grep -v"],
    chips: ["ls", "head radio.log", "grep "],
    xp: 70,
    coins: 15,
    hints: [
      t("Every noisy line contains the word STATIC.", "\u0B87\u0BB0\u0BC8\u0B9A\u0BCD\u0B9A\u0BB2\u0BCD \u0B89\u0BB3\u0BCD\u0BB3 \u0B92\u0BB5\u0BCD\u0BB5\u0BCA\u0BB0\u0BC1 \u0BB5\u0BB0\u0BBF\u0BAF\u0BBF\u0BB2\u0BC1\u0BAE\u0BCD STATIC \u0B8E\u0BA9\u0BCD\u0BB1 \u0B9A\u0BCA\u0BB2\u0BCD \u0B87\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD."),
      t("grep -v shows only the lines that do NOT match.", "grep -v \u0BAA\u0BCA\u0BB0\u0BC1\u0BA8\u0BCD\u0BA4\u0BBE\u0BA4 \u0BB5\u0BB0\u0BBF\u0B95\u0BB3\u0BC8 \u0BAE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD \u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD."),
      t("Filter and unlock: grep -v STATIC radio.log | unlock", "\u0BB5\u0B9F\u0BBF\u0B95\u0B9F\u0BCD\u0B9F\u0BBF\u0BA4\u0BCD \u0BA4\u0BBF\u0BB1\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD: grep -v STATIC radio.log | unlock")
    ],
    solution: ["grep -v STATIC radio.log | unlock"],
    learned: t(
      "grep -v removes what you don't want, which is often easier than searching for what you do.",
      "grep -v \u0BA4\u0BC7\u0BB5\u0BC8\u0BAF\u0BBF\u0BB2\u0BCD\u0BB2\u0BBE\u0BA4\u0BA4\u0BC8 \u0BA8\u0BC0\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD. \u0BA4\u0BC7\u0BB5\u0BC8\u0BAF\u0BBE\u0BA9\u0BA4\u0BC8\u0BA4\u0BCD \u0BA4\u0BC7\u0B9F\u0BC1\u0BB5\u0BA4\u0BC8 \u0BB5\u0BBF\u0B9F \u0B87\u0BA4\u0BC1 \u0BAA\u0BB2 \u0BA8\u0BC7\u0BB0\u0BAE\u0BCD \u0B8E\u0BB3\u0BBF\u0BA4\u0BC1."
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
    room: t("The Caretaker's Vault", "\u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BBE\u0BB3\u0BB0\u0BBF\u0BA9\u0BCD \u0BAA\u0BC6\u0B9F\u0BCD\u0B9F\u0B95\u0BAE\u0BCD"),
    story: t(
      "The last door. The caretaker hid a master ledger in the vault and wrote the final key backwards.",
      "\u0B87\u0BA4\u0BC1\u0BB5\u0BC7 \u0B95\u0B9F\u0BC8\u0B9A\u0BBF\u0B95\u0BCD \u0B95\u0BA4\u0BB5\u0BC1. \u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BBE\u0BB3\u0BB0\u0BCD \u0B92\u0BB0\u0BC1 \u0BAE\u0BC1\u0BA4\u0BA9\u0BCD\u0BAE\u0BC8\u0BAA\u0BCD \u0BAA\u0BC7\u0BB0\u0BC7\u0B9F\u0BCD\u0B9F\u0BC8\u0BAA\u0BCD \u0BAA\u0BC6\u0B9F\u0BCD\u0B9F\u0B95\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BAE\u0BB1\u0BC8\u0BA4\u0BCD\u0BA4\u0BC1, \u0B87\u0BB1\u0BC1\u0BA4\u0BBF\u0B9A\u0BCD \u0B9A\u0BBE\u0BB5\u0BBF\u0BAF\u0BC8\u0BA4\u0BCD \u0BA4\u0BB2\u0BC8\u0B95\u0BC0\u0BB4\u0BBE\u0B95 \u0B8E\u0BB4\u0BC1\u0BA4\u0BBF\u0BA9\u0BBE\u0BB0\u0BCD."
    ),
    goal: t("Find the hidden ledger, take the caretaker's entry, and reverse it.", "\u0BAE\u0BB1\u0BC8\u0BA8\u0BCD\u0BA4 \u0BAA\u0BC7\u0BB0\u0BC7\u0B9F\u0BCD\u0B9F\u0BC8\u0B95\u0BCD \u0B95\u0BA3\u0BCD\u0B9F\u0BC1\u0BAA\u0BBF\u0B9F\u0BBF\u0BA4\u0BCD\u0BA4\u0BC1, \u0B95\u0BBE\u0BAA\u0BCD\u0BAA\u0BBE\u0BB3\u0BB0\u0BBF\u0BA9\u0BCD \u0BAA\u0BA4\u0BBF\u0BB5\u0BC8 \u0B8E\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1, \u0B85\u0BA4\u0BC8\u0BA4\u0BCD \u0BA4\u0BB2\u0BC8\u0B95\u0BC0\u0BB4\u0BBE\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
    skills: ["find", "grep", "cut", "rev"],
    chips: ["ls", "ls vault", "find vault"],
    xp: 120,
    coins: 25,
    hints: [
      t('Hidden files still show up in find. Try find vault -name ".*"', '\u0BAE\u0BB1\u0BC8\u0BA8\u0BCD\u0BA4 \u0B95\u0BCB\u0BAA\u0BCD\u0BAA\u0BC1\u0B95\u0BB3\u0BC1\u0BAE\u0BCD find-\u0B87\u0BB2\u0BCD \u0BA4\u0BC6\u0BB0\u0BBF\u0BAF\u0BC1\u0BAE\u0BCD. find vault -name ".*" \u0BAE\u0BC1\u0BAF\u0BB1\u0BCD\u0B9A\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD.'),
      t("Rows look like id:owner:code. grep the caretaker, then cut -d: -f3 keeps only the code.", "\u0BB5\u0BB0\u0BBF\u0B95\u0BB3\u0BCD id:owner:code \u0BB5\u0B9F\u0BBF\u0BB5\u0BBF\u0BB2\u0BCD \u0B87\u0BB0\u0BC1\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD. caretaker-\u0B90 grep \u0B9A\u0BC6\u0BAF\u0BCD\u0BA4\u0BC1, cut -d: -f3 \u0BAE\u0BC2\u0BB2\u0BAE\u0BCD \u0B95\u0BC1\u0BB1\u0BBF\u0BAF\u0BC0\u0B9F\u0BCD\u0B9F\u0BC8 \u0BAE\u0B9F\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD \u0B8E\u0B9F\u0BC1\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD."),
      t("rev reverses text: grep caretaker FILE | cut -d: -f3 | rev | unlock", "rev \u0B89\u0BB0\u0BC8\u0BAF\u0BC8\u0BA4\u0BCD \u0BA4\u0BB2\u0BC8\u0B95\u0BC0\u0BB4\u0BBE\u0B95\u0BCD\u0B95\u0BC1\u0BAE\u0BCD: grep caretaker FILE | cut -d: -f3 | rev | unlock")
    ],
    solution: ['find vault -name ".*"', "grep caretaker <that path> | cut -d: -f3 | rev | unlock"],
    learned: t(
      "You combined find, grep, cut and rev. Real system admins solve problems this way.",
      "find, grep, cut, rev \u0B86\u0B95\u0BBF\u0BAF\u0BB5\u0BB1\u0BCD\u0BB1\u0BC8 \u0B87\u0BA3\u0BC8\u0BA4\u0BCD\u0BA4\u0BC0\u0BB0\u0BCD\u0B95\u0BB3\u0BCD. \u0B89\u0BA3\u0BCD\u0BAE\u0BC8\u0BAF\u0BBE\u0BA9 \u0B95\u0BA3\u0BBF\u0BA9\u0BBF \u0BA8\u0BBF\u0BB0\u0BCD\u0BB5\u0BBE\u0B95\u0BBF\u0B95\u0BB3\u0BCD \u0B87\u0BAA\u0BCD\u0BAA\u0B9F\u0BBF\u0BA4\u0BCD\u0BA4\u0BBE\u0BA9\u0BCD \u0B9A\u0BBF\u0B95\u0BCD\u0B95\u0BB2\u0BCD\u0B95\u0BB3\u0BC8\u0BA4\u0BCD \u0BA4\u0BC0\u0BB0\u0BCD\u0B95\u0BCD\u0B95\u0BBF\u0BB1\u0BBE\u0BB0\u0BCD\u0B95\u0BB3\u0BCD."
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
