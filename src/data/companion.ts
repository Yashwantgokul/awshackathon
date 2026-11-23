import type { ByteMood } from '@/components/companion/byte';

/**
 * What the student asks at the start of each lesson section, keyed by section
 * heading. Byte answers with the section's first paragraph.
 */
export const sectionPrompts: Record<string, { ask: string; mood?: ByteMood }> = {
  'The manager inside every computer': { ask: 'What actually runs a computer?', mood: 'happy' },
  'You already use one': { ask: 'Wait, have I used an operating system before?', mood: 'surprised' },
  'Your desktop is your desk': { ask: 'What is the desktop on a computer?' },
  'Parts of the desktop': { ask: 'What are all these things on the screen?', mood: 'thinking' },
  'Everything is a file': { ask: 'What is a file, really?' },
  'Where files live': { ask: 'Where do my files go when I save them?', mood: 'thinking' },
  'What is a folder?': { ask: 'What is a folder used for?' },
  'How to create a folder': { ask: 'How do I make my own folder?', mood: 'excited' },
  'Now try it yourself': { ask: 'Can I try it on a real computer?', mood: 'excited' },
  'Names that make sense': { ask: 'How should I name my files?', mood: 'thinking' },
  'Keep the ending': { ask: 'What is the .docx bit at the end of a name?', mood: 'surprised' },
  'A place for everything': { ask: 'How do I keep things tidy?' },
  'Starting a document': { ask: 'How do I start writing something?' },
  'Editing text': { ask: 'What if I make a mistake?', mood: 'thinking' },
  'Save early, save often': { ask: 'Why does everyone keep saying "save"?', mood: 'surprised' },
  'Typing instead of tapping': { ask: 'Why would anyone type commands?', mood: 'thinking' },
  'Five commands to start with': { ask: 'Which commands should I learn first?', mood: 'excited' },
  'Practice in the lab': { ask: 'Where can I practise these?', mood: 'excited' },
  'Moving around': { ask: 'How do I move between folders?' },
  'The idea': { ask: 'So what is this lesson about?' },
  Remember: { ask: 'Anything I should remember?', mood: 'excited' },
};

/** Opening line when a section starts with something other than a paragraph. */
export const leadIns: Record<string, string> = {
  steps: "Let's go step by step. Follow along below.",
  tip: "Here's a little trick I always use.",
  command: 'Try typing this. I will explain what it does.',
  visual: 'Take a look at this picture first.',
  analogy: 'Think of it like this.',
};
