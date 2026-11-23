import type { DsaLesson, DsaProblem, VisualFrame } from '@/types/dsa';

import { COMPLEXITY, lesson, seededInts, seededLetters, seededPermutation, SPACE } from './helpers';

const twoSumFrames = (nums: number[], target: number): VisualFrame[] => {
  const seen = new Map<number, number>();
  const frames: VisualFrame[] = [];
  const table = () => [...seen].map(([value, index]) => ({ label: String(value), value: `index ${index}` }));
  for (let i = 0; i < nums.length; i += 1) {
    const need = target - nums[i];
    if (seen.has(need)) {
      frames.push({ cells: nums.map(String), active: [seen.get(need) as number, i], note: `Need ${need}, and it is in the map. Answer: [${seen.get(need)}, ${i}]`, table: table() });
      return frames;
    }
    frames.push({ cells: nums.map(String), active: [i], note: `At ${nums[i]}, we need ${need}. Not seen yet, so remember ${nums[i]}.`, table: table() });
    seen.set(nums[i], i);
  }
  return frames;
};

const anagramFrames = (s: string, t: string): VisualFrame[] => {
  const counts = new Map<string, number>();
  const frames: VisualFrame[] = [];
  const table = () => [...counts].map(([label, value]) => ({ label, value: String(value) }));
  [...s].forEach((char, index) => {
    counts.set(char, (counts.get(char) ?? 0) + 1);
    frames.push({ cells: [...s], active: [index], note: `Count "${char}" from the first word`, table: table() });
  });
  [...t].forEach((char, index) => {
    counts.set(char, (counts.get(char) ?? 0) - 1);
    frames.push({ cells: [...t], active: [index], note: `Take away "${char}" for the second word`, table: table() });
  });
  return frames;
};

const seenFrames = (nums: number[]): VisualFrame[] => {
  const seen = new Set<number>();
  const frames: VisualFrame[] = [];
  for (let i = 0; i < nums.length; i += 1) {
    const repeat = seen.has(nums[i]);
    seen.add(nums[i]);
    frames.push({
      cells: nums.map(String),
      active: [i],
      note: repeat ? `${nums[i]} is already in the set, so there is a duplicate.` : `${nums[i]} is new. Add it to the set.`,
      table: [{ label: 'Set', value: `{${[...seen].join(', ')}}` }],
    });
    if (repeat) break;
  }
  return frames;
};

export const unit3Lessons: DsaLesson[] = [
  lesson('u3-l1', 'Hash maps', 'Look up anything in one step.', [
    {
      type: 'concept',
      title: 'A map remembers by key',
      body: 'A hash map stores key and value pairs. Finding a value by its key takes about one step, however many entries there are. It works like a phone contact list: you search by name, not by scrolling.',
      frames: [
        { cells: ['asha', 'ravi', 'meena'], active: [0], note: 'Store asha → 90', table: [{ label: 'asha', value: '90' }] },
        { cells: ['asha', 'ravi', 'meena'], active: [1], note: 'Store ravi → 75', table: [{ label: 'asha', value: '90' }, { label: 'ravi', value: '75' }] },
        { cells: ['asha', 'ravi', 'meena'], active: [1], note: 'Look up ravi directly: 75', table: [{ label: 'asha', value: '90' }, { label: 'ravi', value: '75' }] },
      ],
      explanation: 'Maps trade some memory for very fast lookups.',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'const marks = new Map();\nmarks.set("asha", 90);\nmarks.set("ravi", 75);\nmarks.set("asha", 95);\nconsole.log(marks.get("asha"));',
      steps: [
        { line: 2, note: 'asha → 90' },
        { line: 3, note: 'ravi → 75' },
        { line: 4, note: 'Setting the same key replaces its value' },
        { line: 5, note: 'Read asha' },
      ],
      options: ['90', '75', '95', 'undefined'],
      answer: 2,
      explanation: 'Each key holds one value, so the second set replaces 90 with 95.',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'const m = new Map();\nm.set(7, 0);\nconsole.log(m.has(9));',
      steps: [
        { line: 2, note: 'The key 7 is stored' },
        { line: 3, note: 'Is the key 9 stored?' },
      ],
      options: ['true', 'false', '0', '7'],
      answer: 1,
      explanation: 'Only the key 7 exists. has checks keys, not values.',
    },
    {
      type: 'complexity',
      prompt: 'This stores every value and its index. What are its time and extra space?',
      code: 'function indexMap(nums) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    map.set(nums[i], i);\n  }\n  return map;\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: 'n inserts at about O(1) each is O(n) time, and the map can hold n entries.',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to return the last index of target, or -1, using a map.',
      lines: ['function lastIndex(nums, target) {', '  const map = new Map();', '  for (let i = 0; i < nums.length; i++) {', '    map.set(nums[i], i);', '  }', '  return map.has(target) ? map.get(target) : -1;', '}'],
      check: { fn: 'lastIndex', tests: [{ args: [[4, 7, 4], 4], expected: 2 }, { args: [[1], 5], expected: -1 }, { args: [[], 1], expected: -1 }] },
      explanation: 'Later indexes replace earlier ones, so the map ends with the last position.',
    },
    {
      type: 'spot_bug',
      prompt: 'This should return the stored score, or 0 for an unknown name. Tap the bad line, then fix it.',
      lines: ['function scoreOf(names, scores, who) {', '  const map = new Map();', '  for (let i = 0; i < names.length; i++) {', '    map.set(scores[i], names[i]);', '  }', '  return map.has(who) ? map.get(who) : 0;', '}'],
      bugLine: 3,
      fix: 'map.set(names[i], scores[i]);',
      check: { fn: 'scoreOf', tests: [{ args: [['a', 'b'], [5, 7], 'b'], expected: 7 }, { args: [['a'], [5], 'z'], expected: 0 }] },
      explanation: 'The key is what you search by, so the name must come first.',
    },
    {
      type: 'fill_blank',
      prompt: 'Store each word with its length.',
      code: 'function lengthOf(words, word) {\n  const map = new Map();\n  for (const w of words) {\n    ___\n  }\n  return map.get(word);\n}',
      solution: 'map.set(w, w.length);',
      check: { fn: 'lengthOf', tests: [{ args: [['hi', 'code'], 'code'], expected: 4 }, { args: [['a'], 'a'], expected: 1 }] },
      explanation: 'map.set(key, value) stores the pair for a later O(1) lookup.',
    },
  ]),
  lesson('u3-l2', 'Sets', 'Answer "have I seen this?" instantly.', [
    {
      type: 'concept',
      title: 'A set holds unique values',
      body: 'A set is like a map with only keys. It ignores duplicates, and checking whether a value is inside takes about one step.',
      frames: [
        { cells: ['3', '1', '3'], active: [0], note: 'Add 3', table: [{ label: 'Set', value: '{3}' }] },
        { cells: ['3', '1', '3'], active: [1], note: 'Add 1', table: [{ label: 'Set', value: '{3, 1}' }] },
        { cells: ['3', '1', '3'], active: [2], note: '3 is already there, so nothing changes', table: [{ label: 'Set', value: '{3, 1}' }] },
      ],
      explanation: 'Use a set whenever the question is "have I seen this before?"',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'const s = new Set([1, 2, 2, 3, 3, 3]);\nconsole.log(s.size);',
      steps: [
        { line: 1, note: 'Duplicates are ignored, leaving 1, 2 and 3' },
        { line: 2, note: 'Read the size' },
      ],
      options: ['6', '3', '2', '1'],
      answer: 1,
      explanation: 'Only three distinct values remain.',
    },
    {
      type: 'complexity',
      prompt: 'Searching an array with includes inside a loop: what are the time and extra space?',
      code: 'function hasDuplicate(nums) {\n  const seen = [];\n  for (const x of nums) {\n    if (seen.includes(x)) return true;\n    seen.push(x);\n  }\n  return false;\n}',
      timeOptions: COMPLEXITY,
      time: 3,
      spaceOptions: SPACE,
      space: 1,
      explanation: 'includes scans the array, so it is O(n) inside an O(n) loop. That makes O(n²).',
    },
    {
      type: 'complexity',
      prompt: 'Now with a Set: what are the time and extra space?',
      code: 'function hasDuplicate(nums) {\n  const seen = new Set();\n  for (const x of nums) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: 'has and add are about O(1), so one pass is O(n).',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to count the distinct values.',
      lines: ['function countDistinct(nums) {', '  const seen = new Set();', '  for (const x of nums) {', '    seen.add(x);', '  }', '  return seen.size;', '}'],
      check: { fn: 'countDistinct', tests: [{ args: [[1, 1, 2]], expected: 2 }, { args: [[]], expected: 0 }, { args: [[5, 6, 7]], expected: 3 }] },
      explanation: 'Adding everything to a set removes duplicates automatically.',
    },
    {
      type: 'spot_bug',
      prompt: 'This should return the first repeated value, or -1. Tap the bad line, then fix it.',
      lines: ['function firstRepeat(nums) {', '  const seen = new Set();', '  for (const x of nums) {', '    if (!seen.has(x)) return x;', '    seen.add(x);', '  }', '  return -1;', '}'],
      bugLine: 3,
      fix: 'if (seen.has(x)) return x;',
      check: { fn: 'firstRepeat', tests: [{ args: [[1, 2, 1]], expected: 1 }, { args: [[1, 2, 3]], expected: -1 }, { args: [[4, 4]], expected: 4 }] },
      explanation: 'A repeat is a value that is already in the set, so the ! makes the check backwards.',
    },
    {
      type: 'fill_blank',
      prompt: 'Return true if the value was already seen.',
      code: 'function hasRepeat(nums) {\n  const seen = new Set();\n  for (const x of nums) {\n    if (___) return true;\n    seen.add(x);\n  }\n  return false;\n}',
      solution: 'seen.has(x)',
      check: { fn: 'hasRepeat', tests: [{ args: [[1, 2, 1]], expected: true }, { args: [[1, 2]], expected: false }, { args: [[]], expected: false }] },
      explanation: 'seen.has(x) answers the question in about one step.',
    },
  ]),
  lesson('u3-l3', 'Frequency counts', 'Count how often each thing appears.', [
    {
      type: 'concept',
      title: 'Count with a map',
      body: 'Store each value as a key and how many times it appears as the value. This one pattern solves anagrams, the most common element and first unique character.',
      frames: [
        { cells: ['b', 'a', 'b'], active: [0], note: 'b appears once', table: [{ label: 'b', value: '1' }] },
        { cells: ['b', 'a', 'b'], active: [1], note: 'a appears once', table: [{ label: 'b', value: '1' }, { label: 'a', value: '1' }] },
        { cells: ['b', 'a', 'b'], active: [2], note: 'b goes up to 2', table: [{ label: 'b', value: '2' }, { label: 'a', value: '1' }] },
      ],
      explanation: 'map.set(x, (map.get(x) ?? 0) + 1) is worth memorising.',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'const counts = new Map();\nfor (const c of "banana") {\n  counts.set(c, (counts.get(c) ?? 0) + 1);\n}\nconsole.log(counts.get("a"));',
      steps: [
        { line: 2, note: 'Walk through b, a, n, a, n, a' },
        { line: 3, note: 'Each letter adds 1 to its own count' },
        { line: 5, note: 'Read the count for a' },
      ],
      options: ['1', '2', '3', '6'],
      answer: 2,
      explanation: '"banana" contains the letter a three times.',
    },
    {
      type: 'trace',
      prompt: 'Which character is the first one that appears only once?',
      code: 'const s = "aabcb";\nconst counts = new Map();\nfor (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);\nlet found = "";\nfor (const c of s) {\n  if (counts.get(c) === 1) { found = c; break; }\n}\nconsole.log(found);',
      steps: [
        { line: 3, note: 'Counts: a = 2, b = 2, c = 1' },
        { line: 6, note: 'a and b repeat' },
        { line: 6, note: 'c appears once' },
        { line: 8, note: 'Time to print' },
      ],
      options: ['a', 'b', 'c', 'nothing'],
      answer: 2,
      explanation: 'Two passes: count first, then find the first value with a count of 1.',
    },
    {
      type: 'complexity',
      prompt: 'Counting letters of a lowercase word: what are the time and extra space?',
      code: 'function letterCounts(s) {\n  const counts = new Array(26).fill(0);\n  for (const c of s) {\n    counts[c.charCodeAt(0) - 97]++;\n  }\n  return counts;\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'The array always has 26 slots, whatever the word length, so the space is O(1).',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to find how many times target appears.',
      lines: ['function countOf(nums, target) {', '  const counts = new Map();', '  for (const x of nums) {', '    counts.set(x, (counts.get(x) ?? 0) + 1);', '  }', '  return counts.get(target) ?? 0;', '}'],
      check: { fn: 'countOf', tests: [{ args: [[1, 1, 2], 1], expected: 2 }, { args: [[1], 9], expected: 0 }, { args: [[], 1], expected: 0 }] },
      explanation: 'Use ?? 0 for values the map has never seen.',
    },
    {
      type: 'visual_sort',
      prompt: 'Drag the values from most frequent to least frequent. The list holds 2 three times, 5 twice, and 9 once.',
      items: [9, 5, 2],
      target: [2, 5, 9],
      explanation: 'A frequency map makes ranking by count easy: 2 (×3), 5 (×2), 9 (×1).',
    },
    {
      type: 'fill_blank',
      prompt: 'Add one to the count for c, treating a new letter as 0.',
      code: 'function countLetter(s, letter) {\n  const counts = new Map();\n  for (const c of s) {\n    ___\n  }\n  return counts.get(letter) ?? 0;\n}',
      solution: 'counts.set(c, (counts.get(c) ?? 0) + 1);',
      check: { fn: 'countLetter', tests: [{ args: ['banana', 'a'], expected: 3 }, { args: ['abc', 'z'], expected: 0 }, { args: ['zz', 'z'], expected: 2 }] },
      explanation: 'Read the old count, add one, and store it back.',
    },
  ]),
  lesson('u3-l4', 'The complement trick', 'Turn a pair search into one pass.', [
    {
      type: 'concept',
      title: 'Ask what you still need',
      body: 'To find two numbers that add up to a target, stand on one number and ask: what partner do I need? That is target minus this number. If a map already holds it, you are done.',
      frames: twoSumFrames([2, 7, 11, 15], 9),
      explanation: 'The complement turns "search all pairs" into "look up one value".',
    },
    {
      type: 'trace',
      prompt: 'target is 10 and the current number is 3. What is the complement?',
      code: 'const target = 10;\nconst x = 3;\nconsole.log(target - x);',
      steps: [
        { line: 3, note: 'Which number adds to 3 to make 10?' },
      ],
      options: ['3', '7', '10', '13'],
      answer: 1,
      explanation: '3 + 7 = 10.',
    },
    {
      type: 'trace',
      prompt: 'Trace the map. What does this print?',
      code: 'const nums = [3, 5, 4];\nconst target = 9;\nconst seen = new Map();\nlet answer = -1;\nfor (let i = 0; i < nums.length; i++) {\n  if (seen.has(target - nums[i])) answer = seen.get(target - nums[i]);\n  seen.set(nums[i], i);\n}\nconsole.log(answer);',
      steps: [
        { line: 6, note: 'At 3, need 6: not found' },
        { line: 7, note: 'Remember 3 at index 0' },
        { line: 6, note: 'At 5, need 4: not found' },
        { line: 7, note: 'Remember 5 at index 1' },
        { line: 6, note: 'At 4, need 5: found at index 1' },
        { line: 9, note: 'Time to print' },
      ],
      options: ['0', '1', '2', '-1'],
      answer: 1,
      explanation: '5 + 4 = 9, and 5 was stored at index 1.',
    },
    {
      type: 'complexity',
      prompt: 'Checking every pair: what are the time and extra space?',
      code: 'function twoSumSlow(nums, target) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === target) return [i, j];\n    }\n  }\n}',
      timeOptions: COMPLEXITY,
      time: 3,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'Trying all pairs is O(n²), although it uses no extra memory.',
    },
    {
      type: 'complexity',
      prompt: 'With the complement map: what are the time and extra space?',
      code: 'function twoSumFast(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: 'One pass with O(1) lookups. The map uses O(n) memory to save all that time.',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to check whether any two numbers add up to target.',
      lines: ['function hasPairSum(nums, target) {', '  const seen = new Set();', '  for (const x of nums) {', '    if (seen.has(target - x)) return true;', '    seen.add(x);', '  }', '  return false;', '}'],
      check: { fn: 'hasPairSum', tests: [{ args: [[2, 7, 11], 9], expected: true }, { args: [[1, 2], 5], expected: false }, { args: [[3], 6], expected: false }, { args: [[3, 3], 6], expected: true }] },
      explanation: 'Check first and add after, so a number cannot pair with itself.',
    },
    {
      type: 'fill_blank',
      prompt: 'Work out the partner this number needs.',
      code: 'function pairIndexes(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = ___;\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}',
      solution: 'target - nums[i]',
      check: { fn: 'pairIndexes', tests: [{ args: [[2, 7, 11], 9], expected: [0, 1] }, { args: [[3, 2, 4], 6], expected: [1, 2] }, { args: [[1], 5], expected: [] }] },
      explanation: 'need + nums[i] must equal target, so need = target - nums[i].',
    },
  ]),
];

const uniqueIndex = (s: string) => {
  const counts = new Map<string, number>();
  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);
  for (let i = 0; i < s.length; i += 1) if (counts.get(s[i]) === 1) return i;
  return -1;
};

const groupWords = (words: string[]) => {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = [...word].sort().join('');
    groups.set(key, [...(groups.get(key) ?? []), word]);
  }
  return [...groups.values()];
};

const longestRun = (nums: number[]) => {
  const values = new Set(nums);
  let best = 0;
  for (const x of values) {
    if (values.has(x - 1)) continue;
    let length = 1;
    while (values.has(x + length)) length += 1;
    best = Math.max(best, length);
  }
  return best;
};

export const unit3Problems: DsaProblem[] = [
  {
    id: 'contains-duplicate',
    title: 'Contains Duplicate',
    difficulty: 'easy',
    unit: 3,
    tags: ['hash set'],
    statement: 'Given an array of integers nums, return true if any value appears at least twice, and false if every value is distinct.',
    constraints: ['1 ≤ nums.length ≤ 100,000', '-1,000,000,000 ≤ nums[i] ≤ 1,000,000,000'],
    examples: [
      { args: [[1, 2, 3, 1]], output: true },
      { args: [[1, 2, 3]], output: false },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'containsDuplicate', python: 'contains_duplicate' },
    starter: {
      javascript: 'function containsDuplicate(nums) {\n  // Return true if any value repeats\n}\n',
      python: 'def contains_duplicate(nums):\n    # Return True if any value repeats\n    pass\n',
    },
    reference: {
      javascript: 'function containsDuplicate(nums) {\n  const seen = new Set();\n  for (const x of nums) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}\n',
      python: 'def contains_duplicate(nums):\n    seen = set()\n    for x in nums:\n        if x in seen:\n            return True\n        seen.add(x)\n    return False\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 2, 3, 1]], expected: true },
      { args: [[1, 2, 3]], expected: false },
      { args: [[7]], expected: false },
    ],
    hiddenTests: [
      { args: [[0, 0]], expected: true },
      { args: [[-1, 1]], expected: false },
      { args: [[5, 4, 3, 2, 1, 5]], expected: true },
    ],
    largeInputs: () => [[seededPermutation(100000, 141)]],
    solve: (nums: number[]) => new Set(nums).size !== nums.length,
    visualise: (nums: number[]) => seenFrames(nums),
    hints: [
      'As you read each number, what do you wish you could ask quickly?',
      'Keep a set of the numbers you have already seen.',
      'seen = empty set\nfor x: if x in seen, return true; add x\nreturn false',
    ],
    editorial: {
      approach: 'Walk the array with a set of seen values, and stop at the first repeat.',
      time: 'O(n)',
      space: 'O(n)',
      why: 'Comparing all pairs is O(n²). A set answers "seen before?" in about one step.',
    },
  },
  {
    id: 'first-unique',
    title: 'First Unique Character',
    difficulty: 'easy',
    unit: 3,
    tags: ['hash map', 'string'],
    statement: 'Given a lowercase string s, return the index of the first character that appears exactly once. If there is none, return -1.',
    constraints: ['1 ≤ s.length ≤ 100,000', 's contains only lowercase English letters'],
    examples: [
      { args: ['leetcode'], output: 0, explanation: 'l appears once and comes first.' },
      { args: ['aabb'], output: -1 },
    ],
    params: [{ name: 's', type: 'string' }],
    fn: { javascript: 'firstUniqueChar', python: 'first_unique_char' },
    starter: {
      javascript: 'function firstUniqueChar(s) {\n  // Return the index, or -1\n}\n',
      python: 'def first_unique_char(s):\n    # Return the index, or -1\n    pass\n',
    },
    reference: {
      javascript: 'function firstUniqueChar(s) {\n  const counts = new Map();\n  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);\n  for (let i = 0; i < s.length; i++) {\n    if (counts.get(s[i]) === 1) return i;\n  }\n  return -1;\n}\n',
      python: 'def first_unique_char(s):\n    counts = {}\n    for c in s:\n        counts[c] = counts.get(c, 0) + 1\n    for i, c in enumerate(s):\n        if counts[c] == 1:\n            return i\n    return -1\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: ['leetcode'], expected: 0 },
      { args: ['aabb'], expected: -1 },
      { args: ['loveleetcode'], expected: 2 },
    ],
    hiddenTests: [
      { args: ['z'], expected: 0 },
      { args: ['aab'], expected: 2 },
      { args: ['abcabcd'], expected: 6 },
    ],
    largeInputs: () => [[`${seededLetters(99999, 151, 25)}z`]],
    solve: uniqueIndex,
    hints: [
      'You cannot know a character is unique until you have seen the whole string.',
      'Make one pass to count letters, and a second pass to find the first count of 1.',
      'count all letters\nfor i: if count[s[i]] == 1, return i\nreturn -1',
    ],
    editorial: {
      approach: 'Count every letter, then scan again in order for the first letter with a count of 1.',
      time: 'O(n)',
      space: 'O(1), since there are at most 26 letters',
      why: 'Two separate passes are still O(n), and the count table cannot grow past the alphabet size.',
    },
  },
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    difficulty: 'medium',
    unit: 3,
    tags: ['hash map', 'string'],
    statement: 'Given an array of lowercase words, group the words that are anagrams of each other. Return the groups in any order, with the words inside each group in any order.',
    constraints: ['1 ≤ words.length ≤ 10,000', '1 ≤ words[i].length ≤ 10'],
    examples: [
      { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], output: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']] },
      { args: [['a']], output: [['a']] },
    ],
    params: [{ name: 'words', type: 'string[]' }],
    fn: { javascript: 'groupAnagrams', python: 'group_anagrams' },
    compare: 'groups',
    starter: {
      javascript: 'function groupAnagrams(words) {\n  // Return an array of groups\n}\n',
      python: 'def group_anagrams(words):\n    # Return a list of groups\n    pass\n',
    },
    reference: {
      javascript: 'function groupAnagrams(words) {\n  const groups = new Map();\n  for (const word of words) {\n    const key = [...word].sort().join("");\n    if (!groups.has(key)) groups.set(key, []);\n    groups.get(key).push(word);\n  }\n  return [...groups.values()];\n}\n',
      python: 'def group_anagrams(words):\n    groups = {}\n    for word in words:\n        key = "".join(sorted(word))\n        groups.setdefault(key, []).append(word)\n    return list(groups.values())\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']] },
      { args: [['a']], expected: [['a']] },
      { args: [['ab', 'ba', 'c']], expected: [['ab', 'ba'], ['c']] },
    ],
    hiddenTests: [
      { args: [['abc', 'def']], expected: [['abc'], ['def']] },
      { args: [['aa', 'aa']], expected: [['aa', 'aa']] },
      { args: [['ab', 'abb', 'bab']], expected: [['ab'], ['abb', 'bab']] },
    ],
    largeInputs: () => {
      const text = seededLetters(60000, 161, 6);
      return [[Array.from({ length: 10000 }, (_, i) => text.slice(i * 6, i * 6 + 6))]];
    },
    solve: groupWords,
    hints: [
      'What do all anagrams of a word have in common?',
      'Sorting the letters gives every anagram the same key.',
      'for word: key = sorted letters\nadd word to groups[key]\nreturn all groups',
    ],
    editorial: {
      approach: 'Use the sorted letters as a map key, so all anagrams land in the same group.',
      time: 'O(n × k log k), for n words of length k',
      space: 'O(n × k)',
      why: 'Comparing each word with every other would be O(n²). A shared key finds its group in one lookup.',
    },
  },
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'easy',
    unit: 3,
    tags: ['hash map', 'array'],
    statement: 'Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target.\n\nEach input has exactly one solution, and you may not use the same element twice. Return the two indices in any order.',
    constraints: ['2 ≤ nums.length ≤ 100,000', '-1,000,000,000 ≤ nums[i] ≤ 1,000,000,000', 'Exactly one valid answer exists'],
    examples: [
      { args: [[2, 7, 11, 15], 9], output: [0, 1], explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
      { args: [[3, 2, 4], 6], output: [1, 2] },
      { args: [[3, 3], 6], output: [0, 1] },
    ],
    params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
    fn: { javascript: 'twoSum', python: 'two_sum' },
    compare: 'sorted',
    starter: {
      javascript: 'function twoSum(nums, target) {\n  // Return the two indices\n}\n',
      python: 'def two_sum(nums, target):\n    # Return the two indices\n    pass\n',
    },
    reference: {
      javascript: 'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n',
      python: 'def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        need = target - x\n        if need in seen:\n            return [seen[need], i]\n        seen[x] = i\n    return []\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
    ],
    hiddenTests: [
      { args: [[1, 5], 6], expected: [0, 1] },
      { args: [[-3, 4, 3, 90], 0], expected: [0, 2] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
      { args: [[5, 75, 25], 100], expected: [1, 2] },
      { args: [[1000000000, -1000000000, 7], 0], expected: [0, 1] },
    ],
    largeInputs: () => {
      // The only valid pair is at the very end, which is the worst case for checking all pairs.
      const nums = Array.from({ length: 99998 }, (_, i) => (i + 1) * 2);
      return [[[...nums, 1000001, 1000003], 2000004]];
    },
    solve: (nums: number[], target: number) => {
      const seen = new Map<number, number>();
      for (let i = 0; i < nums.length; i += 1) {
        const need = target - nums[i];
        if (seen.has(need)) return [seen.get(need), i];
        seen.set(nums[i], i);
      }
      return [];
    },
    visualise: (nums: number[], target: number) => twoSumFrames(nums, target),
    hints: [
      'What if you remembered numbers you have already seen?',
      'Use a hash map from value to index. For each number, look up target minus that number.',
      'seen = {}\nfor i, x in nums:\n  need = target - x\n  if need in seen: return [seen[need], i]\n  seen[x] = i',
    ],
    editorial: {
      approach: 'Walk the array once. For each number, check whether its complement (target - number) is already in a map of value to index. If not, store the number.',
      time: 'O(n)',
      space: 'O(n)',
      why: 'Checking every pair is O(n²), about 5 billion checks for 100,000 numbers. The map replaces the inner loop with one lookup. Checking before storing stops a number from pairing with itself.',
    },
  },
  {
    id: 'valid-anagram',
    title: 'Valid Anagram',
    difficulty: 'easy',
    unit: 3,
    tags: ['hash map', 'string'],
    statement: 'Given two lowercase strings s and t, return true if t uses exactly the same letters as s, with the same counts.',
    constraints: ['1 ≤ s.length, t.length ≤ 100,000', 's and t contain only lowercase English letters'],
    examples: [
      { args: ['listen', 'silent'], output: true },
      { args: ['rat', 'car'], output: false },
    ],
    params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
    fn: { javascript: 'isAnagram', python: 'is_anagram' },
    starter: {
      javascript: 'function isAnagram(s, t) {\n  // Return true if t is an anagram of s\n}\n',
      python: 'def is_anagram(s, t):\n    # Return True if t is an anagram of s\n    pass\n',
    },
    reference: {
      javascript: 'function isAnagram(s, t) {\n  if (s.length !== t.length) return false;\n  const counts = new Map();\n  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);\n  for (const c of t) {\n    if (!counts.get(c)) return false;\n    counts.set(c, counts.get(c) - 1);\n  }\n  return true;\n}\n',
      python: 'def is_anagram(s, t):\n    if len(s) != len(t):\n        return False\n    counts = {}\n    for c in s:\n        counts[c] = counts.get(c, 0) + 1\n    for c in t:\n        if not counts.get(c):\n            return False\n        counts[c] -= 1\n    return True\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: ['listen', 'silent'], expected: true },
      { args: ['rat', 'car'], expected: false },
      { args: ['a', 'ab'], expected: false },
    ],
    hiddenTests: [
      { args: ['aab', 'abb'], expected: false },
      { args: ['z', 'z'], expected: true },
      { args: ['abcd', 'dcba'], expected: true },
    ],
    largeInputs: () => {
      const s = seededLetters(100000, 171);
      return [[s, [...s].reverse().join('')]];
    },
    solve: (s: string, t: string) => s.length === t.length && [...s].sort().join('') === [...t].sort().join(''),
    visualise: (s: string, t: string) => anagramFrames(s, t),
    hints: [
      'If the lengths differ, can they be anagrams?',
      'Count the letters of s, then subtract the letters of t.',
      'if lengths differ: return false\ncount letters of s\nfor c in t: if count[c] is 0, return false; count[c] -= 1',
    ],
    editorial: {
      approach: 'Count letters in s, then use up those counts while reading t.',
      time: 'O(n)',
      space: 'O(1), since there are at most 26 letters',
      why: 'Sorting both strings also works, but costs O(n log n). Equal lengths plus no count going below zero proves the match.',
    },
  },
  {
    id: 'longest-consecutive',
    title: 'Legendary: Longest Chain',
    difficulty: 'hard',
    unit: 3,
    tags: ['hash set'],
    statement: 'Given an unsorted array of integers nums, return the length of the longest run of consecutive values, such as 4, 5, 6.\n\nThe values can appear anywhere in the array. Your solution must run in O(n).',
    constraints: ['0 ≤ nums.length ≤ 100,000', '-1,000,000,000 ≤ nums[i] ≤ 1,000,000,000'],
    examples: [
      { args: [[100, 4, 200, 1, 3, 2]], output: 4, explanation: 'The chain is 1, 2, 3, 4.' },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], output: 9 },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'longestConsecutive', python: 'longest_consecutive' },
    starter: {
      javascript: 'function longestConsecutive(nums) {\n  // Return the length of the longest chain\n}\n',
      python: 'def longest_consecutive(nums):\n    # Return the length of the longest chain\n    pass\n',
    },
    reference: {
      javascript: 'function longestConsecutive(nums) {\n  const values = new Set(nums);\n  let best = 0;\n  for (const x of values) {\n    if (values.has(x - 1)) continue;\n    let length = 1;\n    while (values.has(x + length)) length++;\n    best = Math.max(best, length);\n  }\n  return best;\n}\n',
      python: 'def longest_consecutive(nums):\n    values = set(nums)\n    best = 0\n    for x in values:\n        if x - 1 in values:\n            continue\n        length = 1\n        while x + length in values:\n            length += 1\n        best = max(best, length)\n    return best\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
      { args: [[]], expected: 0 },
    ],
    hiddenTests: [
      { args: [[5]], expected: 1 },
      { args: [[1, 1, 1]], expected: 1 },
      { args: [[-2, -1, 0, 1]], expected: 4 },
      { args: [[10, 30, 20]], expected: 1 },
    ],
    largeInputs: () => [[seededPermutation(100000, 181)], [seededInts(100000, -1000000000, 1000000000, 182)]],
    solve: longestRun,
    hints: [
      'A set gives instant lookups. How do you know a number is the start of a chain?',
      'x starts a chain only if x - 1 is not in the set. Count upwards from those numbers only.',
      'values = set(nums)\nfor x: if x - 1 not in values:\n  count up while x + length is in values',
    ],
    editorial: {
      approach: 'Put everything in a set. Only start counting from numbers that have no predecessor.',
      time: 'O(n)',
      space: 'O(n)',
      why: 'Each value is counted as part of exactly one chain, so the inner while loop runs at most n times in total, even though it is nested.',
    },
  },
];
