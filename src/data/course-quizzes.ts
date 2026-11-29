import type { Quiz } from '@/types/lesson';

/** End-of-course quizzes for Servers, On-Call, System Design and Web. */
export const courseQuizzes: Quiz[] = [
  {
    id: 'quiz-servers',
    title: 'Servers and the web',
    lessonId: 'srv-3-4',
    questions: [
      { id: 'q1', prompt: 'Which port does HTTPS use?', options: ['22', '80', '443', '3306'], answer: 2, explanation: '443 is HTTPS. 80 is plain HTTP and 22 is SSH.' },
      { id: 'q2', prompt: 'A site opens by IP address but not by name. What is probably broken?', options: ['The server', 'DNS', 'The CSS', 'The database'], answer: 1, explanation: 'The server answers, so the step turning the name into an IP, DNS, is failing.' },
      { id: 'q3', prompt: 'Which should never be committed to a public repo?', options: ['The README', 'An API key', 'A logo', 'A licence'], answer: 1, explanation: 'Secrets go in environment variables or a secret store, never in code.' },
      { id: 'q4', prompt: 'Which ports should a public website firewall allow for everyone?', options: ['All ports', '80 and 443', 'Only 22', '5432'], answer: 1, explanation: 'Open only what the world needs. A website needs 80 and 443.' },
    ],
  },
  {
    id: 'quiz-oncall',
    title: 'On-call',
    lessonId: 'oc-3-3',
    questions: [
      { id: 'q1', prompt: 'Errors begin right after a deploy. What is the fastest safe move?', options: ['Debug live for an hour', 'Roll back to the last good version', 'Add servers', 'Wait'], answer: 1, explanation: 'Roll back to restore service, then investigate calmly.' },
      { id: 'q2', prompt: 'Which is NOT one of the four golden signals?', options: ['Latency', 'Traffic', 'Colour theme', 'Saturation'], answer: 2, explanation: 'The four are latency, traffic, errors and saturation.' },
      { id: 'q3', prompt: 'In a blameless postmortem you ask…', options: ['Who is at fault?', 'How did the system let this happen?', 'Who should be fired?', 'Nothing'], answer: 1, explanation: 'Fixing the system prevents it for everyone. Blame makes people hide problems.' },
      { id: 'q4', prompt: 'Checkout is broken for every customer. Severity?', options: ['Lowest', 'Highest', 'None', 'Cosmetic'], answer: 1, explanation: 'Customers cannot pay, so it is the highest severity.' },
    ],
  },
  {
    id: 'quiz-design',
    title: 'System design',
    lessonId: 'sd-4-4',
    questions: [
      { id: 'q1', prompt: 'A system is 95% reads. What is the first scaling step?', options: ['Shard immediately', 'Add a cache and read replicas', 'Rewrite it', 'Remove the database'], answer: 1, explanation: 'Read-heavy loads scale cheaply with caches and replicas before sharding.' },
      { id: 'q2', prompt: 'Two people book the last seat at once. What stops a double sale?', options: ['A bigger server', 'A transaction with a lock or unique constraint', 'A redder button', 'A longer page'], answer: 1, explanation: 'The check and the booking must happen in one safe step.' },
      { id: 'q3', prompt: 'What makes a payment retry safe?', options: ['Idempotency keys', 'Retrying faster', 'Hiding the button', 'Bigger timeouts only'], answer: 0, explanation: 'The same key returns the first result instead of charging again.' },
      { id: 'q4', prompt: 'A server runs out of memory when 1 lakh requests queue up. What helps first?', options: ['Turn extra requests away', 'More colours', 'A longer queue', 'Nothing'], answer: 0, explanation: 'Limit the line so the server stays alive. Then make it faster.' },
    ],
  },
  {
    id: 'quiz-web',
    title: 'Web basics',
    lessonId: 'wd-3-3',
    questions: [
      { id: 'q1', prompt: 'Which language gives a page its structure?', options: ['HTML', 'CSS', 'SQL', 'Python'], answer: 0, explanation: 'HTML is the structure. CSS is the style. JavaScript is the behaviour.' },
      { id: 'q2', prompt: 'Which property adds space INSIDE a box?', options: ['margin', 'padding', 'gap', 'border'], answer: 1, explanation: 'padding is inside the border. margin is outside.' },
      { id: 'q3', prompt: 'What turns on flexbox?', options: ['display: flex on the parent', 'float: left', 'position: flex', 'flex on the body only'], answer: 0, explanation: 'display: flex goes on the parent so its children line up.' },
      { id: 'q4', prompt: 'Which is safe to put on a public page?', options: ['Your OTP', 'Your project', 'Your password', 'Your Aadhaar number'], answer: 1, explanation: 'Anything published is visible to everyone. Never share private details.' },
    ],
  },
];
