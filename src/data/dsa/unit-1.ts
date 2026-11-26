import type { DsaLesson, DsaProblem } from '@/types/dsa';

import { COMPLEXITY, lesson, scanFrames, seededInts, SPACE } from './helpers';

export const unit1Lessons: DsaLesson[] = [
  lesson('u1-l1', 'Counting steps', 'Measure code by how much work it does.', [
    {
      type: 'concept',
      title: 'Code works in steps',
      body: 'A computer does one small step at a time. If a list has 5 items and we look at each one once, that is 5 steps. Double the list and the steps double too.',
      frames: scanFrames([4, 8, 15, 16, 23], (value, index) => `Step ${index + 1}: look at ${value}`),
      explanation: 'Counting steps shows how code behaves as the input grows.',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'let count = 0;\nfor (let i = 0; i < 4; i++) {\n  count += 1;\n}\nconsole.log(count);',
      steps: [
        { line: 1, note: 'count starts at 0' },
        { line: 2, note: 'i takes the values 0, 1, 2 and 3' },
        { line: 3, note: 'count goes up once for each value of i' },
        { line: 5, note: 'Time to print' },
      ],
      options: ['3', '4', '5', '0'],
      answer: 1,
      explanation: 'The loop runs for i = 0, 1, 2 and 3, which is 4 times.',
    },
    {
      type: 'concept',
      title: 'Big-O keeps the big picture',
      body: 'Big-O describes how the steps grow with the input size n. We drop small details: 2n + 3 steps is still O(n), because doubling n roughly doubles the work.',
      explanation: 'Ignore constants. Keep the part that grows fastest.',
    },
    {
      type: 'complexity',
      prompt: 'This loop visits every item once. What are its time and extra space?',
      code: 'function total(nums) {\n  let sum = 0;\n  for (const x of nums) sum += x;\n  return sum;\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'One pass over n items is O(n) time. A single sum variable is O(1) extra space.',
    },
    {
      type: 'trace',
      prompt: 'Two loops, one after the other. What does this print?',
      code: 'let steps = 0;\nfor (let i = 0; i < 3; i++) steps++;\nfor (let j = 0; j < 3; j++) steps++;\nconsole.log(steps);',
      steps: [
        { line: 2, note: 'The first loop adds 3' },
        { line: 3, note: 'The second loop adds 3 more' },
        { line: 4, note: 'Time to print' },
      ],
      options: ['3', '6', '9', '5'],
      answer: 1,
      explanation: 'Loops in sequence add up: 3 + 3 = 6. That is 2n steps, which is still O(n).',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines so the function counts the items in a list.',
      lines: ['function countItems(items) {', '  let count = 0;', '  for (const item of items) {', '    count += 1;', '  }', '  return count;', '}'],
      check: { fn: 'countItems', tests: [{ args: [[1, 2, 3]], expected: 3 }, { args: [[]], expected: 0 }, { args: [[9]], expected: 1 }] },
      explanation: 'Start at zero, add one per item, and return after the loop ends.',
    },
    {
      type: 'fill_blank',
      prompt: 'Complete the line that adds each number to the total.',
      code: 'function sumAll(nums) {\n  let total = 0;\n  for (const x of nums) {\n    ___\n  }\n  return total;\n}',
      solution: 'total += x;',
      check: { fn: 'sumAll', tests: [{ args: [[1, 2, 3]], expected: 6 }, { args: [[]], expected: 0 }, { args: [[-2, 5]], expected: 3 }] },
      explanation: 'total += x adds the current number. The loop makes this O(n).',
    },
  ]),
  lesson('u1-l2', 'Constant and linear', 'Spot O(1) and O(n) at a glance.', [
    {
      type: 'concept',
      title: 'O(1): the size does not matter',
      body: 'Reading nums[0] takes one step whether the list has 10 items or 10 million. Work that does not grow with n is constant time, written O(1).',
      frames: [
        { cells: ['7', '2', '9', '4', '1', '6'], active: [0], note: 'nums[0] jumps straight to the first box' },
        { cells: ['7', '2', '9', '4', '1', '6'], active: [4], note: 'nums[4] is just as fast' },
      ],
      explanation: 'Array indexing is O(1) because the position can be calculated directly.',
    },
    {
      type: 'complexity',
      prompt: 'What are the time and extra space of this function?',
      code: 'function first(nums) {\n  return nums[0];\n}',
      timeOptions: COMPLEXITY,
      time: 0,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'It does one lookup no matter how long the list is.',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'const nums = [5, 3, 8];\nlet best = nums[0];\nfor (const x of nums) {\n  if (x > best) best = x;\n}\nconsole.log(best);',
      steps: [
        { line: 2, note: 'best starts at 5' },
        { line: 4, note: '3 is not bigger than 5' },
        { line: 4, note: '8 is bigger, so best becomes 8' },
        { line: 6, note: 'Time to print' },
      ],
      options: ['5', '3', '8', '16'],
      answer: 2,
      explanation: 'The loop keeps the largest value seen so far, which ends at 8.',
    },
    {
      type: 'complexity',
      prompt: 'This copies a list. What are its time and extra space?',
      code: 'function copy(nums) {\n  const out = [];\n  for (const x of nums) out.push(x);\n  return out;\n}',
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: 'One pass is O(n) time, and the new list holds n items, so space is O(n).',
    },
    {
      type: 'spot_bug',
      prompt: 'This should add every number but gets the wrong answer. Tap the bad line, then fix it.',
      lines: ['function sumAll(nums) {', '  let total = 0;', '  for (let i = 1; i < nums.length; i++) {', '    total += nums[i];', '  }', '  return total;', '}'],
      bugLine: 2,
      fix: 'for (let i = 0; i < nums.length; i++) {',
      check: { fn: 'sumAll', tests: [{ args: [[1, 2, 3]], expected: 6 }, { args: [[5]], expected: 5 }, { args: [[]], expected: 0 }] },
      explanation: 'Arrays start at index 0. Starting at 1 skips the first number.',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to return the position of target, or -1.',
      lines: ['function indexOfValue(nums, target) {', '  for (let i = 0; i < nums.length; i++) {', '    if (nums[i] === target) return i;', '  }', '  return -1;', '}'],
      check: { fn: 'indexOfValue', tests: [{ args: [[4, 7, 9], 7], expected: 1 }, { args: [[4, 7], 5], expected: -1 }, { args: [[], 1], expected: -1 }] },
      explanation: 'Return as soon as it is found. Return -1 only after checking everything.',
    },
    {
      type: 'fill_blank',
      prompt: 'Complete the condition that finds a match.',
      code: 'function contains(nums, target) {\n  for (const x of nums) {\n    if (___) return true;\n  }\n  return false;\n}',
      solution: 'x === target',
      check: { fn: 'contains', tests: [{ args: [[1, 2], 2], expected: true }, { args: [[1, 2], 3], expected: false }, { args: [[], 3], expected: false }] },
      explanation: 'Comparing each value with target is a linear search, O(n) in the worst case.',
    },
  ]),
  lesson('u1-l3', 'Nested loops', 'See why a loop inside a loop gets slow.', [
    {
      type: 'concept',
      title: 'A loop inside a loop',
      body: 'For each of the n items, an inner loop visits n items again. That is n × n steps, written O(n²). With 1,000 items, it is already a million steps.',
      frames: [
        { cells: ['a', 'b', 'c'], active: [0, 0], note: 'Outer a, inner a' },
        { cells: ['a', 'b', 'c'], active: [0, 1], note: 'Outer a, inner b' },
        { cells: ['a', 'b', 'c'], active: [0, 2], note: 'Outer a, inner c' },
        { cells: ['a', 'b', 'c'], active: [1, 0], note: 'Outer b starts the inner loop again' },
      ],
      explanation: 'Nested loops multiply. Loops in sequence add.',
    },
    {
      type: 'trace',
      prompt: 'What does this print?',
      code: 'let steps = 0;\nfor (let i = 0; i < 3; i++) {\n  for (let j = 0; j < 3; j++) {\n    steps++;\n  }\n}\nconsole.log(steps);',
      steps: [
        { line: 2, note: 'The outer loop runs 3 times' },
        { line: 3, note: 'Each time, the inner loop runs 3 times' },
        { line: 7, note: '3 × 3 steps in total' },
      ],
      options: ['3', '6', '9', '27'],
      answer: 2,
      explanation: '3 outer rounds × 3 inner rounds = 9 steps.',
    },
    {
      type: 'complexity',
      prompt: 'This checks every pair. What are its time and extra space?',
      code: 'function hasPair(nums, k) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === k) return true;\n    }\n  }\n  return false;\n}',
      timeOptions: COMPLEXITY,
      time: 3,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'About n²/2 pairs is still O(n²). It stores nothing extra, so space is O(1).',
    },
    {
      type: 'trace',
      prompt: 'How many pairs does this count for 3 items?',
      code: 'let pairs = 0;\nconst n = 3;\nfor (let i = 0; i < n; i++) {\n  for (let j = i + 1; j < n; j++) {\n    pairs++;\n  }\n}\nconsole.log(pairs);',
      steps: [
        { line: 3, note: 'i = 0 pairs with 1 and 2' },
        { line: 4, note: 'i = 1 pairs with 2' },
        { line: 4, note: 'i = 2 has nothing after it' },
        { line: 8, note: 'Time to print' },
      ],
      options: ['2', '3', '6', '9'],
      answer: 1,
      explanation: 'The pairs are (0,1), (0,2) and (1,2).',
    },
    {
      type: 'visual_sort',
      prompt: 'One pass of bubble sort swaps neighbours that are out of order. Drag the numbers into their order after one pass.',
      items: [4, 1, 3, 2],
      target: [1, 3, 2, 4],
      explanation: '4 swaps past 1, then 3, then 2, ending at the back. Each pass costs O(n), and n passes make O(n²).',
    },
    {
      type: 'spot_bug',
      prompt: 'This should count pairs of different positions. Tap the bad line, then fix it.',
      lines: ['function countPairs(n) {', '  let pairs = 0;', '  for (let i = 0; i < n; i++) {', '    for (let j = i; j < n; j++) {', '      pairs++;', '    }', '  }', '  return pairs;', '}'],
      bugLine: 3,
      fix: 'for (let j = i + 1; j < n; j++) {',
      check: { fn: 'countPairs', tests: [{ args: [3], expected: 3 }, { args: [4], expected: 6 }, { args: [1], expected: 0 }] },
      explanation: 'Starting j at i pairs each item with itself. Start at i + 1.',
    },
    {
      type: 'fill_blank',
      prompt: 'Start the inner loop so that each pair is checked only once.',
      code: 'function countEqualPairs(nums) {\n  let pairs = 0;\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = ___; j < nums.length; j++) {\n      if (nums[i] === nums[j]) pairs++;\n    }\n  }\n  return pairs;\n}',
      solution: 'i + 1',
      check: { fn: 'countEqualPairs', tests: [{ args: [[1, 1, 1]], expected: 3 }, { args: [[1, 2, 1]], expected: 1 }, { args: [[5]], expected: 0 }] },
      explanation: 'j = i + 1 skips self-pairs and pairs already checked.',
    },
  ]),
  lesson('u1-l4', 'Best, worst and log n', 'Compare growth rates and pick the faster code.', [
    {
      type: 'concept',
      title: 'Best case and worst case',
      body: 'Searching a list might find the value on the first try (best case) or only at the very end (worst case). Big-O usually describes the worst case, because that is what we must plan for.',
      frames: [
        { cells: ['9', '4', '7', '2'], active: [0], note: 'Best case: 9 is found in 1 step' },
        { cells: ['9', '4', '7', '2'], active: [3], done: [0, 1, 2], note: 'Worst case: 2 takes all 4 steps' },
      ],
      explanation: 'Plan for the worst case unless you know more about the data.',
    },
    {
      type: 'concept',
      title: 'O(log n): halving is powerful',
      body: 'If each step throws away half of the data, a million items need only about 20 steps. That is logarithmic time. From fastest to slowest: O(1), O(log n), O(n), O(n²).',
      frames: [
        { cells: ['16'], active: [0], note: 'Start with 16 items' },
        { cells: ['16', '8'], active: [1], done: [0], note: 'Halve once: 8' },
        { cells: ['16', '8', '4'], active: [2], done: [0, 1], note: 'Halve again: 4' },
        { cells: ['16', '8', '4', '2'], active: [3], done: [0, 1, 2], note: 'Now 2' },
        { cells: ['16', '8', '4', '2', '1'], active: [4], done: [0, 1, 2, 3], note: 'Done in 4 halvings' },
      ],
      explanation: 'Doubling the input adds just one more step.',
    },
    {
      type: 'trace',
      prompt: 'How many times can 16 be halved before it reaches 1?',
      code: 'let n = 16;\nlet steps = 0;\nwhile (n > 1) {\n  n = Math.floor(n / 2);\n  steps++;\n}\nconsole.log(steps);',
      steps: [
        { line: 4, note: 'n goes 16 → 8' },
        { line: 4, note: '8 → 4' },
        { line: 4, note: '4 → 2' },
        { line: 4, note: '2 → 1, and the loop stops' },
        { line: 7, note: 'Time to print' },
      ],
      options: ['2', '4', '8', '16'],
      answer: 1,
      explanation: '16 → 8 → 4 → 2 → 1 is 4 halvings, because log₂(16) = 4.',
    },
    {
      type: 'complexity',
      prompt: 'n is halved each round. What are the time and extra space?',
      code: 'function halves(n) {\n  let steps = 0;\n  while (n > 1) {\n    n = Math.floor(n / 2);\n    steps++;\n  }\n  return steps;\n}',
      timeOptions: COMPLEXITY,
      time: 1,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'Halving each round gives O(log n) time, with just two variables.',
    },
    {
      type: 'complexity',
      prompt: 'Which growth does the faster way to sum 1 to n have?',
      code: '// Slow: add in a loop\n// Fast:\nfunction sumTo(n) {\n  return n * (n + 1) / 2;\n}',
      timeOptions: COMPLEXITY,
      time: 0,
      spaceOptions: SPACE,
      space: 0,
      explanation: 'A formula takes the same few steps for any n, so it beats the O(n) loop.',
    },
    {
      type: 'parsons',
      prompt: 'Arrange the lines to count how many times n can be halved.',
      lines: ['function countHalves(n) {', '  let steps = 0;', '  while (n > 1) {', '    n = Math.floor(n / 2);', '    steps += 1;', '  }', '  return steps;', '}'],
      check: { fn: 'countHalves', tests: [{ args: [16], expected: 4 }, { args: [1], expected: 0 }, { args: [9], expected: 3 }] },
      explanation: 'Halve inside the loop, count each round, and return afterwards.',
    },
    {
      type: 'fill_blank',
      prompt: 'Complete the line that halves n, rounding down.',
      code: 'function halvings(n) {\n  let steps = 0;\n  while (n > 1) {\n    ___\n    steps++;\n  }\n  return steps;\n}',
      solution: 'n = Math.floor(n / 2);',
      check: { fn: 'halvings', tests: [{ args: [8], expected: 3 }, { args: [1], expected: 0 }, { args: [100], expected: 6 }] },
      explanation: 'Without rounding down, n never lands on a whole number and the count is wrong.',
    },
  ]),
];

export const unit1Problems: DsaProblem[] = [
  {
    id: 'sum-to-n',
    title: 'Sum to N',
    difficulty: 'easy',
    unit: 1,
    tags: ['math', 'complexity'],
    statement: 'Given a positive integer n, return the sum 1 + 2 + … + n.\n\nA loop works, but try to find a way that takes the same time for any n.',
    constraints: ['1 ≤ n ≤ 100,000,000'],
    examples: [
      { args: [5], output: 15, explanation: '1 + 2 + 3 + 4 + 5 = 15' },
      { args: [1], output: 1 },
    ],
    params: [{ name: 'n', type: 'int' }],
    fn: { javascript: 'sumToN', python: 'sum_to_n' },
    starter: {
      javascript: 'function sumToN(n) {\n  // Return 1 + 2 + ... + n\n}\n',
      python: 'def sum_to_n(n):\n    # Return 1 + 2 + ... + n\n    pass\n',
    },
    reference: {
      javascript: 'function sumToN(n) {\n  return (n * (n + 1)) / 2;\n}\n',
      python: 'def sum_to_n(n):\n    return n * (n + 1) // 2\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [5], expected: 15 },
      { args: [1], expected: 1 },
      { args: [100], expected: 5050 },
    ],
    hiddenTests: [
      { args: [2], expected: 3 },
      { args: [10], expected: 55 },
      { args: [99999], expected: 4999950000 },
      { args: [100000000], expected: 5000000050000000 },
    ],
    solve: (n: number) => (n * (n + 1)) / 2,
    hints: [
      'Pair the first number with the last. What do 1 + n and 2 + (n - 1) have in common?',
      'There are n / 2 such pairs, and each adds up to n + 1.',
      'return n * (n + 1) / 2',
    ],
    editorial: {
      approach: 'Pair numbers from both ends. Every pair sums to n + 1, and there are n / 2 pairs, so the total is n(n + 1) / 2.',
      time: 'O(1)',
      space: 'O(1)',
      why: 'The formula uses the same few operations for any n, while a loop would need n steps.',
    },
  },
  {
    id: 'find-max',
    title: 'Find the Maximum',
    difficulty: 'easy',
    unit: 1,
    tags: ['array', 'traversal'],
    statement: 'Given a non-empty array of integers nums, return the largest value.',
    constraints: ['1 ≤ nums.length ≤ 100,000', '-1,000,000,000 ≤ nums[i] ≤ 1,000,000,000'],
    examples: [
      { args: [[3, 9, 2]], output: 9 },
      { args: [[-5, -2, -8]], output: -2, explanation: 'All values can be negative.' },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'findMax', python: 'find_max' },
    starter: {
      javascript: 'function findMax(nums) {\n  // Return the largest value\n}\n',
      python: 'def find_max(nums):\n    # Return the largest value\n    pass\n',
    },
    reference: {
      javascript: 'function findMax(nums) {\n  let best = nums[0];\n  for (const x of nums) {\n    if (x > best) best = x;\n  }\n  return best;\n}\n',
      python: 'def find_max(nums):\n    best = nums[0]\n    for x in nums:\n        if x > best:\n            best = x\n    return best\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[3, 9, 2]], expected: 9 },
      { args: [[-5, -2, -8]], expected: -2 },
      { args: [[7]], expected: 7 },
    ],
    hiddenTests: [
      { args: [[0, 0, 0]], expected: 0 },
      { args: [[1, 2, 3, 4, 5]], expected: 5 },
      { args: [[5, 4, 3, 2, 1]], expected: 5 },
      { args: [[-1000000000, 1000000000]], expected: 1000000000 },
    ],
    largeInputs: () => [[seededInts(100000, -1000000000, 1000000000, 21)]],
    solve: (nums: number[]) => nums.reduce((best, x) => (x > best ? x : best), nums[0]),
    hints: [
      'As you walk through the list, what is the one thing you need to remember?',
      'Keep the largest value seen so far, starting from the first number.',
      'best = nums[0]\nfor each x: if x > best, best = x\nreturn best',
    ],
    editorial: {
      approach: 'Walk the array once, keeping the best value seen so far.',
      time: 'O(n)',
      space: 'O(1)',
      why: 'Every value must be seen at least once, so O(n) is the fastest possible. Starting best at 0 would break on all-negative input.',
    },
  },
  {
    id: 'count-evens',
    title: 'Count the Evens',
    difficulty: 'easy',
    unit: 1,
    tags: ['array', 'counting'],
    statement: 'Given an array of integers nums, return how many of them are even.\n\nZero is even, and negative numbers can be even too.',
    constraints: ['0 ≤ nums.length ≤ 100,000', '-1,000,000 ≤ nums[i] ≤ 1,000,000'],
    examples: [
      { args: [[1, 2, 3, 4]], output: 2 },
      { args: [[-2, 0, 5]], output: 2, explanation: '-2 and 0 are even.' },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'countEvens', python: 'count_evens' },
    starter: {
      javascript: 'function countEvens(nums) {\n  // Return how many numbers are even\n}\n',
      python: 'def count_evens(nums):\n    # Return how many numbers are even\n    pass\n',
    },
    reference: {
      javascript: 'function countEvens(nums) {\n  let count = 0;\n  for (const x of nums) {\n    if (x % 2 === 0) count++;\n  }\n  return count;\n}\n',
      python: 'def count_evens(nums):\n    count = 0\n    for x in nums:\n        if x % 2 == 0:\n            count += 1\n    return count\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 2, 3, 4]], expected: 2 },
      { args: [[-2, 0, 5]], expected: 2 },
      { args: [[]], expected: 0 },
    ],
    hiddenTests: [
      { args: [[1, 3, 5]], expected: 0 },
      { args: [[2, 4, 6]], expected: 3 },
      { args: [[-1, -3]], expected: 0 },
      { args: [[0]], expected: 1 },
    ],
    largeInputs: () => [[seededInts(100000, -1000000, 1000000, 33)]],
    solve: (nums: number[]) => nums.filter((x) => x % 2 === 0).length,
    hints: [
      'How can you tell if one number is even?',
      'A number is even when dividing by 2 leaves remainder 0. Count those.',
      'count = 0\nfor each x: if x % 2 == 0, count += 1\nreturn count',
    ],
    editorial: {
      approach: 'Check each number with the remainder operator and count the ones with remainder 0.',
      time: 'O(n)',
      space: 'O(1)',
      why: 'Testing x % 2 === 1 for odd numbers fails on negatives in JavaScript, so testing for 0 is safer.',
    },
  },
  {
    id: 'second-largest',
    title: 'Second Largest',
    difficulty: 'medium',
    unit: 1,
    tags: ['array', 'traversal'],
    statement: 'Given an array of non-negative integers nums, return the second largest distinct value. If there is no such value, return -1.\n\nTry to do it in one pass, without sorting.',
    constraints: ['1 ≤ nums.length ≤ 100,000', '0 ≤ nums[i] ≤ 1,000,000,000'],
    examples: [
      { args: [[4, 9, 7]], output: 7 },
      { args: [[5, 5, 3]], output: 3, explanation: 'Duplicates of the largest do not count.' },
      { args: [[6, 6]], output: -1, explanation: 'There is only one distinct value.' },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'secondLargest', python: 'second_largest' },
    starter: {
      javascript: 'function secondLargest(nums) {\n  // Return the second largest distinct value, or -1\n}\n',
      python: 'def second_largest(nums):\n    # Return the second largest distinct value, or -1\n    pass\n',
    },
    reference: {
      javascript: 'function secondLargest(nums) {\n  let first = -1;\n  let second = -1;\n  for (const x of nums) {\n    if (x > first) {\n      second = first;\n      first = x;\n    } else if (x < first && x > second) {\n      second = x;\n    }\n  }\n  return second;\n}\n',
      python: 'def second_largest(nums):\n    first = second = -1\n    for x in nums:\n        if x > first:\n            second, first = first, x\n        elif second < x < first:\n            second = x\n    return second\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[4, 9, 7]], expected: 7 },
      { args: [[5, 5, 3]], expected: 3 },
      { args: [[6, 6]], expected: -1 },
    ],
    hiddenTests: [
      { args: [[1]], expected: -1 },
      { args: [[1, 2]], expected: 1 },
      { args: [[2, 1]], expected: 1 },
      { args: [[0, 0, 1]], expected: 0 },
      { args: [[9, 8, 9, 8, 7]], expected: 8 },
    ],
    largeInputs: () => [[seededInts(100000, 0, 1000000000, 45)]],
    solve: (nums: number[]) => {
      let first = -1;
      let second = -1;
      for (const x of nums) {
        if (x > first) {
          second = first;
          first = x;
        } else if (x < first && x > second) second = x;
      }
      return second;
    },
    hints: [
      'Finding the largest needs one variable. How many would the top two need?',
      'Track first and second. When a new largest appears, the old largest becomes second.',
      'if x > first: second = first; first = x\nelse if x < first and x > second: second = x',
    ],
    editorial: {
      approach: 'Keep the top two distinct values while walking the list once.',
      time: 'O(n)',
      space: 'O(1)',
      why: 'Sorting would work but costs O(n log n). The strict x < first check stops duplicates of the largest from becoming second.',
    },
  },
  {
    id: 'even-sum-pairs',
    title: 'Pick the Faster: Even Pairs',
    difficulty: 'medium',
    unit: 1,
    tags: ['complexity', 'counting'],
    statement: 'Given an array of positive integers nums, return how many pairs of positions i < j have an even sum nums[i] + nums[j].\n\nChecking every pair passes small tests, but it is too slow for 100,000 numbers. Find the faster solution.',
    constraints: ['1 ≤ nums.length ≤ 100,000', '1 ≤ nums[i] ≤ 1,000,000'],
    examples: [
      { args: [[1, 2, 3, 4]], output: 2, explanation: '1 + 3 and 2 + 4 are even.' },
      { args: [[2, 4, 6]], output: 3 },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'evenSumPairs', python: 'even_sum_pairs' },
    starter: {
      javascript: 'function evenSumPairs(nums) {\n  // Count pairs i < j with an even sum\n}\n',
      python: 'def even_sum_pairs(nums):\n    # Count pairs i < j with an even sum\n    pass\n',
    },
    reference: {
      javascript: 'function evenSumPairs(nums) {\n  let evens = 0;\n  let odds = 0;\n  for (const x of nums) {\n    if (x % 2 === 0) evens++;\n    else odds++;\n  }\n  return (evens * (evens - 1)) / 2 + (odds * (odds - 1)) / 2;\n}\n',
      python: 'def even_sum_pairs(nums):\n    evens = sum(1 for x in nums if x % 2 == 0)\n    odds = len(nums) - evens\n    return evens * (evens - 1) // 2 + odds * (odds - 1) // 2\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 2, 3, 4]], expected: 2 },
      { args: [[2, 4, 6]], expected: 3 },
      { args: [[5]], expected: 0 },
    ],
    hiddenTests: [
      { args: [[1, 2]], expected: 0 },
      { args: [[1, 1]], expected: 1 },
      { args: [[1, 3, 5, 7]], expected: 6 },
      { args: [[2, 3, 4, 5, 6]], expected: 4 },
    ],
    largeInputs: () => [[seededInts(100000, 1, 1000000, 57)]],
    solve: (nums: number[]) => {
      const evens = nums.filter((x) => x % 2 === 0).length;
      const odds = nums.length - evens;
      return (evens * (evens - 1)) / 2 + (odds * (odds - 1)) / 2;
    },
    hints: [
      'When is the sum of two numbers even? Think about odd and even.',
      'even + even and odd + odd are even. Count evens and odds, then count the pairs inside each group.',
      'e = count of evens, o = count of odds\nreturn e*(e-1)/2 + o*(o-1)/2',
    ],
    editorial: {
      approach: 'A pair has an even sum only when both numbers share a parity. A group of k numbers contains k(k - 1) / 2 pairs.',
      time: 'O(n)',
      space: 'O(1)',
      why: 'Checking all pairs is O(n²), about 5 billion checks for 100,000 numbers. Counting needs just one pass.',
    },
  },
  {
    id: 'max-subarray',
    title: 'Legendary: Best Streak',
    difficulty: 'hard',
    unit: 1,
    tags: ['array', 'greedy'],
    statement: 'Given an array of integers nums, find the contiguous part of the array with the largest sum and return that sum. The part must contain at least one number.',
    constraints: ['1 ≤ nums.length ≤ 100,000', '-10,000 ≤ nums[i] ≤ 10,000'],
    examples: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], output: 6, explanation: '4, -1, 2, 1 adds up to 6.' },
      { args: [[-3, -1, -2]], output: -1, explanation: 'With all negatives, the best is a single number.' },
    ],
    params: [{ name: 'nums', type: 'int[]' }],
    fn: { javascript: 'maxSubarray', python: 'max_subarray' },
    starter: {
      javascript: 'function maxSubarray(nums) {\n  // Return the largest sum of a contiguous part\n}\n',
      python: 'def max_subarray(nums):\n    # Return the largest sum of a contiguous part\n    pass\n',
    },
    reference: {
      javascript: 'function maxSubarray(nums) {\n  let current = nums[0];\n  let best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    current = Math.max(nums[i], current + nums[i]);\n    best = Math.max(best, current);\n  }\n  return best;\n}\n',
      python: 'def max_subarray(nums):\n    current = best = nums[0]\n    for x in nums[1:]:\n        current = max(x, current + x)\n        best = max(best, current)\n    return best\n',
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[-3, -1, -2]], expected: -1 },
      { args: [[5]], expected: 5 },
    ],
    hiddenTests: [
      { args: [[1, 2, 3]], expected: 6 },
      { args: [[5, -9, 6]], expected: 6 },
      { args: [[2, -1, 2]], expected: 3 },
      { args: [[0, 0]], expected: 0 },
    ],
    largeInputs: () => [[seededInts(100000, -10000, 10000, 69)]],
    solve: (nums: number[]) => {
      let current = nums[0];
      let best = nums[0];
      for (let i = 1; i < nums.length; i += 1) {
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
      }
      return best;
    },
    hints: [
      'If the running total so far is negative, does it help the next number?',
      'At each number, either extend the current part or start fresh from this number.',
      'current = max(x, current + x)\nbest = max(best, current)',
    ],
    editorial: {
      approach: "Kadane's algorithm: the best part ending here is either this number alone, or this number added to the best part ending just before it.",
      time: 'O(n)',
      space: 'O(1)',
      why: 'A negative running total can only hurt what comes next, so it is dropped. That removes the need to try every start and end.',
    },
  },
];
