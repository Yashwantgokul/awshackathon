import type { LessonSection } from '@/types/lesson';

/**
 * The Linux Terminal course, written for someone who has never opened a terminal.
 * Every lesson has the same three beats so students always know where they are:
 * the idea (with a real-life comparison), see it work (commands with plain explanations),
 * and one thing to remember.
 */
interface Lesson {
  /** The question the student asks to start. */
  ask: string;
  idea: string;
  /** A real-life comparison that makes the idea stick. */
  like?: [title: string, body: string];
  /** Commands to look at, each with a one-line explanation. */
  cmds?: [command: string, explain: string][];
  /** Three short points that sum the lesson up. */
  points?: string[];
  tip: string;
  /** An optional extra challenge. */
  secret?: string;
}

const lessons: Record<string, Lesson> = {
  // ---------- 1 · Hello, shell ----------
  'lx-1-1': {
    ask: 'What are Linux and the shell?',
    idea: 'Linux is an operating system, like Windows or Android. It runs most of the internet: nearly every website, app server and cloud machine. The shell is the program where you control it by typing.',
    like: ['Like ordering by text', 'Clicking is like pointing at a menu. Typing is like telling the waiter exactly what you want. It takes a minute to learn, then it is faster and you can repeat it any time.'],
    points: ['Linux runs servers, phones, routers and the cloud.', 'The terminal is the window. The shell is the program inside it.', 'You type a command, press Enter, and it runs.'],
    tip: 'The most common shell is called bash. You will see that name a lot.',
  },
  'lx-1-2': {
    ask: 'Can I type my first commands?',
    idea: 'Three commands tell you everything you need at the start: where you are, what is here, and how to make something new.',
    cmds: [
      ['pwd', 'Print where you are, like "you are here" on a map.'],
      ['ls', 'List what is in this folder.'],
      ['mkdir projects', 'Make a new folder called projects.'],
    ],
    points: ['Commands are lowercase.', 'Put one space between the command and its name.', 'Nothing happens until you press Enter.'],
    tip: 'Use the help command any time to see what is available in the practice terminal.',
  },
  'lx-1-3': {
    ask: 'What is all that text before my cursor?',
    idea: 'The prompt tells you who you are, which computer you are on and which folder you are in. It is the shell saying "ready when you are".',
    cmds: [['student@uptime:~$', 'user student, on the computer uptime, in the home folder (~). The $ means ready for a command.']],
    points: ['student is your user name.', 'uptime is the computer name.', '~ is a short way to write your home folder.'],
    tip: 'If the prompt ends with # instead of $, you are the all-powerful admin. Be careful.',
  },
  'lx-1-4': {
    ask: 'How do I get unstuck without leaving the terminal?',
    idea: 'Good engineers do not memorise everything. They use three tricks: Tab to finish names, the up arrow to bring back old commands, and help pages when they forget.',
    like: ['Like autocomplete on your phone', 'Type the first letters of a file name, press Tab, and the shell finishes it. It also prevents typos.'],
    cmds: [
      ['Tab', 'Finish a name. Press it twice to see every option.'],
      ['↑ and ↓', 'Walk back through commands you already typed.'],
      ['history', 'Show a numbered list of your recent commands.'],
      ['ls --help', 'Most commands explain themselves with --help.'],
      ['man ls', 'Open the full manual. Press q to leave.'],
      ['Ctrl+C', 'Stop whatever is running right now.'],
    ],
    tip: 'Stuck in a screen you cannot leave? Try q, then Ctrl+C.',
  },

  // ---------- 2 · Making things ----------
  'lx-2-1': {
    ask: 'How do I make a file?',
    idea: 'touch creates a new, empty file. It is the quickest way to make a file from the terminal.',
    cmds: [
      ['touch notes.txt', 'Make an empty file called notes.txt.'],
      ['touch a.txt b.txt c.txt', 'Make three files at once.'],
      ['ls', 'Check that they are there.'],
    ],
    points: ['A file name can have letters, numbers, dots and dashes.', 'Avoid spaces in names. Use notes-2026.txt.', 'Running touch on a file that exists does no harm.'],
    tip: 'File names are case-sensitive. Notes.txt and notes.txt are two different files.',
  },
  'lx-2-2': {
    ask: 'What can ls show me?',
    idea: 'ls lists what is inside a folder. Add a flag after it, such as -l, to get more detail.',
    cmds: [
      ['ls', 'The names of files and folders.'],
      ['ls -l', 'The long list: permissions, owner, size and date.'],
      ['ls -a', 'Include hidden files, the ones that start with a dot.'],
      ['ls -lh', 'Long list with sizes you can read, like 4K or 2M.'],
    ],
    points: ['Flags start with a dash and change what a command does.', 'You can combine them: ls -la.', 'Folders usually show with a / at the end.'],
    tip: 'When you are not sure where you are, run pwd then ls. It fixes most confusion.',
  },
  'lx-2-3': {
    ask: 'Can I build a real project folder?',
    idea: 'Real projects have a tidy structure. You can build one with a few commands in under a minute.',
    cmds: [
      ['mkdir myapp', 'Make the main folder.'],
      ['cd myapp', 'Step inside it.'],
      ['mkdir src docs', 'Make two folders with one command.'],
      ['touch README.md', 'Add the README, the first file everyone reads.'],
    ],
    points: ['Name folders for what is inside them.', 'Put code in src, notes in docs.', 'Every project should have a README.'],
    tip: 'mkdir -p a/b/c creates a whole chain of folders in one go.',
  },
  'lx-2-4': {
    ask: 'How do I put text in a file and read it back?',
    idea: 'echo prints text. With > it writes that text into a file instead. cat then shows you the file.',
    cmds: [
      ['echo "Hello Linux"', 'Print the words on screen.'],
      ['echo "Hello Linux" > hello.txt', 'Write them into hello.txt. This replaces what was there.'],
      ['echo "Second line" >> hello.txt', 'Add a line to the end without erasing the file.'],
      ['cat hello.txt', 'Show the whole file.'],
    ],
    points: ['One > replaces the file.', 'Two >> adds to the end.', 'cat is short for concatenate, but you will use it to read.'],
    tip: 'Be careful with a single >. It overwrites without asking.',
  },

  // ---------- 3 · Moving around ----------
  'lx-3-1': {
    ask: 'How do I move between folders?',
    idea: 'cd means change directory. Directory is the Linux word for folder. It is how you walk around the computer.',
    cmds: [
      ['cd projects', 'Go into the projects folder.'],
      ['cd ..', 'Go up one level. The two dots mean "the folder above".'],
      ['cd ~', 'Go straight home from anywhere.'],
      ['cd -', 'Jump back to where you just were.'],
    ],
    tip: 'Lost? cd ~ always takes you home.',
  },
  'lx-3-2': {
    ask: 'What is the difference between absolute and relative paths?',
    idea: 'A path is the address of a file. An absolute path starts at the very top, /, and works from anywhere. A relative path starts from where you are now.',
    like: ['Like giving directions', 'Absolute: "123 Main Street, Chennai". Relative: "two doors down on the left". The second only makes sense if you know where I am standing.'],
    cmds: [
      ['cd /home/student/projects', 'Absolute: always lands in the same place.'],
      ['cd projects', 'Relative: depends on the folder you are in.'],
      ['cd ../docs', 'Relative: up one level, then into docs.'],
    ],
    points: ['/ is the root, the top of everything.', '. means here and .. means one level up.', '~ is your home folder.'],
    tip: 'In scripts, absolute paths are safer. At the keyboard, relative paths are quicker.',
  },
  'lx-3-3': {
    ask: 'Can I try a deeper folder tree?',
    idea: 'Practise building and walking a nested path. You will use this every day.',
    cmds: [
      ['mkdir -p school/2026/maths', 'Make all three folders at once.'],
      ['cd school/2026/maths', 'Walk down in one command.'],
      ['pwd', 'Confirm the full path.'],
    ],
    tip: 'From deep inside, cd ../../.. climbs three levels in one go.',
    secret: 'From inside maths, get back home using only cd .. commands.',
  },
  'lx-3-4': {
    ask: 'What are all those folders at the top of Linux?',
    idea: 'Every Linux machine has the same map. Once you know it, any server feels familiar.',
    cmds: [
      ['/home', 'Where users keep their own files. Yours is /home/student.'],
      ['/etc', 'Settings for the system and for programs.'],
      ['/var/log', 'Logs: what happened and when. The first place to look when something breaks.'],
      ['/tmp', 'A scratch area. Safe to use, may be cleared on restart.'],
      ['/bin and /usr/bin', 'The programs that run your commands.'],
    ],
    points: ['Everything starts at /, the root.', 'Settings live in /etc, logs in /var/log.', 'Linux has no C: or D: drives. It is one tree.'],
    tip: 'Try ls /etc to peek at the settings of your own machine. Looking is safe.',
  },

  // ---------- 4 · Copy, move, delete ----------
  'lx-4-1': {
    ask: 'Why can I not see some files?',
    idea: 'Files whose names start with a dot are hidden. Programs use them for settings. ls hides them until you ask.',
    cmds: [
      ['ls -a', 'Show hidden files too.'],
      ['.bashrc', 'A hidden file of settings for your shell.'],
    ],
    points: ['A leading dot means hidden.', 'Hidden does not mean secret. Anyone can see it with -a.', 'You will meet .gitignore and .env later.'],
    tip: '. and .. also show up in ls -a. They mean "here" and "the folder above".',
  },
  'lx-4-2': {
    ask: 'How do I copy and move files?',
    idea: 'cp makes a copy. mv moves a file, and also renames it, because renaming is just moving to a new name.',
    cmds: [
      ['cp notes.txt backup.txt', 'Copy notes.txt to a new file called backup.txt.'],
      ['cp -r project project-old', 'Copy a whole folder. -r means recursive: everything inside.'],
      ['mv notes.txt docs/', 'Move the file into the docs folder.'],
      ['mv old.txt new.txt', 'Rename old.txt to new.txt.'],
    ],
    points: ['cp leaves the original. mv does not.', 'Folders need -r with cp.', 'The first name is the source, the second is the destination.'],
    tip: 'If the destination already exists, cp and mv will overwrite it. Check with ls first.',
  },
  'lx-4-3': {
    ask: 'How do I delete things without regret?',
    idea: 'rm removes files for good. There is no recycle bin in the terminal, so slow down and look first.',
    cmds: [
      ['rm old.txt', 'Delete one file.'],
      ['rm -i old.txt', 'Ask "are you sure?" before deleting.'],
      ['rmdir empty-folder', 'Delete a folder only if it is empty.'],
      ['rm -r folder', 'Delete a folder and everything in it. Handle with care.'],
    ],
    points: ['Deleted means gone.', 'Run ls first so you know what you are deleting.', 'Never run rm -rf / or anything with a lonely /.'],
    tip: 'Not sure? Use rm -i. The extra second can save a whole afternoon.',
  },
  'lx-4-4': {
    ask: 'Can I act on many files at once?',
    idea: 'Wildcards are shortcuts that match many names. The shell expands them before the command runs.',
    cmds: [
      ['ls *.txt', '* means anything. This lists every file ending in .txt.'],
      ['ls report?.pdf', '? means exactly one character. Matches report1.pdf but not report10.pdf.'],
      ['cp *.jpg photos/', 'Copy every jpg into photos.'],
      ['rm *.tmp', 'Delete every .tmp file. Check with ls *.tmp first.'],
    ],
    points: ['* matches any number of characters.', '? matches exactly one.', 'Always preview with ls before a wildcard rm.'],
    tip: 'echo *.txt shows you what a wildcard will match, with no risk.',
  },

  // ---------- 5 · Finding things ----------
  'lx-5-1': {
    ask: 'How do I search inside files?',
    idea: 'grep reads text and shows only the lines that match your word. It is the fastest way to find one error in a huge log.',
    like: ['Like Ctrl+F for the terminal', 'You give it a word and a file. It prints every line that has the word.'],
    cmds: [
      ['grep error app.log', 'Show every line containing "error".'],
      ['grep -i error app.log', 'Ignore capital letters.'],
      ['grep -n error app.log', 'Show line numbers too.'],
      ['grep -r "TODO" .', 'Search every file in this folder and below.'],
      ['grep -v debug app.log', 'Show lines that do NOT match.'],
    ],
    tip: 'Put quotes around phrases with spaces: grep "not found" app.log',
  },
  'lx-5-2': {
    ask: 'How do I find a file when I forgot where it is?',
    idea: 'find walks through folders and lists files that match your rules: name, type, size or age.',
    cmds: [
      ['find . -name "notes.txt"', 'Look from here downwards for that exact name.'],
      ['find . -name "*.log"', 'Find every log file.'],
      ['find . -type d', 'Only folders. -type f is only files.'],
      ['find . -size +10M', 'Files bigger than 10 megabytes.'],
      ['find . -mtime -1', 'Changed in the last day.'],
    ],
    points: ['The first thing after find is where to start. A dot means here.', 'Put wildcard patterns in quotes.', 'grep searches inside files. find searches for files.'],
    tip: 'Not allowed somewhere? You will see "Permission denied" lines. They are noise, not a failure.',
  },
  'lx-5-3': {
    ask: 'What if a file is huge?',
    idea: 'Never open a giant log all at once. Look at the start, the end, or follow it live.',
    cmds: [
      ['head app.log', 'First ten lines.'],
      ['tail app.log', 'Last ten lines. The newest news is at the bottom.'],
      ['tail -n 50 app.log', 'Last fifty lines.'],
      ['tail -f app.log', 'Keep watching. New lines appear as they are written. Ctrl+C to stop.'],
      ['less app.log', 'Scroll a long file page by page. Press q to quit.'],
    ],
    tip: 'During an outage, tail -f the error log while you reproduce the problem.',
  },
  'lx-5-4': {
    ask: 'Ready to test what I know about searching?',
    idea: 'A quick quiz on grep, find, head and tail. Pass mark is 60%.',
    tip: 'Read each question slowly. The answers are in the last three lessons.',
  },

  // ---------- 6 · Pipes and power ----------
  'lx-6-1': {
    ask: 'What does the pipe do?',
    idea: 'The pipe | sends the output of one command into the next. Small tools, chained, can answer big questions.',
    like: ['Like a kitchen line', 'One person chops, the next cooks, the next plates. Each does one job. The pipe is the counter they pass things across.'],
    cmds: [
      ['ls | wc -l', 'Count the files in this folder.'],
      ['cat app.log | grep error', 'Read the log, keep only the errors.'],
      ['ls -l | less', 'Page through a long listing.'],
    ],
    points: ['Read a pipe from left to right.', 'Each command only does one small job.', 'You can chain as many as you like.'],
    tip: 'Build pipes one step at a time. Run the first part, check it, then add the next.',
  },
  'lx-6-2': {
    ask: 'How do I save output to a file?',
    idea: 'Redirects send what a command prints into a file instead of the screen.',
    cmds: [
      ['ls > files.txt', 'Save the listing. This replaces files.txt.'],
      ['date >> log.txt', 'Add today\'s date to the end of log.txt.'],
      ['grep error app.log > errors.txt', 'Keep only the errors in their own file.'],
      ['command 2> errors.txt', 'Save only the error messages. 2 means the error stream.'],
    ],
    tip: '> replaces. >> adds. If you only remember one thing, remember that.',
  },
  'lx-6-4': {
    ask: 'What tools help me shape text?',
    idea: 'Four small commands do most of the work in a pipe: sort orders lines, uniq removes repeats, wc counts, and cut picks columns.',
    cmds: [
      ['sort names.txt', 'Alphabetical order. sort -n sorts numbers properly.'],
      ['sort names.txt | uniq', 'Remove repeated lines. uniq only removes repeats that sit next to each other, so sort first.'],
      ['uniq -c', 'Count how many times each line appears.'],
      ['wc -l notes.txt', 'Count lines. -w counts words.'],
      ['cut -d, -f2 marks.csv', 'Take the second column of a comma separated file.'],
    ],
    points: ['sort | uniq -c | sort -nr ranks things by how common they are.', 'wc -l is the quickest counter.', 'cut works on columns, grep on lines.'],
    tip: 'Top five most common errors: grep error app.log | sort | uniq -c | sort -nr | head -5',
  },
  'lx-6-3': { ask: 'Time for the pipes quiz.', idea: 'Three questions on pipes and redirects.', tip: 'Read pipes from left to right.' },

  // ---------- 7 · Who can do what ----------
  'lx-7-1': {
    ask: 'Why does it say "Permission denied"?',
    idea: 'Every file has an owner and rules for who can read it, change it or run it. Linux checks these rules every single time.',
    cmds: [
      ['ls -l notes.txt', 'Shows something like -rw-r--r-- 1 student student 12 notes.txt'],
      ['-rw-r--r--', 'First dash: a file. Then owner rw-, group r--, others r--.'],
      ['whoami', 'Shows which user you are.'],
      ['sudo command', 'Run one command as the admin. Use it only when you know why.'],
    ],
    points: ['r is read, w is write, x is execute.', 'Three groups: the owner, the group, everyone else.', 'A folder needs x to be entered.'],
    tip: 'Permission denied is not a bug. It is Linux protecting something. Find out why before using sudo.',
  },
  'lx-7-2': {
    ask: 'How do I change permissions or make a script run?',
    idea: 'chmod changes the rules. The two ways to write it are letters (+x) and numbers (755).',
    cmds: [
      ['chmod +x deploy.sh', 'Let everyone run the file.'],
      ['./deploy.sh', 'Run it. The ./ says "the one in this folder".'],
      ['chmod 600 secrets.txt', 'Only you can read and write.'],
      ['chmod 755 deploy.sh', 'Owner can do everything, others can read and run.'],
    ],
    points: ['Each number is r=4 plus w=2 plus x=1.', '7 means rwx, 5 means r-x, 4 means r--.', 'A file needs x before ./file will work.'],
    tip: 'Never use chmod 777. It lets anyone change the file.',
    secret: 'Work out what chmod 640 means, digit by digit.',
  },
  'lx-7-3': { ask: 'Ready for the permissions quiz?', idea: 'Four questions on owners, permissions and chmod.', tip: 'Remember r=4, w=2, x=1.' },

  // ---------- 8 · Processes and the system ----------
  'lx-8-1': {
    ask: 'What is running on my computer right now?',
    idea: 'Every running program is a process, and each has a number called a PID. You can list them and see which ones are using the most.',
    like: ['Like the staff in a restaurant', 'Each person has a badge number and a job. ps is the staff list. top is the manager watching who is busiest.'],
    cmds: [
      ['ps aux', 'List every process with its owner, PID and memory use.'],
      ['ps aux | grep nginx', 'Is nginx running?'],
      ['top', 'A live view, updating every few seconds. Press q to leave.'],
    ],
    points: ['A process is a running program.', 'PID is its ID number.', 'top shows who is using the CPU and memory.'],
    tip: 'When a server is slow, top is often the first command a professional types.',
  },
  'lx-8-2': {
    ask: 'How do I stop or hide a running program?',
    idea: 'You can stop a program politely, force it, or run it in the background so you can keep typing.',
    cmds: [
      ['Ctrl+C', 'Stop the program running in front of you.'],
      ['sleep 100 &', 'The & runs it in the background and gives you the prompt back.'],
      ['jobs', 'List what you have running in the background.'],
      ['kill 1234', 'Ask process 1234 to stop nicely.'],
      ['kill -9 1234', 'Force it to stop. Use when the polite way fails.'],
    ],
    points: ['Try Ctrl+C first, then kill, then kill -9.', 'Find the PID with ps aux | grep name.', 'Only kill things you recognise.'],
    tip: 'kill -9 gives the program no chance to save its work. It is the last resort.',
  },
  'lx-8-3': {
    ask: 'How do I check disk space and memory?',
    idea: 'Two common outages are a full disk and no memory left. These commands answer both in seconds.',
    cmds: [
      ['df -h', 'How full each disk is. -h means human readable sizes.'],
      ['du -sh *', 'How big each item in this folder is.'],
      ['free -h', 'Used and free memory.'],
      ['uptime', 'How long the machine has been on and how busy it is.'],
      ['uname -a', 'Which Linux this is.'],
    ],
    points: ['Use% near 100 on df -h is a problem.', 'du finds what is eating the space.', 'free shows memory, not disk.'],
    tip: 'Disk full? Find the culprit with du -sh /var/log/* | sort -h',
  },
  'lx-8-4': { ask: 'Ready for the system quiz?', idea: 'Four questions on processes, disk and memory.', tip: 'Think of PIDs as badge numbers.' },

  // ---------- 9 · Software and the network ----------
  'lx-9-1': {
    ask: 'How do I install software on Linux?',
    idea: 'Instead of downloading installers from websites, Linux uses a package manager: a trusted app store you drive by typing. On Ubuntu and Debian it is called apt.',
    cmds: [
      ['sudo apt update', 'Refresh the list of available software.'],
      ['sudo apt install htop', 'Install a program called htop.'],
      ['apt search nginx', 'Search for software.'],
      ['sudo apt remove htop', 'Uninstall it.'],
    ],
    points: ['sudo means run as admin. Installing needs it.', 'Always run apt update first.', 'Packages come from repositories your system trusts.'],
    tip: 'Other families use other names: dnf on Fedora, pacman on Arch, but the idea is the same.',
  },
  'lx-9-2': {
    ask: 'How do I check if a website or server is reachable?',
    idea: 'Two commands cover most of what you need. ping asks "are you there?". curl asks a web server for a page, just like a browser.',
    cmds: [
      ['ping -c 3 google.com', 'Send three tiny messages and time the reply.'],
      ['curl https://example.com', 'Download the page and print it.'],
      ['curl -I https://example.com', 'Show only the response headers, including the status code.'],
      ['curl -o page.html https://example.com', 'Save the page to a file.'],
    ],
    points: ['200 means OK, 404 means not found, 500 means the server broke.', 'ping tests the connection.', 'curl tests the web service.'],
    tip: 'A website that does not load might be a DNS problem. ping the IP address to find out.',
  },
  'lx-9-3': {
    ask: 'How do I control another computer from mine?',
    idea: 'ssh opens a terminal on a remote machine. It is how engineers manage servers all over the world. scp copies files across.',
    like: ['Like a remote control', 'You sit here. The commands run there. What you see is that computer\'s terminal.'],
    cmds: [
      ['ssh student@192.168.1.20', 'Log in to a machine. The part before @ is the user.'],
      ['exit', 'Come back to your own computer.'],
      ['scp report.pdf student@192.168.1.20:/tmp/', 'Copy a file to the other machine.'],
      ['ssh-keygen', 'Make a key pair so you can log in without typing a password.'],
    ],
    points: ['ssh gives you a shell on another machine.', 'Keys are safer than passwords.', 'Never share your private key, the file without .pub.'],
    tip: 'Always check the prompt. It tells you which machine you are about to run a command on.',
  },
  'lx-9-4': { ask: 'Ready for the network quiz?', idea: 'Four questions on apt, curl and ssh.', tip: 'Think of ssh as a remote control.' },

  // ---------- 10 · Scripts and automation ----------
  'lx-10-1': {
    ask: 'What are variables and the environment?',
    idea: 'A variable stores a value under a name so you can reuse it. Some variables belong to the system, like where to look for programs.',
    cmds: [
      ['name="Asha"', 'Make a variable. No spaces around the equals sign.'],
      ['echo "Hello, $name"', 'Use it with a dollar sign.'],
      ['echo $HOME', 'A built-in variable with your home folder.'],
      ['echo $PATH', 'The folders the shell searches when you type a command.'],
      ['export MODE=test', 'Make a variable available to programs you start.'],
    ],
    points: ['No spaces around = when you set a variable.', '$name reads it.', 'PATH is why typing ls works from anywhere.'],
    tip: 'Programs read settings from environment variables, so you will meet them again in cloud work.',
  },
  'lx-10-2': {
    ask: 'How do I write my first script?',
    idea: 'A script is a text file full of commands. Run it, and the commands run one after the other. It is how you automate anything you do twice.',
    cmds: [
      ['touch hello.sh', 'Make the file.'],
      ['#!/bin/bash', 'The first line of a script. It says which shell should run it.'],
      ['echo "Hello from my script"', 'Then add your commands, one per line.'],
      ['chmod +x hello.sh', 'Let the file run.'],
      ['./hello.sh', 'Run it.'],
    ],
    points: ['The first line is called a shebang.', 'The file needs x permission.', 'Start small: three lines is a script.'],
    tip: 'In the practice terminal you can create the file. Try the rest in the Linux computer lab.',
  },
  'lx-10-3': {
    ask: 'Can a script make decisions and repeat things?',
    idea: 'if chooses between actions. for repeats an action. Together they turn a list of commands into a program.',
    cmds: [
      ['if [ -f notes.txt ]; then echo "found"; fi', 'Only say "found" if notes.txt exists.'],
      ['for f in *.txt; do echo "$f"; done', 'Do something for every .txt file.'],
      ['for i in 1 2 3; do echo "Round $i"; done', 'Repeat three times.'],
      ['$?', 'The result of the last command. 0 means it worked.'],
    ],
    points: ['Spaces inside [ ] matter.', 'Every if ends with fi, every for with done.', 'A command that succeeds returns 0.'],
    tip: 'Add set -e at the top of a script so it stops at the first error instead of carrying on.',
  },
  'lx-10-4': {
    ask: 'How do I run something automatically?',
    idea: 'cron runs commands on a schedule, like a backup every night. You write the schedule in a small table called a crontab.',
    cmds: [
      ['crontab -e', 'Edit your schedule.'],
      ['0 2 * * * /home/student/backup.sh', 'Run backup.sh every day at 2:00 AM.'],
      ['*/15 * * * * /home/student/check.sh', 'Run every 15 minutes.'],
      ['crontab -l', 'See what is scheduled.'],
    ],
    points: ['Five fields: minute, hour, day, month, weekday.', 'A star means "every".', 'Always use full paths in cron jobs.'],
    tip: 'cron runs with very little environment. If a script works by hand but not in cron, check the PATH.',
  },
  'lx-10-5': { ask: 'Ready for the final quiz?', idea: 'Four questions on variables, scripts and cron. Pass it to finish the course.', tip: 'You have come a long way. Take your time.' },
};

/** Turns a lesson into the sections the lesson screen shows. */
function build(l: Lesson): LessonSection[] {
  const first: LessonSection = {
    heading: 'The idea',
    ask: l.ask,
    blocks: [
      { type: 'text', body: l.idea },
      ...(l.like ? [{ type: 'analogy' as const, title: l.like[0], body: l.like[1] }] : []),
    ],
  };
  const sections: LessonSection[] = [first];
  if (l.cmds || l.points) {
    sections.push({
      heading: 'See it work',
      ask: 'Can you show me?',
      blocks: [
        ...(l.cmds ?? []).map(([command, explain]) =>
          // Real commands get a terminal line. Keys, paths and patterns are shown as a labelled note instead.
          /^[a-z0-9*][\w./*-]*(\s|=|$)/.test(command) && !/^(Tab|Ctrl)/.test(command)
            ? ({ type: 'command' as const, command, explain })
            : ({ type: 'analogy' as const, title: command, body: explain }),
        ),
        ...(l.points ? [{ type: 'steps' as const, title: 'Key points', items: l.points }] : []),
      ],
    });
  }
  sections.push({
    heading: 'Remember',
    blocks: [
      { type: 'tip', body: l.tip },
      ...(l.secret ? [{ type: 'analogy' as const, title: 'Secret mission', body: l.secret }] : []),
    ],
  });
  return sections;
}

export const linuxLessons: Record<string, LessonSection[]> = Object.fromEntries(Object.entries(lessons).map(([id, l]) => [id, build(l)]));
