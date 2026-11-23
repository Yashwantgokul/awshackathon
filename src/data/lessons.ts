import type { LabTask } from '@/types/lab';
import type { LessonSection } from '@/types/lesson';

const HOME = '/home/student';

export const labTasks: Record<string, LabTask> = {
  'mfc-2-1': {
    id: 'task-first-folder',
    title: 'Create your first folder',
    goal: 'Create a folder named MyFirstLab',
    instructions: [
      'Tap Files in the bottom toolbar of your virtual computer.',
      'Tap New folder.',
      'Type MyFirstLab exactly as shown, then tap Create.',
      'Open the Task tab and tap Check my work.',
    ],
    hint: 'Folder names are case-sensitive. MyFirstLab is not the same as myfirstlab.',
    check: { kind: 'dirExists', path: `${HOME}/MyFirstLab` },
  },
  'mfc-4-2': {
    id: 'task-hello-file',
    title: 'Make a file with a command',
    goal: 'Create hello.txt inside MyFirstLab',
    instructions: [
      'Open Terminal in your virtual computer.',
      'Type  cd MyFirstLab  and press Run.',
      'Type  touch hello.txt  and press Run.',
      'Type  ls  to see your new file, then check your work.',
    ],
    hint: 'If MyFirstLab does not exist yet, create it first with  mkdir MyFirstLab',
    check: { kind: 'fileExists', path: `${HOME}/MyFirstLab/hello.txt` },
  },
  'lx-1-2': {
    id: 'task-projects-dir',
    title: 'Your first command',
    goal: 'Create a folder named projects using mkdir',
    instructions: [
      'Open Terminal.',
      'Type  pwd  to see where you are.',
      'Type  mkdir projects  and press Run.',
      'Type  ls  to confirm it is there.',
    ],
    hint: 'Commands are lowercase. Leave one space between mkdir and the folder name.',
    check: { kind: 'dirExists', path: `${HOME}/projects` },
  },
  'lx-2-1': {
    id: 'task-notes-file',
    title: 'Create an empty file',
    goal: 'Create a file named notes.txt in your home folder',
    instructions: [
      'Open Terminal.',
      'Type  touch notes.txt  and press Run.',
      'Type  ls  and look for notes.txt.',
    ],
    hint: 'touch creates an empty file. Do not forget the .txt ending.',
    check: { kind: 'fileExists', path: `${HOME}/notes.txt` },
  },
  'org-1-3': {
    id: 'task-school-folder',
    title: 'A home for school work',
    goal: 'Create a folder named School inside Documents',
    instructions: [
      'Open Files and tap the Documents folder.',
      'Tap New folder and name it School.',
      'Check your work.',
    ],
    hint: 'Open Documents first, so the new folder is created inside it.',
    check: { kind: 'dirExists', path: `${HOME}/Documents/School` },
  },
};

/** Hand-written lessons for the flagship course. */
const authored: Record<string, LessonSection[]> = {
  'mfc-1-1': [
    {
      heading: 'The manager inside every computer',
      blocks: [
        {
          type: 'text',
          body: 'An operating system (OS) is the main program that runs your computer. It starts first and lets every other app work.',
        },
        {
          type: 'analogy',
          title: 'Think of a school principal',
          body: 'Teachers, classrooms and timetables all exist, but the principal decides who goes where. The OS does that for apps, memory and files.',
        },
        { type: 'visual', visual: 'os', caption: 'Apps talk to the OS. The OS talks to the hardware.' },
      ],
    },
    {
      heading: 'You already use one',
      blocks: [
        {
          type: 'steps',
          title: 'Common operating systems',
          items: [
            'Android and iOS run on phones.',
            'Windows and macOS run on many laptops.',
            'Linux runs most servers and the EduCloud virtual computer.',
          ],
        },
        { type: 'tip', body: 'Skills you learn on one OS carry over. Files, folders and apps work in similar ways everywhere.' },
      ],
    },
  ],
  'mfc-1-2': [
    {
      heading: 'Your desktop is your desk',
      blocks: [
        { type: 'text', body: 'The desktop is the first screen you see. It holds shortcuts to apps and files you use often.' },
        { type: 'visual', visual: 'desktop', caption: 'Icons, a wallpaper and a dock or taskbar.' },
      ],
    },
    {
      heading: 'Parts of the desktop',
      blocks: [
        {
          type: 'steps',
          title: 'Look for these',
          items: ['Icons: tap or double-click to open.', 'Dock or taskbar: your favourite apps.', 'Windows: each open app gets its own box.'],
        },
      ],
    },
  ],
  'mfc-1-3': [
    {
      heading: 'Everything is a file',
      blocks: [
        { type: 'text', body: 'Photos, songs, homework and apps are all stored as files. Each file has a name and a type.' },
        { type: 'analogy', title: 'Like pages in a notebook', body: 'A file is one page of information. The file type, like .txt or .jpg, tells the computer how to read it.' },
      ],
    },
    {
      heading: 'Where files live',
      blocks: [
        { type: 'text', body: 'Files are saved on storage, such as a hard drive or SSD. Storage keeps them even when the power is off.' },
        { type: 'tip', body: 'Memory (RAM) is short-term. Storage is long-term. Save your work so it moves to storage.' },
      ],
    },
  ],
  'mfc-2-1': [
    {
      heading: 'What is a folder?',
      blocks: [
        {
          type: 'text',
          body: 'A folder helps you organise files on your computer. You can put files, and even other folders, inside it.',
        },
        {
          type: 'analogy',
          title: 'Just like bags',
          body: 'You use different bags to organise your belongings. Folders help you organise digital information the same way.',
        },
        { type: 'visual', visual: 'folders', caption: 'Folders can live inside other folders.' },
      ],
    },
    {
      heading: 'How to create a folder',
      blocks: [
        {
          type: 'steps',
          title: 'Three simple steps',
          items: [
            'Open the Files app.',
            'Choose New folder.',
            'Give it a clear name and confirm.',
          ],
        },
        { type: 'tip', body: 'Good names are short and specific. "MyFirstLab" beats "New folder (3)".' },
      ],
    },
    {
      heading: 'Now try it yourself',
      blocks: [
        {
          type: 'text',
          body: 'You will open a real-feeling virtual computer and create a folder named MyFirstLab. EduCloud will check your work.',
        },
      ],
    },
  ],
  'mfc-2-2': [
    {
      heading: 'Names that make sense',
      blocks: [
        { type: 'text', body: 'Renaming gives a file a clearer name without changing what is inside it.' },
        { type: 'visual', visual: 'rename', caption: 'IMG_2041.jpg  →  science-project.jpg' },
        {
          type: 'steps',
          title: 'To rename a file',
          items: ['Select the file.', 'Choose Rename.', 'Type the new name and press Enter.'],
        },
      ],
    },
    {
      heading: 'Keep the ending',
      blocks: [
        { type: 'tip', body: 'Keep the ending like .jpg or .txt. It tells the computer which app opens the file.' },
        { type: 'text', body: 'Next, a short quiz to check what you have learned about files and folders.' },
      ],
    },
  ],
  'mfc-2-3': [
    {
      heading: 'A place for everything',
      blocks: [
        { type: 'text', body: 'Moving a file takes it out of one folder and puts it in another. Nothing is copied.' },
        { type: 'visual', visual: 'folders', caption: 'Drag files into the right folder to keep things tidy.' },
        {
          type: 'steps',
          title: 'A simple system',
          items: ['One folder per subject.', 'Inside, one folder per term.', 'Name files with the date first.'],
        },
      ],
    },
  ],
  'mfc-3-1': [
    {
      heading: 'Starting a document',
      blocks: [
        { type: 'text', body: 'A document is a file you write in. Text editors and word processors create documents.' },
        { type: 'visual', visual: 'document', caption: 'A blank page with a blinking cursor.' },
        { type: 'steps', title: 'Try this', items: ['Open a text editor.', 'Choose New document.', 'Start typing.'] },
      ],
    },
  ],
  'mfc-3-2': [
    {
      heading: 'Editing text',
      blocks: [
        { type: 'text', body: 'The cursor shows where your typing appears. Move it with a tap, click or the arrow keys.' },
        { type: 'steps', title: 'Useful moves', items: ['Select text by dragging over it.', 'Delete removes selected text.', 'Undo brings back a mistake.'] },
      ],
    },
  ],
  'mfc-3-3': [
    {
      heading: 'Save early, save often',
      blocks: [
        { type: 'text', body: 'Saving moves your work from memory to storage, so it is still there tomorrow.' },
        { type: 'tip', body: 'The shortcut is Ctrl + S on most computers. Press it every few minutes.' },
      ],
    },
  ],
  'mfc-4-1': [
    {
      heading: 'Typing instead of tapping',
      blocks: [
        { type: 'text', body: 'The terminal lets you control a computer by typing commands. Each command is a short instruction.' },
        { type: 'visual', visual: 'terminal', caption: 'student@educloud:~$ is the prompt. It waits for you.' },
        { type: 'analogy', title: 'Like sending a text message', body: 'You type a message, press send, and the computer replies.' },
      ],
    },
  ],
  'mfc-4-2': [
    {
      heading: 'Five commands to start with',
      blocks: [
        { type: 'command', command: 'pwd', explain: 'Print working directory: shows which folder you are in.' },
        { type: 'command', command: 'ls', explain: 'List: shows what is inside the current folder.' },
        { type: 'command', command: 'mkdir name', explain: 'Make directory: creates a new folder.' },
        { type: 'command', command: 'cd name', explain: 'Change directory: moves into a folder.' },
        { type: 'command', command: 'touch file.txt', explain: 'Creates a new, empty file.' },
      ],
    },
    {
      heading: 'Practice in the lab',
      blocks: [
        { type: 'text', body: 'You will use the terminal to create a file called hello.txt inside your MyFirstLab folder.' },
      ],
    },
  ],
  'mfc-4-3': [
    {
      heading: 'Moving around',
      blocks: [
        { type: 'command', command: 'cd Documents', explain: 'Go into the Documents folder.' },
        { type: 'command', command: 'cd ..', explain: 'Go up one level, to the parent folder.' },
        { type: 'command', command: 'cd ~', explain: 'Jump straight back to your home folder.' },
        { type: 'tip', body: 'Lost? Type pwd. It always tells you where you are.' },
      ],
    },
  ],
};

/** Short-form content for the supporting courses. */
const briefs: Record<string, { body: string; points: string[]; tip: string }> = {
  'lx-1-1': {
    body: 'A shell is the program inside the terminal that reads your commands and runs them.',
    points: ['You type a command.', 'The shell runs it.', 'The result appears below.'],
    tip: 'The most common shell on Linux is called bash.',
  },
  'lx-1-2': {
    body: 'Time to type real commands. You will check where you are, then make a folder.',
    points: ['pwd shows your location.', 'mkdir makes a folder.', 'ls lists what is there.'],
    tip: 'Use the help command any time to see what is available.',
  },
  'lx-1-3': {
    body: 'The prompt tells you who you are, which computer you are on and which folder you are in.',
    points: ['student is your user name.', 'educloud is the computer name.', '~ means your home folder.'],
    tip: 'The $ sign means the computer is ready for your next command.',
  },
  'lx-2-1': {
    body: 'touch creates a new, empty file. It is the quickest way to make a file from the terminal.',
    points: ['touch notes.txt creates notes.txt.', 'Run ls to see it.', 'Running it again does no harm.'],
    tip: 'File names cannot contain the / character.',
  },
  'lx-2-2': {
    body: 'ls lists the contents of a folder. Folders and files appear side by side.',
    points: ['ls lists the current folder.', 'ls Documents lists another folder.', 'Folders end with / in EduCloud.'],
    tip: 'If ls shows nothing, the folder is empty.',
  },
  'org-1-1': {
    body: 'A clear structure saves time. You stop searching and start working.',
    points: ['Group by subject or project.', 'Keep the top level short.', 'Archive old work.'],
    tip: 'If a folder has more than 20 items, it probably needs sub-folders.',
  },
  'org-1-2': {
    body: 'Good names describe what is inside. They also sort well in a list.',
    points: ['Start with the date: 2025-06-10.', 'Use dashes instead of spaces.', 'Avoid "final-final-v2".'],
    tip: 'Dates written year-month-day sort in the right order automatically.',
  },
  'org-1-3': {
    body: 'Let us build a home for your school work inside the Documents folder.',
    points: ['Open Documents.', 'Create a School folder.', 'Add subject folders later.'],
    tip: 'Documents is the standard place for your own files on most computers.',
  },
  'org-2-1': {
    body: 'Copying makes a second version. Moving keeps one version in a new place.',
    points: ['Copy when you need a backup.', 'Move when you are tidying up.', 'Check the destination before you drop.'],
    tip: 'Too many copies make it hard to know which one is the latest.',
  },
  'org-2-2': {
    body: 'Deleted files usually go to the Trash or Recycle Bin first.',
    points: ['Delete what you no longer need.', 'Check the Trash before emptying it.', 'Some deletes cannot be undone.'],
    tip: 'In the terminal, deleting is permanent. There is no Trash.',
  },
  'doc-1-1': {
    body: 'A text editor is the simplest place to write. Word processors add formatting on top.',
    points: ['Open the editor app.', 'Create a new document.', 'Give it a name when you save.'],
    tip: 'Plain .txt files open on every computer.',
  },
  'doc-1-2': {
    body: 'Selecting text lets you change many words at once.',
    points: ['Double-tap selects a word.', 'Drag the handles to select more.', 'Cut, copy or paste the selection.'],
    tip: 'Ctrl + A selects everything in the document.',
  },
  'doc-1-3': {
    body: 'Headings and lists make long documents easy to scan.',
    points: ['Use one main heading.', 'Break ideas into short lists.', 'Leave space between sections.'],
    tip: 'Readers skim first. Make the structure obvious.',
  },
  'web-1-1': {
    body: 'A strong password is long and unique for every account.',
    points: ['Use three random words.', 'Never reuse passwords.', 'Turn on two-step verification.'],
    tip: 'Length beats complexity. "river-mango-cloud" is stronger than "P@ss1".',
  },
  'web-1-2': {
    body: 'Scams try to rush you into clicking, paying or sharing a code.',
    points: ['Be wary of urgent messages.', 'Check the sender address.', 'Never share one-time codes.'],
    tip: 'Real organisations never ask for your password by message.',
  },
  'web-1-3': {
    body: 'Before trusting information, check who wrote it and when.',
    points: ['Who published it?', 'Is it recent?', 'Do other trusted sources agree?'],
    tip: 'Government and university websites are usually reliable starting points.',
  },
  'kb-1-1': {
    body: 'Your fingers rest on the home row: A S D F and J K L ;',
    points: ['Feel for the bumps on F and J.', 'Each finger owns a column.', 'Return to the home row after each key.'],
    tip: 'Accuracy first. Speed comes naturally with practice.',
  },
  'kb-1-2': {
    body: 'Shortcuts do common jobs with two keys instead of many clicks.',
    points: ['Ctrl + C copies.', 'Ctrl + V pastes.', 'Ctrl + Z undoes.'],
    tip: 'On a Mac, use the Cmd key instead of Ctrl.',
  },
  'wd-1-1': {
    body: 'Every website is built from HTML. Tags tell the browser what each piece of the page is.',
    points: ['<h1> makes the biggest heading.', '<p> makes a paragraph.', 'Most tags need a closing tag, like </p>.'],
    tip: 'Open the Web Lab, type your tags, and watch the Preview tab update.',
  },
  'wd-1-2': {
    body: 'Pages become useful when they have pictures, links and lists.',
    points: ['<img> shows a picture. Its alt text describes it.', '<a href="..."> links to another page.', '<ul> holds a list of <li> items.'],
    tip: 'Good alt text helps people who use screen readers.',
  },
  'wd-1-3': {
    body: 'CSS controls how a page looks. A rule picks an element, then sets its properties.',
    points: ['color changes the text colour.', 'background-color fills the area behind it.', 'padding adds space inside an element.'],
    tip: 'Write CSS in the CSS tab. Your page already links to it.',
  },
  'wd-1-4': {
    body: 'Every element is a box. Flexbox arranges the boxes inside a parent.',
    points: ['display: flex puts children in a row.', 'gap adds space between them.', 'border-radius rounds the corners.'],
    tip: 'Once this card looks good, tap Deploy to publish it and share the link.',
  },
};

export function getLessonSections(lessonId: string): LessonSection[] | null {
  const written = authored[lessonId];
  if (written) return written;
  const brief = briefs[lessonId];
  if (!brief) return null;
  return [
    {
      heading: 'The idea',
      blocks: [
        { type: 'text', body: brief.body },
        { type: 'steps', title: 'Key points', items: brief.points },
      ],
    },
    { heading: 'Remember', blocks: [{ type: 'tip', body: brief.tip }] },
  ];
}

export const lessonQuizzes: Record<string, string> = {
  'mfc-1-3': 'quiz-files-basics',
  'mfc-2-2': 'quiz-folders',
  'lx-2-2': 'quiz-linux-ls',
};
