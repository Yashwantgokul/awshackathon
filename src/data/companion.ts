import type { MascotMood } from '@/components/companion/mascot';

/**
 * What the student asks at the start of each lesson section, keyed by section
 * heading. Nimbus answers with the section's first paragraph.
 */
export const sectionPrompts: Record<string, { ask: string; mood?: MascotMood }> = {
  'The manager inside every computer': { ask: 'What actually runs a computer?', mood: 'happy' },
  'You already use one': { ask: 'Wait, have I used an operating system before?', mood: 'wow' },
  'Your desktop is your desk': { ask: 'What is the desktop on a computer?' },
  'Parts of the desktop': { ask: 'What are all these things on the screen?', mood: 'thinking' },
  'Everything is a file': { ask: 'What is a file, really?' },
  'Where files live': { ask: 'Where do my files go when I save them?', mood: 'thinking' },
  'What is a folder?': { ask: 'What is a folder used for?' },
  'How to create a folder': { ask: 'How do I make my own folder?', mood: 'cheer' },
  'Now try it yourself': { ask: 'Can I try it on a real computer?', mood: 'cheer' },
  'Names that make sense': { ask: 'How should I name my files?', mood: 'thinking' },
  'Keep the ending': { ask: 'What is the .docx bit at the end of a name?', mood: 'wow' },
  'A place for everything': { ask: 'How do I keep things tidy?' },
  'Starting a document': { ask: 'How do I start writing something?' },
  'Editing text': { ask: 'What if I make a mistake?', mood: 'thinking' },
  'Save early, save often': { ask: 'Why does everyone keep saying "save"?', mood: 'wow' },
  'Typing instead of tapping': { ask: 'Why would anyone type commands?', mood: 'thinking' },
  'Five commands to start with': { ask: 'Which commands should I learn first?', mood: 'cheer' },
  'Practice in the lab': { ask: 'Where can I practise these?', mood: 'cheer' },
  'Moving around': { ask: 'How do I move between folders?' },
  'The idea': { ask: 'So what is this lesson about?' },
  Remember: { ask: 'Anything I should remember?', mood: 'cheer' },
};

/** Opening line when a section starts with something other than a paragraph. */
export const leadIns: Record<string, string> = {
  steps: "Let's go step by step. Follow along below.",
  tip: "Here's a little trick I always use.",
  command: 'Try typing this. I will explain what it does.',
  visual: 'Take a look at this picture first.',
  analogy: 'Think of it like this.',
};
