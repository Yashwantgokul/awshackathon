import type { Quiz } from '@/types/lesson';

/** Module-end quizzes for the Linux Terminal course. */
export const linuxQuizzes: Quiz[] = [
  {
    id: 'quiz-find',
    title: 'Finding things',
    lessonId: 'lx-5-4',
    questions: [
      { id: 'q1', prompt: 'Which command shows only the lines of app.log that contain "error"?', options: ['find error app.log', 'grep error app.log', 'cat error', 'head error'], answer: 1, explanation: 'grep searches inside files for matching lines.' },
      { id: 'q2', prompt: 'You forgot where notes.txt is. What finds it?', options: ['find . -name "notes.txt"', 'grep notes.txt', 'ls -z', 'tail notes.txt'], answer: 0, explanation: 'find looks for files by name, starting from the folder you give it.' },
      { id: 'q3', prompt: 'How do you watch a log as new lines are added?', options: ['head -f app.log', 'cat app.log', 'tail -f app.log', 'less -r app.log'], answer: 2, explanation: 'tail -f follows the end of the file. Press Ctrl+C to stop.' },
      { id: 'q4', prompt: 'What does grep -v debug app.log do?', options: ['Shows lines with debug', 'Shows lines WITHOUT debug', 'Deletes debug lines', 'Counts debug lines'], answer: 1, explanation: '-v inverts the match: it shows everything except matching lines.' },
    ],
  },
  {
    id: 'quiz-permissions',
    title: 'Permissions',
    lessonId: 'lx-7-3',
    questions: [
      { id: 'q1', prompt: 'In -rw-r--r--, who can WRITE to the file?', options: ['Everyone', 'Only the owner', 'The group only', 'Nobody'], answer: 1, explanation: 'The first rw- belongs to the owner. The group and others only have r--.' },
      { id: 'q2', prompt: 'You get "Permission denied" running ./deploy.sh. What is the likely fix?', options: ['rm deploy.sh', 'chmod +x deploy.sh', 'cd ..', 'ls -l'], answer: 1, explanation: 'A script needs execute (x) permission before it can run.' },
      { id: 'q3', prompt: 'What does chmod 755 mean?', options: ['Everyone can do everything', 'Owner rwx, others r-x', 'Only the owner can read', 'Nobody can run it'], answer: 1, explanation: '7 is rwx for the owner. 5 is r-x for the group and for others.' },
      { id: 'q4', prompt: 'When should you use sudo?', options: ['Always, to avoid errors', 'Only when you know why you need admin rights', 'Never', 'Only on weekends'], answer: 1, explanation: 'sudo is powerful. Understand the error first, then use it for the one command that needs it.' },
    ],
  },
  {
    id: 'quiz-system',
    title: 'Processes and the system',
    lessonId: 'lx-8-4',
    questions: [
      { id: 'q1', prompt: 'What is a PID?', options: ['A file name', 'The ID number of a running process', 'A password', 'A folder'], answer: 1, explanation: 'Every running program gets a Process ID.' },
      { id: 'q2', prompt: 'A server says "No space left on device". Which command checks disk space?', options: ['free -h', 'top', 'df -h', 'ps aux'], answer: 2, explanation: 'df -h shows how full each disk is. free shows memory.' },
      { id: 'q3', prompt: 'What is the polite way to stop process 4321?', options: ['kill -9 4321', 'kill 4321', 'rm 4321', 'stop 4321'], answer: 1, explanation: 'kill sends a polite request. kill -9 is the forceful last resort.' },
      { id: 'q4', prompt: 'What does the & at the end of a command do?', options: ['Runs it in the background', 'Deletes the output', 'Runs it twice', 'Makes it admin'], answer: 0, explanation: 'The shell starts the command and gives you the prompt back right away.' },
    ],
  },
  {
    id: 'quiz-network',
    title: 'Software and the network',
    lessonId: 'lx-9-4',
    questions: [
      { id: 'q1', prompt: 'Which command installs software on Ubuntu?', options: ['sudo apt install htop', 'install htop', 'curl htop', 'get htop'], answer: 0, explanation: 'apt is the package manager. Installing needs sudo.' },
      { id: 'q2', prompt: 'curl -I shows…', options: ['The whole web page', 'Only the response headers and status code', 'Your IP address', 'The page source in colour'], answer: 1, explanation: '-I asks for headers only. It is a quick way to check a status code.' },
      { id: 'q3', prompt: 'What does ssh student@server do?', options: ['Copies a file', 'Opens a terminal on another computer', 'Restarts the server', 'Installs a package'], answer: 1, explanation: 'ssh logs you in to a remote machine.' },
      { id: 'q4', prompt: 'What does an HTTP status of 500 usually mean?', options: ['Page not found', 'Success', 'The server had an error', 'You are not allowed in'], answer: 2, explanation: '5xx means the server broke. 4xx means the request was wrong.' },
    ],
  },
  {
    id: 'quiz-scripts',
    title: 'Scripts and automation',
    lessonId: 'lx-10-5',
    questions: [
      { id: 'q1', prompt: 'What is the first line of a bash script called?', options: ['The header', 'The shebang, #!/bin/bash', 'The main', 'The prompt'], answer: 1, explanation: 'The shebang tells the system which program should run the file.' },
      { id: 'q2', prompt: 'How do you read a variable called name?', options: ['name', '$name', '&name', '#name'], answer: 1, explanation: 'A dollar sign reads the value. Set it without one: name="Asha".' },
      { id: 'q3', prompt: 'In cron, what does 0 2 * * * mean?', options: ['Every 2 minutes', 'Every day at 2:00 AM', 'On the 2nd of the month', 'Every 2 hours'], answer: 1, explanation: 'Minute 0, hour 2, every day, every month, every weekday.' },
      { id: 'q4', prompt: 'A command succeeded. What does $? hold?', options: ['1', '0', 'true', 'The command name'], answer: 1, explanation: '0 means success. Anything else means something went wrong.' },
    ],
  },
];
