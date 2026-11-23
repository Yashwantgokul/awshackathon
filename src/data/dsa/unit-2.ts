import type { DsaLesson, DsaProblem, VisualFrame } from '@/types/dsa';

import { COMPLEXITY, lesson, scanFrames, seededInts, seededLetters, SPACE } from './helpers';

const runningFrames = (nums: number[]): VisualFrame[] => {
  let total = 0;
  const out: string[] = [];
  return nums.map((value, index) => {
    total += value;
    out.push(String(total));
    return {
      cells: nums.map(String),
      active: [index],
      done: nums.map((_, i) => i).slice(0, index),
      note: `Add ${value}. The running total is ${total}.`,
      table: [{ label: 'Output', value: `[${out.join(', ')}]` }],
    };
  });
};

export const unit2Lessons: DsaLesson[] = [
  lesson('u2-l1', 'Walking an array', 'Visit items by index and track a result.', [
    {
      type: 'concept',
      title: 'Traversal',
      body: 'Most array problems begin the same way: walk from the first index to the last, and update a small piece of state, like a count, a total or the best value so far.',
      frames: scanFrames([2, 7, 1, 8], (value, index) => `Index ${index} holds ${value}`),
      explanation: 'Ask: what do I need to remember as I walk?',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'const nums = [2, 7, 1];\nlet total = 0;\nfor (let i = 0; i < nums.length; i++) {\n  total += nums[i];\n}\nconsole.log(total);',
      steps: [
        { line: 4, note: 'total becomes 2' },
        { line: 4, note: 'total becomes 9' },
        { line: 4, note: 'total becomes 10' },
        { line: 6, note: 'Time to print' },
      ],
      options: ['9', '10', '7', '3'],
      answer: 1,
      explanation: '2 + 7 + 1 = 10.',
    },
    {
      type: 'trace',
      prompt: 'This tracks the longest run of ones. What does it print?',
      code: 'const bits = [1, 1, 0, 1];\nlet run = 0, best = 0;\nfor (const b of bits) {\n  run = b === 1 ? run + 1 : 0;\n  best = Math.max(best, run);\n}\nconsole.log(best);',
      steps: [
        { line: 4, note: 'run: 1, then 2' },
        { line: 5, note: 'best becomes 2' },
        { line: 4, note: 'The 0 resets run to 0' },
        { line: 4, note: 'The last 1 makes run 1' },
        { line: 7, note: 'best is still 2' },
      ],
      options: ['1', '2', '3', '4'],
      answer: 1,
      explanation: 'The longest unbroken run is the first two ones.',
    },
    {
      type: 'complexity',
      prompt: 'What are the time and extra space of this walk?',
      code: 'function longestRun(bits) {\n  let run = 0, best = 0;\n  for (const b of bits) {\n    run = b === 1 ? run + 1 : 0;\n    best = Math.max(best, run);\n  }\n  return best;\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'One pass, with two number variables.',
    },
    {
      type: 'spot_bug',
      prompt: 'This loop reads one step past the end. Tap the bad line, then fix it.',
      lines: ['function lastValue(nums) {', '  let last = null;', '  for (let i = 0; i <= nums.length; i++) {', '    last = nums[i];', '  }', '  return last;', '}'],
      bugLine: 2,
      fix: 'for (let i = 0; i < nums.length; i++) {',
      check: { fn: 'lastValue', tests: [{ args: [[1, 2, 3]], expected: 3 }, { args: [[9]], expected: 9 }, { args: [[]], expected: null }] },
      explanation: 'Valid indexes stop at length - 1, so the condition must be i < nums.length.',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to count how many values are above a limit.',
      lines: ['function countAbove(nums, limit) {', '  let count = 0;', '  for (const x of nums) {', '    if (x > limit) count++;', '  }', '  return count;', '}'],
      check: { fn: 'countAbove', tests: [{ args: [[1, 5, 9], 4], expected: 2 }, { args: [[], 1], expected: 0 }, { args: [[2], 2], expected: 0 }] },
      explanation: 'Set up the counter, walk the array, then return after the loop.',
    },
    {
      type: 'fill_blank',
      prompt: 'Reset the run whenever the bit is not 1.',
      code: 'function longestOnes(bits) {\n  let run = 0, best = 0;\n  for (const b of bits) {\n    if (b === 1) run++;\n    else ___\n    best = Math.max(best, run);\n  }\n  return best;\n}',
      solution: 'run = 0;',
      check: { fn: 'longestOnes', tests: [{ args: [[1, 1, 0, 1]], expected: 2 }, { args: [[0]], expected: 0 }, { args: [[1, 0, 1, 1, 1]], expected: 3 }] },
      explanation: 'A zero breaks the run, so its length goes back to 0.',
    },
  ]),
  lesson('u2-l2', 'Prefix sums', 'Answer range questions instantly.', [
    {
      type: 'concept',
      title: 'Save totals as you go',
      body: 'A prefix sum stores the total of everything up to each position. After one O(n) pass, the sum of any range is just one subtraction.',
      frames: runningFrames([3, 1, 4, 2]),
      explanation: 'Spend a little memory once to make every later query O(1).',
    },
    {
      type: 'trace',
      prompt: 'prefix[i] is the sum of the first i numbers. What does this print?',
      code: 'const nums = [3, 1, 4];\nconst prefix = [0];\nfor (const x of nums) {\n  prefix.push(prefix[prefix.length - 1] + x);\n}\nconsole.log(prefix[3]);',
      steps: [
        { line: 2, note: 'prefix = [0]' },
        { line: 4, note: 'prefix = [0, 3]' },
        { line: 4, note: 'prefix = [0, 3, 4]' },
        { line: 4, note: 'prefix = [0, 3, 4, 8]' },
        { line: 6, note: 'Read index 3' },
      ],
      options: ['4', '7', '8', '3'],
      answer: 2,
      explanation: 'prefix[3] holds 3 + 1 + 4 = 8.',
    },
    {
      type: 'trace',
      prompt: 'Using prefix = [0, 3, 4, 8, 10], what is the sum of indexes 1 to 3 in nums?',
      code: 'const prefix = [0, 3, 4, 8, 10];\nconst l = 1, r = 3;\nconsole.log(prefix[r + 1] - prefix[l]);',
      steps: [
        { line: 3, note: 'prefix[4] = 10 is the sum of everything up to index 3' },
        { line: 3, note: 'prefix[1] = 3 is everything before index 1' },
        { line: 3, note: '10 - 3' },
      ],
      options: ['5', '7', '8', '10'],
      answer: 1,
      explanation: 'Subtract what comes before the range: 10 - 3 = 7.',
    },
    {
      type: 'complexity',
      prompt: 'Building a prefix array: what are the time and extra space?',
      code: 'function build(nums) {\n  const prefix = [0];\n  for (const x of nums) {\n    prefix.push(prefix[prefix.length - 1] + x);\n  }\n  return prefix;\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: 'One pass, and the new array has n + 1 entries.',
    },
    {
      type: 'complexity',
      prompt: 'Once prefix is built, how long does one range query take?',
      code: 'function rangeSum(prefix, l, r) {\n  return prefix[r + 1] - prefix[l];\n}',
      timeOptions: COMPLEXITY,
      time: 0,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'It is two lookups and a subtraction, whatever the range size.',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to build the prefix array.',
      lines: ['function buildPrefix(nums) {', '  const prefix = [0];', '  for (const x of nums) {', '    prefix.push(prefix[prefix.length - 1] + x);', '  }', '  return prefix;', '}'],
      check: { fn: 'buildPrefix', tests: [{ args: [[3, 1, 4]], expected: [0, 3, 4, 8] }, { args: [[]], expected: [0] }, { args: [[5]], expected: [0, 5] }] },
      explanation: 'Each new entry is the previous total plus the current number.',
    },
    {
      type: 'fill_blank',
      prompt: 'Return the sum from index l to r, using the prefix array.',
      code: 'function rangeTotal(nums, l, r) {\n  const prefix = [0];\n  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);\n  return ___;\n}',
      solution: 'prefix[r + 1] - prefix[l]',
      check: { fn: 'rangeTotal', tests: [{ args: [[3, 1, 4, 2], 1, 3], expected: 7 }, { args: [[3, 1], 0, 0], expected: 3 }, { args: [[3, 1, 4], 0, 2], expected: 8 }] },
      explanation: 'prefix[r + 1] includes index r, and prefix[l] removes everything before l.',
    },
  ]),
  lesson('u2-l3', 'In-place updates', 'Change an array without making a copy.', [
    {
      type: 'concept',
      title: 'Work inside the array',
      body: 'Copying costs O(n) extra memory. Often you can overwrite the same array instead, using a write index that marks where the next kept value goes.',
      frames: [
        { cells: ['0', '1', '0', '3'], active: [1], note: 'Read 1. Write it at index 0' },
        { cells: ['1', '1', '0', '3'], active: [3], done: [0], note: 'Read 3. Write it at index 1' },
        { cells: ['1', '3', '0', '3'], done: [0, 1], note: 'Everything kept is now at the front' },
        { cells: ['1', '3', '0', '0'], done: [0, 1, 2, 3], note: 'Fill the rest with zeros' },
      ],
      explanation: 'Read everything, and write only what you keep.',
    },
    {
      type: 'trace',
      prompt: 'A swap needs a temporary variable. What does this print?',
      code: 'const a = [1, 2];\nconst temp = a[0];\na[0] = a[1];\na[1] = temp;\nconsole.log(a[0]);',
      steps: [
        { line: 2, note: 'temp saves 1' },
        { line: 3, note: 'a becomes [2, 2]' },
        { line: 4, note: 'a becomes [2, 1]' },
        { line: 5, note: 'Read a[0]' },
      ],
      options: ['1', '2', '0', '3'],
      answer: 1,
      explanation: 'After the swap, a is [2, 1].',
    },
    {
      type: 'visual_sort',
      prompt: 'Move zeros to the end and keep the other numbers in order. Drag the numbers into the final order.',
      items: [0, 4, 0, 5, 2],
      target: [4, 5, 2, 0, 0],
      explanation: 'The non-zero values keep their relative order: 4, 5, 2.',
    },
    {
      type: 'complexity',
      prompt: 'This keeps only even numbers, in place. What are the time and extra space?',
      code: 'function keepEvens(nums) {\n  let write = 0;\n  for (const x of nums) {\n    if (x % 2 === 0) nums[write++] = x;\n  }\n  nums.length = write;\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'One pass, using only a write index.',
    },
    {
      type: 'spot_bug',
      prompt: 'This swap loses a value. Tap the bad line, then fix it.',
      lines: ['function swapEnds(nums) {', '  const last = nums.length - 1;', '  const temp = nums[0];', '  nums[0] = nums[last];', '  nums[last] = nums[0];', '  return nums;', '}'],
      bugLine: 4,
      fix: 'nums[last] = temp;',
      check: { fn: 'swapEnds', tests: [{ args: [[1, 2, 3]], expected: [3, 2, 1] }, { args: [[4, 5]], expected: [5, 4] }, { args: [[7]], expected: [7] }] },
      explanation: 'nums[0] was already overwritten, so use the saved temp value.',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to keep only positive numbers at the front, and return how many.',
      lines: ['function keepPositive(nums) {', '  let write = 0;', '  for (const x of nums) {', '    if (x > 0) {', '      nums[write] = x;', '      write += 1;', '    }', '  }', '  return write;', '}'],
      check: { fn: 'keepPositive', tests: [{ args: [[1, -2, 3]], expected: 2 }, { args: [[-1]], expected: 0 }, { args: [[4, 5]], expected: 2 }] },
      explanation: 'Write the value first, then move the write index forward.',
    },
    {
      type: 'fill_blank',
      prompt: 'Write each kept value at the write index, then move it forward.',
      code: 'function removeValue(nums, val) {\n  let write = 0;\n  for (const x of nums) {\n    if (x !== val) {\n      ___\n    }\n  }\n  return write;\n}',
      solution: 'nums[write++] = x;',
      check: { fn: 'removeValue', tests: [{ args: [[3, 2, 2, 3], 3], expected: 2 }, { args: [[1], 1], expected: 0 }, { args: [[1, 2], 5], expected: 2 }] },
      explanation: 'nums[write++] = x stores the value and advances the index in one step.',
    },
  ]),
  lesson('u2-l4', 'Strings', 'Treat text as an array of characters.', [
    {
      type: 'concept',
      title: 'A string is a row of characters',
      body: 'You can read a string by index, just like an array. In JavaScript and Python, strings cannot be changed in place, so building a new one has a cost. Character arrays can be edited directly.',
      frames: scanFrames(['c', 'o', 'd', 'e'], (value, index) => `s[${index}] is "${value}"`),
      explanation: 'Index, length and loops work on strings too.',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'const s = "code";\nlet out = "";\nfor (let i = s.length - 1; i >= 0; i--) {\n  out += s[i];\n}\nconsole.log(out);',
      steps: [
        { line: 3, note: 'Start at the last index, 3' },
        { line: 4, note: 'out grows: e, ed, edo' },
        { line: 4, note: 'Finally: edoc' },
        { line: 6, note: 'Time to print' },
      ],
      options: ['code', 'edoc', 'cdoe', 'ocde'],
      answer: 1,
      explanation: 'Reading from the last index to the first reverses the text.',
    },
    {
      type: 'concept',
      title: 'Two pointers from both ends',
      body: 'To reverse in place, put one pointer at the start and one at the end. Swap them, move both inward, and stop when they meet.',
      frames: [
        { cells: ['h', 'e', 'l', 'l', 'o'], active: [0, 4], note: 'Swap h and o' },
        { cells: ['o', 'e', 'l', 'l', 'h'], active: [1, 3], done: [0, 4], note: 'Swap e and l' },
        { cells: ['o', 'l', 'l', 'e', 'h'], active: [2], done: [0, 1, 3, 4], note: 'The pointers meet, so stop' },
      ],
      explanation: 'n / 2 swaps reverse the whole array with O(1) extra space.',
    },
    {
      type: 'visual_sort',
      prompt: 'Reverse this list by swapping from both ends. Drag the numbers into their final order.',
      items: [1, 2, 3, 4],
      target: [4, 3, 2, 1],
      explanation: 'Swap the outer pair, then the inner pair.',
    },
    {
      type: 'complexity',
      prompt: 'Two pointers reverse an array in place. What are the time and extra space?',
      code: 'function reverse(chars) {\n  let l = 0, r = chars.length - 1;\n  while (l < r) {\n    [chars[l], chars[r]] = [chars[r], chars[l]];\n    l++; r--;\n  }\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'About n / 2 swaps is O(n), and only two indexes are stored.',
    },
    {
      type: 'spot_bug',
      prompt: 'This palindrome check never moves inward properly. Tap the bad line, then fix it.',
      lines: ['function isPalindrome(s) {', '  let l = 0, r = s.length - 1;', '  while (l < r) {', '    if (s[l] !== s[r]) return false;', '    l++;', '    r++;', '  }', '  return true;', '}'],
      bugLine: 5,
      fix: 'r--;',
      check: { fn: 'isPalindrome', tests: [{ args: ['level'], expected: true }, { args: ['ab'], expected: false }, { args: ['abca'], expected: false }, { args: [''], expected: true }] },
      explanation: 'The right pointer must move left, towards the middle.',
    },
    {
      type: 'fill_blank',
      prompt: 'Continue the loop only while the pointers have not met.',
      code: 'function reverseChars(chars) {\n  let l = 0, r = chars.length - 1;\n  while (___) {\n    const t = chars[l];\n    chars[l] = chars[r];\n    chars[r] = t;\n    l++;\n    r--;\n  }\n  return chars;\n}',
      solution: 'l < r',
      check: { fn: 'reverseChars', tests: [{ args: [['a', 'b', 'c']], expected: ['c', 'b', 'a'] }, { args: [['x']], expected: ['x'] }, { args: [['a', 'b']], expected: ['b', 'a'] }] },
      explanation: 'When l reaches r, every pair has been swapped.',
    },
  ]),
];

const prefixAnswers = (nums: number[], queries: number[][]) => {
  const prefix = [0];
  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);
  return queries.map(([l, r]) => prefix[r + 1] - prefix[l]);
};

export const unit2Problems: DsaProblem[] = [
  {
    id: 'max-consecutive-ones',
    title: 'Longest Run of Ones',
    difficulty: 'easy',
    unit: 2,
    tags: ['array', 'traversal'],
    statement: 'Given an array nums containing only 0 and 1, return the length of the longest unbroken run of 1s.',
    constraints: ['1 ≤ nums.length ≤ 100,000', 'nums[i] is 0 or 1'],
    examples: [
      { args: [[1, 1, 0, 1, 1, 1]], output: 3 },
      { args: [[0, 0]], output: 0 },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'maxConsecutiveOnes', python: 'max_consecutive_ones' },
    starter: {
      javascript: 'function maxConsecutiveOnes(nums) {\n  // Return the longest run of 1s\n}\n',
      python: 'def max_consecutive_ones(nums):\n    # Return the longest run of 1s\n    pass\n',
    },
    reference: {
      javascript: 'function maxConsecutiveOnes(nums) {\n  let run = 0;\n  let best = 0;\n  for (const x of nums) {\n    run = x === 1 ? run + 1 : 0;\n    best = Math.max(best, run);\n  }\n  return best;\n}\n',
      python: 'def max_consecutive_ones(nums):\n    run = best = 0\n    for x in nums:\n        run = run + 1 if x == 1 else 0\n        best = max(best, run)\n    return best\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 1, 0, 1, 1, 1]], expected: 3 },
      { args: [[0, 0]], expected: 0 },
      { args: [[1]], expected: 1 },
    ],
    hiddenTests: [
      { args: [[1, 0, 1]], expected: 1 },
      { args: [[1, 1, 1, 0]], expected: 3 },
      { args: [[0, 1, 1]], expected: 2 },
    ],
    largeInputs: () => [[seededInts(100000, 0, 1, 81)], [new Array<number>(100000).fill(1)]],
    solve: (nums: number[]) => {
      let run = 0;
      let best = 0;
      for (const x of nums) {
        run = x === 1 ? run + 1 : 0;
        best = Math.max(best, run);
      }
      return best;
    },
    hints: [
      'What should happen to your count when you hit a 0?',
      'Keep the current run and the best run. A 0 resets the current run.',
      'run = run + 1 if x is 1, else 0\nbest = max(best, run)',
    ],
    editorial: {
      approach: 'Walk the array keeping the current run length, and remember the longest one seen.',
      time: 'O(n)',
      space: 'O(1)',
      why: 'Update best on every step, so a run that reaches the end of the array is still counted.',
    },
  },
  {
    id: 'range-sum',
    title: 'Range Sum Queries',
    difficulty: 'medium',
    unit: 2,
    tags: ['array', 'prefix sum'],
    statement: 'Given an array nums and a list of queries [l, r], return an array with the sum of nums[l] through nums[r], inclusive, for each query.\n\nAdding up each range separately is too slow for the largest tests.',
    constraints: ['1 ≤ nums.length, queries.length ≤ 50,000', '-10,000 ≤ nums[i] ≤ 10,000', '0 ≤ l ≤ r < nums.length'],
    examples: [
      { args: [[3, 1, 4, 2], [[1, 3], [0, 0]]], output: [7, 3], explanation: '1 + 4 + 2 = 7, and the second range is just 3.' },
      { args: [[5, -2], [[0, 1]]], output: [3] },
    ],
    params: [{ name: 'nums', type: 'int[]' }, { name: 'queries', type: 'int[][]' }],
    fn: { javascript: 'rangeSums', python: 'range_sums' },
    starter: {
      javascript: 'function rangeSums(nums, queries) {\n  // Return one sum per query\n}\n',
      python: 'def range_sums(nums, queries):\n    # Return one sum per query\n    pass\n',
    },
    reference: {
      javascript: 'function rangeSums(nums, queries) {\n  const prefix = [0];\n  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);\n  return queries.map(([l, r]) => prefix[r + 1] - prefix[l]);\n}\n',
      python: 'def range_sums(nums, queries):\n    prefix = [0]\n    for x in nums:\n        prefix.append(prefix[-1] + x)\n    return [prefix[r + 1] - prefix[l] for l, r in queries]\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[3, 1, 4, 2], [[1, 3], [0, 0]]], expected: [7, 3] },
      { args: [[5, -2], [[0, 1]]], expected: [3] },
    ],
    hiddenTests: [
      { args: [[7], [[0, 0]]], expected: [7] },
      { args: [[1, 2, 3], [[0, 2], [1, 1], [2, 2]]], expected: [6, 2, 3] },
      { args: [[-1, -2, -3], [[0, 1], [1, 2]]], expected: [-3, -5] },
    ],
    largeInputs: () => {
      const nums = seededInts(50000, -10000, 10000, 91);
      const queries = seededInts(50000, 0, 999, 92).map((offset) => [offset, 49999 - offset]);
      return [[nums, queries]];
    },
    solve: prefixAnswers,
    hints: [
      'Many queries repeat the same additions. Can you save work up front?',
      'Build a prefix array where prefix[i] is the sum of the first i numbers.',
      'prefix = [0]; for x: push(last + x)\nanswer = prefix[r + 1] - prefix[l]',
    ],
    editorial: {
      approach: 'Build prefix sums once, then answer each query with one subtraction.',
      time: 'O(n + q)',
      space: 'O(n)',
      why: 'Summing each range separately is O(n × q), up to 2.5 billion steps here. Prefix sums trade a little memory for instant queries.',
    },
  },
  {
    id: 'move-zeroes',
    title: 'Move Zeros',
    difficulty: 'medium',
    unit: 2,
    tags: ['array', 'in-place'],
    statement: 'Given an array nums, move every 0 to the end while keeping the other values in the same order.\n\nChange nums in place. You do not need to return anything.',
    constraints: ['1 ≤ nums.length ≤ 100,000', '-1,000,000 ≤ nums[i] ≤ 1,000,000'],
    examples: [
      { args: [[0, 1, 0, 3, 12]], output: [1, 3, 12, 0, 0] },
      { args: [[0]], output: [0] },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'moveZeroes', python: 'move_zeroes' },
    outArg: 0,
    starter: {
      javascript: 'function moveZeroes(nums) {\n  // Change nums in place\n}\n',
      python: 'def move_zeroes(nums):\n    # Change nums in place\n    pass\n',
    },
    reference: {
      javascript: 'function moveZeroes(nums) {\n  let write = 0;\n  for (const x of nums) {\n    if (x !== 0) nums[write++] = x;\n  }\n  while (write < nums.length) nums[write++] = 0;\n}\n',
      python: 'def move_zeroes(nums):\n    write = 0\n    for x in nums:\n        if x != 0:\n            nums[write] = x\n            write += 1\n    for i in range(write, len(nums)):\n        nums[i] = 0\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { args: [[0]], expected: [0] },
      { args: [[1, 2]], expected: [1, 2] },
    ],
    hiddenTests: [
      { args: [[0, 0, 1]], expected: [1, 0, 0] },
      { args: [[1, 0, 2, 0, 3]], expected: [1, 2, 3, 0, 0] },
      { args: [[-1, 0, -2]], expected: [-1, -2, 0] },
    ],
    largeInputs: () => [[seededInts(100000, -1, 1, 101)]],
    solve: (nums: number[]) => [...nums.filter((x) => x !== 0), ...nums.filter((x) => x === 0)],
    hints: [
      'You can overwrite the front of the array as you read it.',
      'Keep a write index for the next non-zero value. Fill the remaining positions with 0.',
      'write = 0\nfor x: if x != 0: nums[write] = x; write += 1\nfill from write to the end with 0',
    ],
    editorial: {
      approach: 'Copy non-zero values forward with a write index, then fill the rest with zeros.',
      time: 'O(n)',
      space: 'O(1)',
      why: 'Removing and appending zeros one by one shifts the array each time, which is O(n²).',
    },
  },
  {
    id: 'running-sum',
    title: 'Running Sum',
    difficulty: 'easy',
    unit: 2,
    tags: ['array', 'prefix sum'],
    statement: 'Given an array nums, return a new array where each position holds the sum of nums from the start up to that position.',
    constraints: ['1 ≤ nums.length ≤ 100,000', '-10,000 ≤ nums[i] ≤ 10,000'],
    examples: [
      { args: [[1, 2, 3, 4]], output: [1, 3, 6, 10] },
      { args: [[3, -1]], output: [3, 2] },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'runningSum', python: 'running_sum' },
    starter: {
      javascript: 'function runningSum(nums) {\n  // Return the running totals\n}\n',
      python: 'def running_sum(nums):\n    # Return the running totals\n    pass\n',
    },
    reference: {
      javascript: 'function runningSum(nums) {\n  const out = [];\n  let total = 0;\n  for (const x of nums) {\n    total += x;\n    out.push(total);\n  }\n  return out;\n}\n',
      python: 'def running_sum(nums):\n    out = []\n    total = 0\n    for x in nums:\n        total += x\n        out.append(total)\n    return out\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 2, 3, 4]], expected: [1, 3, 6, 10] },
      { args: [[3, -1]], expected: [3, 2] },
      { args: [[5]], expected: [5] },
    ],
    hiddenTests: [
      { args: [[0, 0]], expected: [0, 0] },
      { args: [[-1, -1, -1]], expected: [-1, -2, -3] },
      { args: [[10, -10, 10]], expected: [10, 0, 10] },
    ],
    largeInputs: () => [[seededInts(100000, -10000, 10000, 111)]],
    solve: (nums: number[]) => {
      let total = 0;
      return nums.map((x) => (total += x));
    },
    visualise: (nums: number[]) => runningFrames(nums),
    hints: [
      'Do you need to add everything again at each position?',
      'Keep one running total and add the current number to it.',
      'total = 0\nfor x: total += x; push total',
    ],
    editorial: {
      approach: 'Carry a running total and record it after each number.',
      time: 'O(n)',
      space: 'O(n) for the output',
      why: 'Re-adding from the start at each index would be O(n²). Each answer is just the previous answer plus one number.',
    },
  },
  {
    id: 'reverse-string',
    title: 'Reverse a String',
    difficulty: 'easy',
    unit: 2,
    tags: ['string', 'two pointers'],
    statement: 'Given an array of characters chars, reverse it in place. You do not need to return anything.',
    constraints: ['1 ≤ chars.length ≤ 100,000', 'chars[i] is a printable ASCII character'],
    examples: [
      { args: [['h', 'e', 'l', 'l', 'o']], output: ['o', 'l', 'l', 'e', 'h'] },
      { args: [['a', 'b']], output: ['b', 'a'] },
    ],
    params: [{ name: 'chars', type: 'string[]' }],
    fn: { javascript: 'reverseString', python: 'reverse_string' },
    outArg: 0,
    starter: {
      javascript: 'function reverseString(chars) {\n  // Reverse chars in place\n}\n',
      python: 'def reverse_string(chars):\n    # Reverse chars in place\n    pass\n',
    },
    reference: {
      javascript: 'function reverseString(chars) {\n  let l = 0;\n  let r = chars.length - 1;\n  while (l < r) {\n    [chars[l], chars[r]] = [chars[r], chars[l]];\n    l++;\n    r--;\n  }\n}\n',
      python: 'def reverse_string(chars):\n    l, r = 0, len(chars) - 1\n    while l < r:\n        chars[l], chars[r] = chars[r], chars[l]\n        l += 1\n        r -= 1\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [['h', 'e', 'l', 'l', 'o']], expected: ['o', 'l', 'l', 'e', 'h'] },
      { args: [['a', 'b']], expected: ['b', 'a'] },
      { args: [['z']], expected: ['z'] },
    ],
    hiddenTests: [
      { args: [['a', 'b', 'c']], expected: ['c', 'b', 'a'] },
      { args: [['1', ' ', '2', '!']], expected: ['!', '2', ' ', '1'] },
      { args: [['x', 'x']], expected: ['x', 'x'] },
    ],
    largeInputs: () => [[seededLetters(100000, 121).split('')]],
    solve: (chars: string[]) => [...chars].reverse(),
    hints: [
      'Which two characters should trade places first?',
      'Use two pointers at the ends. Swap, then move both inward.',
      'l = 0, r = last\nwhile l < r: swap; l += 1; r -= 1',
    ],
    editorial: {
      approach: 'Swap the outermost pair and move both pointers inward until they meet.',
      time: 'O(n)',
      space: 'O(1)',
      why: 'Each swap fixes two positions, so n / 2 swaps are enough and no second array is needed.',
    },
  },
  {
    id: 'trapping-rain',
    title: 'Legendary: Trapped Rainwater',
    difficulty: 'hard',
    unit: 2,
    tags: ['array', 'two pointers'],
    statement: 'Each number in height is the height of a wall of width 1. After rain, water collects between the walls. Return how many units of water are trapped.',
    constraints: ['1 ≤ height.length ≤ 100,000', '0 ≤ height[i] ≤ 10,000'],
    examples: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], output: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], output: 9 },
    ],
    params: [{ name: 'height', type: 'int[]' }],
    fn: { javascript: 'trap', python: 'trap' },
    starter: {
      javascript: 'function trap(height) {\n  // Return the units of trapped water\n}\n',
      python: 'def trap(height):\n    # Return the units of trapped water\n    pass\n',
    },
    reference: {
      javascript: 'function trap(height) {\n  let l = 0, r = height.length - 1;\n  let leftMax = 0, rightMax = 0, water = 0;\n  while (l < r) {\n    if (height[l] < height[r]) {\n      leftMax = Math.max(leftMax, height[l]);\n      water += leftMax - height[l];\n      l++;\n    } else {\n      rightMax = Math.max(rightMax, height[r]);\n      water += rightMax - height[r];\n      r--;\n    }\n  }\n  return water;\n}\n',
      python: 'def trap(height):\n    l, r = 0, len(height) - 1\n    left_max = right_max = water = 0\n    while l < r:\n        if height[l] < height[r]:\n            left_max = max(left_max, height[l])\n            water += left_max - height[l]\n            l += 1\n        else:\n            right_max = max(right_max, height[r])\n            water += right_max - height[r]\n            r -= 1\n    return water\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[1]], expected: 0 },
    ],
    hiddenTests: [
      { args: [[3, 0, 3]], expected: 3 },
      { args: [[1, 2, 3]], expected: 0 },
      { args: [[3, 2, 1]], expected: 0 },
      { args: [[2, 0, 2, 0, 2]], expected: 4 },
    ],
    largeInputs: () => [[seededInts(100000, 0, 10000, 131)]],
    solve: (height: number[]) => {
      let l = 0;
      let r = height.length - 1;
      let leftMax = 0;
      let rightMax = 0;
      let water = 0;
      while (l < r) {
        if (height[l] < height[r]) {
          leftMax = Math.max(leftMax, height[l]);
          water += leftMax - height[l];
          l += 1;
        } else {
          rightMax = Math.max(rightMax, height[r]);
          water += rightMax - height[r];
          r -= 1;
        }
      }
      return water;
    },
    hints: [
      'How high can water rise above one wall? It depends on the tallest walls on each side.',
      'Water at i is min(tallest left, tallest right) - height[i]. Two pointers can track both without extra arrays.',
      'while l < r:\n  move the side with the shorter wall\n  update that side max\n  add max - height',
    ],
    editorial: {
      approach: 'Move two pointers inward from the shorter side. That side’s maximum is the limit on its water level.',
      time: 'O(n)',
      space: 'O(1)',
      why: 'If the left wall is shorter, a taller wall exists on the right, so the left maximum alone decides the water there.',
    },
  },
];
