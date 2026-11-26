// src/data/dsa/helpers.ts
function lesson(id, title, summary, exercises) {
  return { id, title, summary, exercises: exercises.map((exercise, index) => ({ ...exercise, id: `${id}-e${index + 1}` })) };
}
function seededInts(count, low, high, seed = 7) {
  const span = high - low + 1;
  const values = new Array(count);
  let state = seed >>> 0;
  for (let i = 0; i < count; i += 1) {
    state = Math.imul(state, 1664525) + 1013904223 >>> 0;
    values[i] = low + state % span;
  }
  return values;
}
function seededLetters(count, seed = 11, alphabet = 26) {
  return seededInts(count, 0, alphabet - 1, seed).map((code) => String.fromCharCode(97 + code)).join("");
}
function seededPermutation(count, seed = 13) {
  const values = Array.from({ length: count }, (_, index) => index + 1);
  const picks = seededInts(count, 0, 2147483646, seed);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = picks[i] % (i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
function scanFrames(values, describe) {
  const cells = values.map(String);
  return cells.map((value, index) => ({
    cells,
    active: [index],
    done: cells.map((_, i) => i).slice(0, index),
    note: describe(value, index)
  }));
}
var COMPLEXITY = ["O(1)", "O(log n)", "O(n)", "O(n\xB2)"];
var SPACE = ["O(1)", "O(n)", "O(n\xB2)"];

// src/data/dsa/unit-1.ts
var unit1Lessons = [
  lesson("u1-l1", "Counting steps", "Measure code by how much work it does.", [
    {
      type: "concept",
      title: "Code works in steps",
      body: "A computer does one small step at a time. If a list has 5 items and we look at each one once, that is 5 steps. Double the list and the steps double too.",
      frames: scanFrames([4, 8, 15, 16, 23], (value, index) => `Step ${index + 1}: look at ${value}`),
      explanation: "Counting steps shows how code behaves as the input grows."
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: "let count = 0;\nfor (let i = 0; i < 4; i++) {\n  count += 1;\n}\nconsole.log(count);",
      steps: [
        { line: 1, note: "count starts at 0" },
        { line: 2, note: "i takes the values 0, 1, 2 and 3" },
        { line: 3, note: "count goes up once for each value of i" },
        { line: 5, note: "Time to print" }
      ],
      options: ["3", "4", "5", "0"],
      answer: 1,
      explanation: "The loop runs for i = 0, 1, 2 and 3, which is 4 times."
    },
    {
      type: "concept",
      title: "Big-O keeps the big picture",
      body: "Big-O describes how the steps grow with the input size n. We drop small details: 2n + 3 steps is still O(n), because doubling n roughly doubles the work.",
      explanation: "Ignore constants. Keep the part that grows fastest."
    },
    {
      type: "complexity",
      prompt: "This loop visits every item once. What are its time and extra space?",
      code: "function total(nums) {\n  let sum = 0;\n  for (const x of nums) sum += x;\n  return sum;\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: "One pass over n items is O(n) time. A single sum variable is O(1) extra space."
    },
    {
      type: "trace",
      prompt: "Two loops, one after the other. What does this print?",
      code: "let steps = 0;\nfor (let i = 0; i < 3; i++) steps++;\nfor (let j = 0; j < 3; j++) steps++;\nconsole.log(steps);",
      steps: [
        { line: 2, note: "The first loop adds 3" },
        { line: 3, note: "The second loop adds 3 more" },
        { line: 4, note: "Time to print" }
      ],
      options: ["3", "6", "9", "5"],
      answer: 1,
      explanation: "Loops in sequence add up: 3 + 3 = 6. That is 2n steps, which is still O(n)."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines so the function counts the items in a list.",
      lines: ["function countItems(items) {", "  let count = 0;", "  for (const item of items) {", "    count += 1;", "  }", "  return count;", "}"],
      check: { fn: "countItems", tests: [{ args: [[1, 2, 3]], expected: 3 }, { args: [[]], expected: 0 }, { args: [[9]], expected: 1 }] },
      explanation: "Start at zero, add one per item, and return after the loop ends."
    },
    {
      type: "fill_blank",
      prompt: "Complete the line that adds each number to the total.",
      code: "function sumAll(nums) {\n  let total = 0;\n  for (const x of nums) {\n    ___\n  }\n  return total;\n}",
      solution: "total += x;",
      check: { fn: "sumAll", tests: [{ args: [[1, 2, 3]], expected: 6 }, { args: [[]], expected: 0 }, { args: [[-2, 5]], expected: 3 }] },
      explanation: "total += x adds the current number. The loop makes this O(n)."
    }
  ]),
  lesson("u1-l2", "Constant and linear", "Spot O(1) and O(n) at a glance.", [
    {
      type: "concept",
      title: "O(1): the size does not matter",
      body: "Reading nums[0] takes one step whether the list has 10 items or 10 million. Work that does not grow with n is constant time, written O(1).",
      frames: [
        { cells: ["7", "2", "9", "4", "1", "6"], active: [0], note: "nums[0] jumps straight to the first box" },
        { cells: ["7", "2", "9", "4", "1", "6"], active: [4], note: "nums[4] is just as fast" }
      ],
      explanation: "Array indexing is O(1) because the position can be calculated directly."
    },
    {
      type: "complexity",
      prompt: "What are the time and extra space of this function?",
      code: "function first(nums) {\n  return nums[0];\n}",
      timeOptions: COMPLEXITY,
      time: 0,
      spaceOptions: SPACE,
      space: 0,
      explanation: "It does one lookup no matter how long the list is."
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: "const nums = [5, 3, 8];\nlet best = nums[0];\nfor (const x of nums) {\n  if (x > best) best = x;\n}\nconsole.log(best);",
      steps: [
        { line: 2, note: "best starts at 5" },
        { line: 4, note: "3 is not bigger than 5" },
        { line: 4, note: "8 is bigger, so best becomes 8" },
        { line: 6, note: "Time to print" }
      ],
      options: ["5", "3", "8", "16"],
      answer: 2,
      explanation: "The loop keeps the largest value seen so far, which ends at 8."
    },
    {
      type: "complexity",
      prompt: "This copies a list. What are its time and extra space?",
      code: "function copy(nums) {\n  const out = [];\n  for (const x of nums) out.push(x);\n  return out;\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: "One pass is O(n) time, and the new list holds n items, so space is O(n)."
    },
    {
      type: "spot_bug",
      prompt: "This should add every number but gets the wrong answer. Tap the bad line, then fix it.",
      lines: ["function sumAll(nums) {", "  let total = 0;", "  for (let i = 1; i < nums.length; i++) {", "    total += nums[i];", "  }", "  return total;", "}"],
      bugLine: 2,
      fix: "for (let i = 0; i < nums.length; i++) {",
      check: { fn: "sumAll", tests: [{ args: [[1, 2, 3]], expected: 6 }, { args: [[5]], expected: 5 }, { args: [[]], expected: 0 }] },
      explanation: "Arrays start at index 0. Starting at 1 skips the first number."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to return the position of target, or -1.",
      lines: ["function indexOfValue(nums, target) {", "  for (let i = 0; i < nums.length; i++) {", "    if (nums[i] === target) return i;", "  }", "  return -1;", "}"],
      check: { fn: "indexOfValue", tests: [{ args: [[4, 7, 9], 7], expected: 1 }, { args: [[4, 7], 5], expected: -1 }, { args: [[], 1], expected: -1 }] },
      explanation: "Return as soon as it is found. Return -1 only after checking everything."
    },
    {
      type: "fill_blank",
      prompt: "Complete the condition that finds a match.",
      code: "function contains(nums, target) {\n  for (const x of nums) {\n    if (___) return true;\n  }\n  return false;\n}",
      solution: "x === target",
      check: { fn: "contains", tests: [{ args: [[1, 2], 2], expected: true }, { args: [[1, 2], 3], expected: false }, { args: [[], 3], expected: false }] },
      explanation: "Comparing each value with target is a linear search, O(n) in the worst case."
    }
  ]),
  lesson("u1-l3", "Nested loops", "See why a loop inside a loop gets slow.", [
    {
      type: "concept",
      title: "A loop inside a loop",
      body: "For each of the n items, an inner loop visits n items again. That is n \xD7 n steps, written O(n\xB2). With 1,000 items, it is already a million steps.",
      frames: [
        { cells: ["a", "b", "c"], active: [0, 0], note: "Outer a, inner a" },
        { cells: ["a", "b", "c"], active: [0, 1], note: "Outer a, inner b" },
        { cells: ["a", "b", "c"], active: [0, 2], note: "Outer a, inner c" },
        { cells: ["a", "b", "c"], active: [1, 0], note: "Outer b starts the inner loop again" }
      ],
      explanation: "Nested loops multiply. Loops in sequence add."
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: "let steps = 0;\nfor (let i = 0; i < 3; i++) {\n  for (let j = 0; j < 3; j++) {\n    steps++;\n  }\n}\nconsole.log(steps);",
      steps: [
        { line: 2, note: "The outer loop runs 3 times" },
        { line: 3, note: "Each time, the inner loop runs 3 times" },
        { line: 7, note: "3 \xD7 3 steps in total" }
      ],
      options: ["3", "6", "9", "27"],
      answer: 2,
      explanation: "3 outer rounds \xD7 3 inner rounds = 9 steps."
    },
    {
      type: "complexity",
      prompt: "This checks every pair. What are its time and extra space?",
      code: "function hasPair(nums, k) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === k) return true;\n    }\n  }\n  return false;\n}",
      timeOptions: COMPLEXITY,
      time: 3,
      spaceOptions: SPACE,
      space: 0,
      explanation: "About n\xB2/2 pairs is still O(n\xB2). It stores nothing extra, so space is O(1)."
    },
    {
      type: "trace",
      prompt: "How many pairs does this count for 3 items?",
      code: "let pairs = 0;\nconst n = 3;\nfor (let i = 0; i < n; i++) {\n  for (let j = i + 1; j < n; j++) {\n    pairs++;\n  }\n}\nconsole.log(pairs);",
      steps: [
        { line: 3, note: "i = 0 pairs with 1 and 2" },
        { line: 4, note: "i = 1 pairs with 2" },
        { line: 4, note: "i = 2 has nothing after it" },
        { line: 8, note: "Time to print" }
      ],
      options: ["2", "3", "6", "9"],
      answer: 1,
      explanation: "The pairs are (0,1), (0,2) and (1,2)."
    },
    {
      type: "visual_sort",
      prompt: "One pass of bubble sort swaps neighbours that are out of order. Drag the numbers into their order after one pass.",
      items: [4, 1, 3, 2],
      target: [1, 3, 2, 4],
      explanation: "4 swaps past 1, then 3, then 2, ending at the back. Each pass costs O(n), and n passes make O(n\xB2)."
    },
    {
      type: "spot_bug",
      prompt: "This should count pairs of different positions. Tap the bad line, then fix it.",
      lines: ["function countPairs(n) {", "  let pairs = 0;", "  for (let i = 0; i < n; i++) {", "    for (let j = i; j < n; j++) {", "      pairs++;", "    }", "  }", "  return pairs;", "}"],
      bugLine: 3,
      fix: "for (let j = i + 1; j < n; j++) {",
      check: { fn: "countPairs", tests: [{ args: [3], expected: 3 }, { args: [4], expected: 6 }, { args: [1], expected: 0 }] },
      explanation: "Starting j at i pairs each item with itself. Start at i + 1."
    },
    {
      type: "fill_blank",
      prompt: "Start the inner loop so that each pair is checked only once.",
      code: "function countEqualPairs(nums) {\n  let pairs = 0;\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = ___; j < nums.length; j++) {\n      if (nums[i] === nums[j]) pairs++;\n    }\n  }\n  return pairs;\n}",
      solution: "i + 1",
      check: { fn: "countEqualPairs", tests: [{ args: [[1, 1, 1]], expected: 3 }, { args: [[1, 2, 1]], expected: 1 }, { args: [[5]], expected: 0 }] },
      explanation: "j = i + 1 skips self-pairs and pairs already checked."
    }
  ]),
  lesson("u1-l4", "Best, worst and log n", "Compare growth rates and pick the faster code.", [
    {
      type: "concept",
      title: "Best case and worst case",
      body: "Searching a list might find the value on the first try (best case) or only at the very end (worst case). Big-O usually describes the worst case, because that is what we must plan for.",
      frames: [
        { cells: ["9", "4", "7", "2"], active: [0], note: "Best case: 9 is found in 1 step" },
        { cells: ["9", "4", "7", "2"], active: [3], done: [0, 1, 2], note: "Worst case: 2 takes all 4 steps" }
      ],
      explanation: "Plan for the worst case unless you know more about the data."
    },
    {
      type: "concept",
      title: "O(log n): halving is powerful",
      body: "If each step throws away half of the data, a million items need only about 20 steps. That is logarithmic time. From fastest to slowest: O(1), O(log n), O(n), O(n\xB2).",
      frames: [
        { cells: ["16"], active: [0], note: "Start with 16 items" },
        { cells: ["16", "8"], active: [1], done: [0], note: "Halve once: 8" },
        { cells: ["16", "8", "4"], active: [2], done: [0, 1], note: "Halve again: 4" },
        { cells: ["16", "8", "4", "2"], active: [3], done: [0, 1, 2], note: "Now 2" },
        { cells: ["16", "8", "4", "2", "1"], active: [4], done: [0, 1, 2, 3], note: "Done in 4 halvings" }
      ],
      explanation: "Doubling the input adds just one more step."
    },
    {
      type: "trace",
      prompt: "How many times can 16 be halved before it reaches 1?",
      code: "let n = 16;\nlet steps = 0;\nwhile (n > 1) {\n  n = Math.floor(n / 2);\n  steps++;\n}\nconsole.log(steps);",
      steps: [
        { line: 4, note: "n goes 16 \u2192 8" },
        { line: 4, note: "8 \u2192 4" },
        { line: 4, note: "4 \u2192 2" },
        { line: 4, note: "2 \u2192 1, and the loop stops" },
        { line: 7, note: "Time to print" }
      ],
      options: ["2", "4", "8", "16"],
      answer: 1,
      explanation: "16 \u2192 8 \u2192 4 \u2192 2 \u2192 1 is 4 halvings, because log\u2082(16) = 4."
    },
    {
      type: "complexity",
      prompt: "n is halved each round. What are the time and extra space?",
      code: "function halves(n) {\n  let steps = 0;\n  while (n > 1) {\n    n = Math.floor(n / 2);\n    steps++;\n  }\n  return steps;\n}",
      timeOptions: COMPLEXITY,
      time: 1,
      spaceOptions: SPACE,
      space: 0,
      explanation: "Halving each round gives O(log n) time, with just two variables."
    },
    {
      type: "complexity",
      prompt: "Which growth does the faster way to sum 1 to n have?",
      code: "// Slow: add in a loop\n// Fast:\nfunction sumTo(n) {\n  return n * (n + 1) / 2;\n}",
      timeOptions: COMPLEXITY,
      time: 0,
      spaceOptions: SPACE,
      space: 0,
      explanation: "A formula takes the same few steps for any n, so it beats the O(n) loop."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to count how many times n can be halved.",
      lines: ["function countHalves(n) {", "  let steps = 0;", "  while (n > 1) {", "    n = Math.floor(n / 2);", "    steps += 1;", "  }", "  return steps;", "}"],
      check: { fn: "countHalves", tests: [{ args: [16], expected: 4 }, { args: [1], expected: 0 }, { args: [9], expected: 3 }] },
      explanation: "Halve inside the loop, count each round, and return afterwards."
    },
    {
      type: "fill_blank",
      prompt: "Complete the line that halves n, rounding down.",
      code: "function halvings(n) {\n  let steps = 0;\n  while (n > 1) {\n    ___\n    steps++;\n  }\n  return steps;\n}",
      solution: "n = Math.floor(n / 2);",
      check: { fn: "halvings", tests: [{ args: [8], expected: 3 }, { args: [1], expected: 0 }, { args: [100], expected: 6 }] },
      explanation: "Without rounding down, n never lands on a whole number and the count is wrong."
    }
  ])
];
var unit1Problems = [
  {
    id: "sum-to-n",
    title: "Sum to N",
    difficulty: "easy",
    unit: 1,
    tags: ["math", "complexity"],
    statement: "Given a positive integer n, return the sum 1 + 2 + \u2026 + n.\n\nA loop works, but try to find a way that takes the same time for any n.",
    constraints: ["1 \u2264 n \u2264 100,000,000"],
    examples: [
      { args: [5], output: 15, explanation: "1 + 2 + 3 + 4 + 5 = 15" },
      { args: [1], output: 1 }
    ],
    params: [{ name: "n", type: "int" }],
    fn: { javascript: "sumToN", python: "sum_to_n" },
    starter: {
      javascript: "function sumToN(n) {\n  // Return 1 + 2 + ... + n\n}\n",
      python: "def sum_to_n(n):\n    # Return 1 + 2 + ... + n\n    pass\n"
    },
    reference: {
      javascript: "function sumToN(n) {\n  return (n * (n + 1)) / 2;\n}\n",
      python: "def sum_to_n(n):\n    return n * (n + 1) // 2\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [5], expected: 15 },
      { args: [1], expected: 1 },
      { args: [100], expected: 5050 }
    ],
    hiddenTests: [
      { args: [2], expected: 3 },
      { args: [10], expected: 55 },
      { args: [99999], expected: 499995e4 },
      { args: [1e8], expected: 500000005e7 }
    ],
    solve: (n) => n * (n + 1) / 2,
    hints: [
      "Pair the first number with the last. What do 1 + n and 2 + (n - 1) have in common?",
      "There are n / 2 such pairs, and each adds up to n + 1.",
      "return n * (n + 1) / 2"
    ],
    editorial: {
      approach: "Pair numbers from both ends. Every pair sums to n + 1, and there are n / 2 pairs, so the total is n(n + 1) / 2.",
      time: "O(1)",
      space: "O(1)",
      why: "The formula uses the same few operations for any n, while a loop would need n steps."
    }
  },
  {
    id: "find-max",
    title: "Find the Maximum",
    difficulty: "easy",
    unit: 1,
    tags: ["array", "traversal"],
    statement: "Given a non-empty array of integers nums, return the largest value.",
    constraints: ["1 \u2264 nums.length \u2264 100,000", "-1,000,000,000 \u2264 nums[i] \u2264 1,000,000,000"],
    examples: [
      { args: [[3, 9, 2]], output: 9 },
      { args: [[-5, -2, -8]], output: -2, explanation: "All values can be negative." }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "findMax", python: "find_max" },
    starter: {
      javascript: "function findMax(nums) {\n  // Return the largest value\n}\n",
      python: "def find_max(nums):\n    # Return the largest value\n    pass\n"
    },
    reference: {
      javascript: "function findMax(nums) {\n  let best = nums[0];\n  for (const x of nums) {\n    if (x > best) best = x;\n  }\n  return best;\n}\n",
      python: "def find_max(nums):\n    best = nums[0]\n    for x in nums:\n        if x > best:\n            best = x\n    return best\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[3, 9, 2]], expected: 9 },
      { args: [[-5, -2, -8]], expected: -2 },
      { args: [[7]], expected: 7 }
    ],
    hiddenTests: [
      { args: [[0, 0, 0]], expected: 0 },
      { args: [[1, 2, 3, 4, 5]], expected: 5 },
      { args: [[5, 4, 3, 2, 1]], expected: 5 },
      { args: [[-1e9, 1e9]], expected: 1e9 }
    ],
    largeInputs: () => [[seededInts(1e5, -1e9, 1e9, 21)]],
    solve: (nums) => nums.reduce((best, x) => x > best ? x : best, nums[0]),
    hints: [
      "As you walk through the list, what is the one thing you need to remember?",
      "Keep the largest value seen so far, starting from the first number.",
      "best = nums[0]\nfor each x: if x > best, best = x\nreturn best"
    ],
    editorial: {
      approach: "Walk the array once, keeping the best value seen so far.",
      time: "O(n)",
      space: "O(1)",
      why: "Every value must be seen at least once, so O(n) is the fastest possible. Starting best at 0 would break on all-negative input."
    }
  },
  {
    id: "count-evens",
    title: "Count the Evens",
    difficulty: "easy",
    unit: 1,
    tags: ["array", "counting"],
    statement: "Given an array of integers nums, return how many of them are even.\n\nZero is even, and negative numbers can be even too.",
    constraints: ["0 \u2264 nums.length \u2264 100,000", "-1,000,000 \u2264 nums[i] \u2264 1,000,000"],
    examples: [
      { args: [[1, 2, 3, 4]], output: 2 },
      { args: [[-2, 0, 5]], output: 2, explanation: "-2 and 0 are even." }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "countEvens", python: "count_evens" },
    starter: {
      javascript: "function countEvens(nums) {\n  // Return how many numbers are even\n}\n",
      python: "def count_evens(nums):\n    # Return how many numbers are even\n    pass\n"
    },
    reference: {
      javascript: "function countEvens(nums) {\n  let count = 0;\n  for (const x of nums) {\n    if (x % 2 === 0) count++;\n  }\n  return count;\n}\n",
      python: "def count_evens(nums):\n    count = 0\n    for x in nums:\n        if x % 2 == 0:\n            count += 1\n    return count\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 2, 3, 4]], expected: 2 },
      { args: [[-2, 0, 5]], expected: 2 },
      { args: [[]], expected: 0 }
    ],
    hiddenTests: [
      { args: [[1, 3, 5]], expected: 0 },
      { args: [[2, 4, 6]], expected: 3 },
      { args: [[-1, -3]], expected: 0 },
      { args: [[0]], expected: 1 }
    ],
    largeInputs: () => [[seededInts(1e5, -1e6, 1e6, 33)]],
    solve: (nums) => nums.filter((x) => x % 2 === 0).length,
    hints: [
      "How can you tell if one number is even?",
      "A number is even when dividing by 2 leaves remainder 0. Count those.",
      "count = 0\nfor each x: if x % 2 == 0, count += 1\nreturn count"
    ],
    editorial: {
      approach: "Check each number with the remainder operator and count the ones with remainder 0.",
      time: "O(n)",
      space: "O(1)",
      why: "Testing x % 2 === 1 for odd numbers fails on negatives in JavaScript, so testing for 0 is safer."
    }
  },
  {
    id: "second-largest",
    title: "Second Largest",
    difficulty: "medium",
    unit: 1,
    tags: ["array", "traversal"],
    statement: "Given an array of non-negative integers nums, return the second largest distinct value. If there is no such value, return -1.\n\nTry to do it in one pass, without sorting.",
    constraints: ["1 \u2264 nums.length \u2264 100,000", "0 \u2264 nums[i] \u2264 1,000,000,000"],
    examples: [
      { args: [[4, 9, 7]], output: 7 },
      { args: [[5, 5, 3]], output: 3, explanation: "Duplicates of the largest do not count." },
      { args: [[6, 6]], output: -1, explanation: "There is only one distinct value." }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "secondLargest", python: "second_largest" },
    starter: {
      javascript: "function secondLargest(nums) {\n  // Return the second largest distinct value, or -1\n}\n",
      python: "def second_largest(nums):\n    # Return the second largest distinct value, or -1\n    pass\n"
    },
    reference: {
      javascript: "function secondLargest(nums) {\n  let first = -1;\n  let second = -1;\n  for (const x of nums) {\n    if (x > first) {\n      second = first;\n      first = x;\n    } else if (x < first && x > second) {\n      second = x;\n    }\n  }\n  return second;\n}\n",
      python: "def second_largest(nums):\n    first = second = -1\n    for x in nums:\n        if x > first:\n            second, first = first, x\n        elif second < x < first:\n            second = x\n    return second\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[4, 9, 7]], expected: 7 },
      { args: [[5, 5, 3]], expected: 3 },
      { args: [[6, 6]], expected: -1 }
    ],
    hiddenTests: [
      { args: [[1]], expected: -1 },
      { args: [[1, 2]], expected: 1 },
      { args: [[2, 1]], expected: 1 },
      { args: [[0, 0, 1]], expected: 0 },
      { args: [[9, 8, 9, 8, 7]], expected: 8 }
    ],
    largeInputs: () => [[seededInts(1e5, 0, 1e9, 45)]],
    solve: (nums) => {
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
      "Finding the largest needs one variable. How many would the top two need?",
      "Track first and second. When a new largest appears, the old largest becomes second.",
      "if x > first: second = first; first = x\nelse if x < first and x > second: second = x"
    ],
    editorial: {
      approach: "Keep the top two distinct values while walking the list once.",
      time: "O(n)",
      space: "O(1)",
      why: "Sorting would work but costs O(n log n). The strict x < first check stops duplicates of the largest from becoming second."
    }
  },
  {
    id: "even-sum-pairs",
    title: "Pick the Faster: Even Pairs",
    difficulty: "medium",
    unit: 1,
    tags: ["complexity", "counting"],
    statement: "Given an array of positive integers nums, return how many pairs of positions i < j have an even sum nums[i] + nums[j].\n\nChecking every pair passes small tests, but it is too slow for 100,000 numbers. Find the faster solution.",
    constraints: ["1 \u2264 nums.length \u2264 100,000", "1 \u2264 nums[i] \u2264 1,000,000"],
    examples: [
      { args: [[1, 2, 3, 4]], output: 2, explanation: "1 + 3 and 2 + 4 are even." },
      { args: [[2, 4, 6]], output: 3 }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "evenSumPairs", python: "even_sum_pairs" },
    starter: {
      javascript: "function evenSumPairs(nums) {\n  // Count pairs i < j with an even sum\n}\n",
      python: "def even_sum_pairs(nums):\n    # Count pairs i < j with an even sum\n    pass\n"
    },
    reference: {
      javascript: "function evenSumPairs(nums) {\n  let evens = 0;\n  let odds = 0;\n  for (const x of nums) {\n    if (x % 2 === 0) evens++;\n    else odds++;\n  }\n  return (evens * (evens - 1)) / 2 + (odds * (odds - 1)) / 2;\n}\n",
      python: "def even_sum_pairs(nums):\n    evens = sum(1 for x in nums if x % 2 == 0)\n    odds = len(nums) - evens\n    return evens * (evens - 1) // 2 + odds * (odds - 1) // 2\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 2, 3, 4]], expected: 2 },
      { args: [[2, 4, 6]], expected: 3 },
      { args: [[5]], expected: 0 }
    ],
    hiddenTests: [
      { args: [[1, 2]], expected: 0 },
      { args: [[1, 1]], expected: 1 },
      { args: [[1, 3, 5, 7]], expected: 6 },
      { args: [[2, 3, 4, 5, 6]], expected: 4 }
    ],
    largeInputs: () => [[seededInts(1e5, 1, 1e6, 57)]],
    solve: (nums) => {
      const evens = nums.filter((x) => x % 2 === 0).length;
      const odds = nums.length - evens;
      return evens * (evens - 1) / 2 + odds * (odds - 1) / 2;
    },
    hints: [
      "When is the sum of two numbers even? Think about odd and even.",
      "even + even and odd + odd are even. Count evens and odds, then count the pairs inside each group.",
      "e = count of evens, o = count of odds\nreturn e*(e-1)/2 + o*(o-1)/2"
    ],
    editorial: {
      approach: "A pair has an even sum only when both numbers share a parity. A group of k numbers contains k(k - 1) / 2 pairs.",
      time: "O(n)",
      space: "O(1)",
      why: "Checking all pairs is O(n\xB2), about 5 billion checks for 100,000 numbers. Counting needs just one pass."
    }
  },
  {
    id: "max-subarray",
    title: "Legendary: Best Streak",
    difficulty: "hard",
    unit: 1,
    tags: ["array", "greedy"],
    statement: "Given an array of integers nums, find the contiguous part of the array with the largest sum and return that sum. The part must contain at least one number.",
    constraints: ["1 \u2264 nums.length \u2264 100,000", "-10,000 \u2264 nums[i] \u2264 10,000"],
    examples: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], output: 6, explanation: "4, -1, 2, 1 adds up to 6." },
      { args: [[-3, -1, -2]], output: -1, explanation: "With all negatives, the best is a single number." }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "maxSubarray", python: "max_subarray" },
    starter: {
      javascript: "function maxSubarray(nums) {\n  // Return the largest sum of a contiguous part\n}\n",
      python: "def max_subarray(nums):\n    # Return the largest sum of a contiguous part\n    pass\n"
    },
    reference: {
      javascript: "function maxSubarray(nums) {\n  let current = nums[0];\n  let best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    current = Math.max(nums[i], current + nums[i]);\n    best = Math.max(best, current);\n  }\n  return best;\n}\n",
      python: "def max_subarray(nums):\n    current = best = nums[0]\n    for x in nums[1:]:\n        current = max(x, current + x)\n        best = max(best, current)\n    return best\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[-3, -1, -2]], expected: -1 },
      { args: [[5]], expected: 5 }
    ],
    hiddenTests: [
      { args: [[1, 2, 3]], expected: 6 },
      { args: [[5, -9, 6]], expected: 6 },
      { args: [[2, -1, 2]], expected: 3 },
      { args: [[0, 0]], expected: 0 }
    ],
    largeInputs: () => [[seededInts(1e5, -1e4, 1e4, 69)]],
    solve: (nums) => {
      let current = nums[0];
      let best = nums[0];
      for (let i = 1; i < nums.length; i += 1) {
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
      }
      return best;
    },
    hints: [
      "If the running total so far is negative, does it help the next number?",
      "At each number, either extend the current part or start fresh from this number.",
      "current = max(x, current + x)\nbest = max(best, current)"
    ],
    editorial: {
      approach: "Kadane's algorithm: the best part ending here is either this number alone, or this number added to the best part ending just before it.",
      time: "O(n)",
      space: "O(1)",
      why: "A negative running total can only hurt what comes next, so it is dropped. That removes the need to try every start and end."
    }
  }
];

// src/data/dsa/unit-2.ts
var runningFrames = (nums) => {
  let total = 0;
  const out = [];
  return nums.map((value, index) => {
    total += value;
    out.push(String(total));
    return {
      cells: nums.map(String),
      active: [index],
      done: nums.map((_, i) => i).slice(0, index),
      note: `Add ${value}. The running total is ${total}.`,
      table: [{ label: "Output", value: `[${out.join(", ")}]` }]
    };
  });
};
var unit2Lessons = [
  lesson("u2-l1", "Walking an array", "Visit items by index and track a result.", [
    {
      type: "concept",
      title: "Traversal",
      body: "Most array problems begin the same way: walk from the first index to the last, and update a small piece of state, like a count, a total or the best value so far.",
      frames: scanFrames([2, 7, 1, 8], (value, index) => `Index ${index} holds ${value}`),
      explanation: "Ask: what do I need to remember as I walk?"
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: "const nums = [2, 7, 1];\nlet total = 0;\nfor (let i = 0; i < nums.length; i++) {\n  total += nums[i];\n}\nconsole.log(total);",
      steps: [
        { line: 4, note: "total becomes 2" },
        { line: 4, note: "total becomes 9" },
        { line: 4, note: "total becomes 10" },
        { line: 6, note: "Time to print" }
      ],
      options: ["9", "10", "7", "3"],
      answer: 1,
      explanation: "2 + 7 + 1 = 10."
    },
    {
      type: "trace",
      prompt: "This tracks the longest run of ones. What does it print?",
      code: "const bits = [1, 1, 0, 1];\nlet run = 0, best = 0;\nfor (const b of bits) {\n  run = b === 1 ? run + 1 : 0;\n  best = Math.max(best, run);\n}\nconsole.log(best);",
      steps: [
        { line: 4, note: "run: 1, then 2" },
        { line: 5, note: "best becomes 2" },
        { line: 4, note: "The 0 resets run to 0" },
        { line: 4, note: "The last 1 makes run 1" },
        { line: 7, note: "best is still 2" }
      ],
      options: ["1", "2", "3", "4"],
      answer: 1,
      explanation: "The longest unbroken run is the first two ones."
    },
    {
      type: "complexity",
      prompt: "What are the time and extra space of this walk?",
      code: "function longestRun(bits) {\n  let run = 0, best = 0;\n  for (const b of bits) {\n    run = b === 1 ? run + 1 : 0;\n    best = Math.max(best, run);\n  }\n  return best;\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: "One pass, with two number variables."
    },
    {
      type: "spot_bug",
      prompt: "This loop reads one step past the end. Tap the bad line, then fix it.",
      lines: ["function lastValue(nums) {", "  let last = null;", "  for (let i = 0; i <= nums.length; i++) {", "    last = nums[i];", "  }", "  return last;", "}"],
      bugLine: 2,
      fix: "for (let i = 0; i < nums.length; i++) {",
      check: { fn: "lastValue", tests: [{ args: [[1, 2, 3]], expected: 3 }, { args: [[9]], expected: 9 }, { args: [[]], expected: null }] },
      explanation: "Valid indexes stop at length - 1, so the condition must be i < nums.length."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to count how many values are above a limit.",
      lines: ["function countAbove(nums, limit) {", "  let count = 0;", "  for (const x of nums) {", "    if (x > limit) count++;", "  }", "  return count;", "}"],
      check: { fn: "countAbove", tests: [{ args: [[1, 5, 9], 4], expected: 2 }, { args: [[], 1], expected: 0 }, { args: [[2], 2], expected: 0 }] },
      explanation: "Set up the counter, walk the array, then return after the loop."
    },
    {
      type: "fill_blank",
      prompt: "Reset the run whenever the bit is not 1.",
      code: "function longestOnes(bits) {\n  let run = 0, best = 0;\n  for (const b of bits) {\n    if (b === 1) run++;\n    else ___\n    best = Math.max(best, run);\n  }\n  return best;\n}",
      solution: "run = 0;",
      check: { fn: "longestOnes", tests: [{ args: [[1, 1, 0, 1]], expected: 2 }, { args: [[0]], expected: 0 }, { args: [[1, 0, 1, 1, 1]], expected: 3 }] },
      explanation: "A zero breaks the run, so its length goes back to 0."
    }
  ]),
  lesson("u2-l2", "Prefix sums", "Answer range questions instantly.", [
    {
      type: "concept",
      title: "Save totals as you go",
      body: "A prefix sum stores the total of everything up to each position. After one O(n) pass, the sum of any range is just one subtraction.",
      frames: runningFrames([3, 1, 4, 2]),
      explanation: "Spend a little memory once to make every later query O(1)."
    },
    {
      type: "trace",
      prompt: "prefix[i] is the sum of the first i numbers. What does this print?",
      code: "const nums = [3, 1, 4];\nconst prefix = [0];\nfor (const x of nums) {\n  prefix.push(prefix[prefix.length - 1] + x);\n}\nconsole.log(prefix[3]);",
      steps: [
        { line: 2, note: "prefix = [0]" },
        { line: 4, note: "prefix = [0, 3]" },
        { line: 4, note: "prefix = [0, 3, 4]" },
        { line: 4, note: "prefix = [0, 3, 4, 8]" },
        { line: 6, note: "Read index 3" }
      ],
      options: ["4", "7", "8", "3"],
      answer: 2,
      explanation: "prefix[3] holds 3 + 1 + 4 = 8."
    },
    {
      type: "trace",
      prompt: "Using prefix = [0, 3, 4, 8, 10], what is the sum of indexes 1 to 3 in nums?",
      code: "const prefix = [0, 3, 4, 8, 10];\nconst l = 1, r = 3;\nconsole.log(prefix[r + 1] - prefix[l]);",
      steps: [
        { line: 3, note: "prefix[4] = 10 is the sum of everything up to index 3" },
        { line: 3, note: "prefix[1] = 3 is everything before index 1" },
        { line: 3, note: "10 - 3" }
      ],
      options: ["5", "7", "8", "10"],
      answer: 1,
      explanation: "Subtract what comes before the range: 10 - 3 = 7."
    },
    {
      type: "complexity",
      prompt: "Building a prefix array: what are the time and extra space?",
      code: "function build(nums) {\n  const prefix = [0];\n  for (const x of nums) {\n    prefix.push(prefix[prefix.length - 1] + x);\n  }\n  return prefix;\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: "One pass, and the new array has n + 1 entries."
    },
    {
      type: "complexity",
      prompt: "Once prefix is built, how long does one range query take?",
      code: "function rangeSum(prefix, l, r) {\n  return prefix[r + 1] - prefix[l];\n}",
      timeOptions: COMPLEXITY,
      time: 0,
      spaceOptions: SPACE,
      space: 0,
      explanation: "It is two lookups and a subtraction, whatever the range size."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to build the prefix array.",
      lines: ["function buildPrefix(nums) {", "  const prefix = [0];", "  for (const x of nums) {", "    prefix.push(prefix[prefix.length - 1] + x);", "  }", "  return prefix;", "}"],
      check: { fn: "buildPrefix", tests: [{ args: [[3, 1, 4]], expected: [0, 3, 4, 8] }, { args: [[]], expected: [0] }, { args: [[5]], expected: [0, 5] }] },
      explanation: "Each new entry is the previous total plus the current number."
    },
    {
      type: "fill_blank",
      prompt: "Return the sum from index l to r, using the prefix array.",
      code: "function rangeTotal(nums, l, r) {\n  const prefix = [0];\n  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);\n  return ___;\n}",
      solution: "prefix[r + 1] - prefix[l]",
      check: { fn: "rangeTotal", tests: [{ args: [[3, 1, 4, 2], 1, 3], expected: 7 }, { args: [[3, 1], 0, 0], expected: 3 }, { args: [[3, 1, 4], 0, 2], expected: 8 }] },
      explanation: "prefix[r + 1] includes index r, and prefix[l] removes everything before l."
    }
  ]),
  lesson("u2-l3", "In-place updates", "Change an array without making a copy.", [
    {
      type: "concept",
      title: "Work inside the array",
      body: "Copying costs O(n) extra memory. Often you can overwrite the same array instead, using a write index that marks where the next kept value goes.",
      frames: [
        { cells: ["0", "1", "0", "3"], active: [1], note: "Read 1. Write it at index 0" },
        { cells: ["1", "1", "0", "3"], active: [3], done: [0], note: "Read 3. Write it at index 1" },
        { cells: ["1", "3", "0", "3"], done: [0, 1], note: "Everything kept is now at the front" },
        { cells: ["1", "3", "0", "0"], done: [0, 1, 2, 3], note: "Fill the rest with zeros" }
      ],
      explanation: "Read everything, and write only what you keep."
    },
    {
      type: "trace",
      prompt: "A swap needs a temporary variable. What does this print?",
      code: "const a = [1, 2];\nconst temp = a[0];\na[0] = a[1];\na[1] = temp;\nconsole.log(a[0]);",
      steps: [
        { line: 2, note: "temp saves 1" },
        { line: 3, note: "a becomes [2, 2]" },
        { line: 4, note: "a becomes [2, 1]" },
        { line: 5, note: "Read a[0]" }
      ],
      options: ["1", "2", "0", "3"],
      answer: 1,
      explanation: "After the swap, a is [2, 1]."
    },
    {
      type: "visual_sort",
      prompt: "Move zeros to the end and keep the other numbers in order. Drag the numbers into the final order.",
      items: [0, 4, 0, 5, 2],
      target: [4, 5, 2, 0, 0],
      explanation: "The non-zero values keep their relative order: 4, 5, 2."
    },
    {
      type: "complexity",
      prompt: "This keeps only even numbers, in place. What are the time and extra space?",
      code: "function keepEvens(nums) {\n  let write = 0;\n  for (const x of nums) {\n    if (x % 2 === 0) nums[write++] = x;\n  }\n  nums.length = write;\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: "One pass, using only a write index."
    },
    {
      type: "spot_bug",
      prompt: "This swap loses a value. Tap the bad line, then fix it.",
      lines: ["function swapEnds(nums) {", "  const last = nums.length - 1;", "  const temp = nums[0];", "  nums[0] = nums[last];", "  nums[last] = nums[0];", "  return nums;", "}"],
      bugLine: 4,
      fix: "nums[last] = temp;",
      check: { fn: "swapEnds", tests: [{ args: [[1, 2, 3]], expected: [3, 2, 1] }, { args: [[4, 5]], expected: [5, 4] }, { args: [[7]], expected: [7] }] },
      explanation: "nums[0] was already overwritten, so use the saved temp value."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to keep only positive numbers at the front, and return how many.",
      lines: ["function keepPositive(nums) {", "  let write = 0;", "  for (const x of nums) {", "    if (x > 0) {", "      nums[write] = x;", "      write += 1;", "    }", "  }", "  return write;", "}"],
      check: { fn: "keepPositive", tests: [{ args: [[1, -2, 3]], expected: 2 }, { args: [[-1]], expected: 0 }, { args: [[4, 5]], expected: 2 }] },
      explanation: "Write the value first, then move the write index forward."
    },
    {
      type: "fill_blank",
      prompt: "Write each kept value at the write index, then move it forward.",
      code: "function removeValue(nums, val) {\n  let write = 0;\n  for (const x of nums) {\n    if (x !== val) {\n      ___\n    }\n  }\n  return write;\n}",
      solution: "nums[write++] = x;",
      check: { fn: "removeValue", tests: [{ args: [[3, 2, 2, 3], 3], expected: 2 }, { args: [[1], 1], expected: 0 }, { args: [[1, 2], 5], expected: 2 }] },
      explanation: "nums[write++] = x stores the value and advances the index in one step."
    }
  ]),
  lesson("u2-l4", "Strings", "Treat text as an array of characters.", [
    {
      type: "concept",
      title: "A string is a row of characters",
      body: "You can read a string by index, just like an array. In JavaScript and Python, strings cannot be changed in place, so building a new one has a cost. Character arrays can be edited directly.",
      frames: scanFrames(["c", "o", "d", "e"], (value, index) => `s[${index}] is "${value}"`),
      explanation: "Index, length and loops work on strings too."
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: 'const s = "code";\nlet out = "";\nfor (let i = s.length - 1; i >= 0; i--) {\n  out += s[i];\n}\nconsole.log(out);',
      steps: [
        { line: 3, note: "Start at the last index, 3" },
        { line: 4, note: "out grows: e, ed, edo" },
        { line: 4, note: "Finally: edoc" },
        { line: 6, note: "Time to print" }
      ],
      options: ["code", "edoc", "cdoe", "ocde"],
      answer: 1,
      explanation: "Reading from the last index to the first reverses the text."
    },
    {
      type: "concept",
      title: "Two pointers from both ends",
      body: "To reverse in place, put one pointer at the start and one at the end. Swap them, move both inward, and stop when they meet.",
      frames: [
        { cells: ["h", "e", "l", "l", "o"], active: [0, 4], note: "Swap h and o" },
        { cells: ["o", "e", "l", "l", "h"], active: [1, 3], done: [0, 4], note: "Swap e and l" },
        { cells: ["o", "l", "l", "e", "h"], active: [2], done: [0, 1, 3, 4], note: "The pointers meet, so stop" }
      ],
      explanation: "n / 2 swaps reverse the whole array with O(1) extra space."
    },
    {
      type: "visual_sort",
      prompt: "Reverse this list by swapping from both ends. Drag the numbers into their final order.",
      items: [1, 2, 3, 4],
      target: [4, 3, 2, 1],
      explanation: "Swap the outer pair, then the inner pair."
    },
    {
      type: "complexity",
      prompt: "Two pointers reverse an array in place. What are the time and extra space?",
      code: "function reverse(chars) {\n  let l = 0, r = chars.length - 1;\n  while (l < r) {\n    [chars[l], chars[r]] = [chars[r], chars[l]];\n    l++; r--;\n  }\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: "About n / 2 swaps is O(n), and only two indexes are stored."
    },
    {
      type: "spot_bug",
      prompt: "This palindrome check never moves inward properly. Tap the bad line, then fix it.",
      lines: ["function isPalindrome(s) {", "  let l = 0, r = s.length - 1;", "  while (l < r) {", "    if (s[l] !== s[r]) return false;", "    l++;", "    r++;", "  }", "  return true;", "}"],
      bugLine: 5,
      fix: "r--;",
      check: { fn: "isPalindrome", tests: [{ args: ["level"], expected: true }, { args: ["ab"], expected: false }, { args: ["abca"], expected: false }, { args: [""], expected: true }] },
      explanation: "The right pointer must move left, towards the middle."
    },
    {
      type: "fill_blank",
      prompt: "Continue the loop only while the pointers have not met.",
      code: "function reverseChars(chars) {\n  let l = 0, r = chars.length - 1;\n  while (___) {\n    const t = chars[l];\n    chars[l] = chars[r];\n    chars[r] = t;\n    l++;\n    r--;\n  }\n  return chars;\n}",
      solution: "l < r",
      check: { fn: "reverseChars", tests: [{ args: [["a", "b", "c"]], expected: ["c", "b", "a"] }, { args: [["x"]], expected: ["x"] }, { args: [["a", "b"]], expected: ["b", "a"] }] },
      explanation: "When l reaches r, every pair has been swapped."
    }
  ])
];
var prefixAnswers = (nums, queries) => {
  const prefix = [0];
  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);
  return queries.map(([l, r]) => prefix[r + 1] - prefix[l]);
};
var unit2Problems = [
  {
    id: "max-consecutive-ones",
    title: "Longest Run of Ones",
    difficulty: "easy",
    unit: 2,
    tags: ["array", "traversal"],
    statement: "Given an array nums containing only 0 and 1, return the length of the longest unbroken run of 1s.",
    constraints: ["1 \u2264 nums.length \u2264 100,000", "nums[i] is 0 or 1"],
    examples: [
      { args: [[1, 1, 0, 1, 1, 1]], output: 3 },
      { args: [[0, 0]], output: 0 }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "maxConsecutiveOnes", python: "max_consecutive_ones" },
    starter: {
      javascript: "function maxConsecutiveOnes(nums) {\n  // Return the longest run of 1s\n}\n",
      python: "def max_consecutive_ones(nums):\n    # Return the longest run of 1s\n    pass\n"
    },
    reference: {
      javascript: "function maxConsecutiveOnes(nums) {\n  let run = 0;\n  let best = 0;\n  for (const x of nums) {\n    run = x === 1 ? run + 1 : 0;\n    best = Math.max(best, run);\n  }\n  return best;\n}\n",
      python: "def max_consecutive_ones(nums):\n    run = best = 0\n    for x in nums:\n        run = run + 1 if x == 1 else 0\n        best = max(best, run)\n    return best\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 1, 0, 1, 1, 1]], expected: 3 },
      { args: [[0, 0]], expected: 0 },
      { args: [[1]], expected: 1 }
    ],
    hiddenTests: [
      { args: [[1, 0, 1]], expected: 1 },
      { args: [[1, 1, 1, 0]], expected: 3 },
      { args: [[0, 1, 1]], expected: 2 }
    ],
    largeInputs: () => [[seededInts(1e5, 0, 1, 81)], [new Array(1e5).fill(1)]],
    solve: (nums) => {
      let run = 0;
      let best = 0;
      for (const x of nums) {
        run = x === 1 ? run + 1 : 0;
        best = Math.max(best, run);
      }
      return best;
    },
    hints: [
      "What should happen to your count when you hit a 0?",
      "Keep the current run and the best run. A 0 resets the current run.",
      "run = run + 1 if x is 1, else 0\nbest = max(best, run)"
    ],
    editorial: {
      approach: "Walk the array keeping the current run length, and remember the longest one seen.",
      time: "O(n)",
      space: "O(1)",
      why: "Update best on every step, so a run that reaches the end of the array is still counted."
    }
  },
  {
    id: "range-sum",
    title: "Range Sum Queries",
    difficulty: "medium",
    unit: 2,
    tags: ["array", "prefix sum"],
    statement: "Given an array nums and a list of queries [l, r], return an array with the sum of nums[l] through nums[r], inclusive, for each query.\n\nAdding up each range separately is too slow for the largest tests.",
    constraints: ["1 \u2264 nums.length, queries.length \u2264 50,000", "-10,000 \u2264 nums[i] \u2264 10,000", "0 \u2264 l \u2264 r < nums.length"],
    examples: [
      { args: [[3, 1, 4, 2], [[1, 3], [0, 0]]], output: [7, 3], explanation: "1 + 4 + 2 = 7, and the second range is just 3." },
      { args: [[5, -2], [[0, 1]]], output: [3] }
    ],
    params: [{ name: "nums", type: "int[]" }, { name: "queries", type: "int[][]" }],
    fn: { javascript: "rangeSums", python: "range_sums" },
    starter: {
      javascript: "function rangeSums(nums, queries) {\n  // Return one sum per query\n}\n",
      python: "def range_sums(nums, queries):\n    # Return one sum per query\n    pass\n"
    },
    reference: {
      javascript: "function rangeSums(nums, queries) {\n  const prefix = [0];\n  for (const x of nums) prefix.push(prefix[prefix.length - 1] + x);\n  return queries.map(([l, r]) => prefix[r + 1] - prefix[l]);\n}\n",
      python: "def range_sums(nums, queries):\n    prefix = [0]\n    for x in nums:\n        prefix.append(prefix[-1] + x)\n    return [prefix[r + 1] - prefix[l] for l, r in queries]\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[3, 1, 4, 2], [[1, 3], [0, 0]]], expected: [7, 3] },
      { args: [[5, -2], [[0, 1]]], expected: [3] }
    ],
    hiddenTests: [
      { args: [[7], [[0, 0]]], expected: [7] },
      { args: [[1, 2, 3], [[0, 2], [1, 1], [2, 2]]], expected: [6, 2, 3] },
      { args: [[-1, -2, -3], [[0, 1], [1, 2]]], expected: [-3, -5] }
    ],
    largeInputs: () => {
      const nums = seededInts(5e4, -1e4, 1e4, 91);
      const queries = seededInts(5e4, 0, 999, 92).map((offset) => [offset, 49999 - offset]);
      return [[nums, queries]];
    },
    solve: prefixAnswers,
    hints: [
      "Many queries repeat the same additions. Can you save work up front?",
      "Build a prefix array where prefix[i] is the sum of the first i numbers.",
      "prefix = [0]; for x: push(last + x)\nanswer = prefix[r + 1] - prefix[l]"
    ],
    editorial: {
      approach: "Build prefix sums once, then answer each query with one subtraction.",
      time: "O(n + q)",
      space: "O(n)",
      why: "Summing each range separately is O(n \xD7 q), up to 2.5 billion steps here. Prefix sums trade a little memory for instant queries."
    }
  },
  {
    id: "move-zeroes",
    title: "Move Zeros",
    difficulty: "medium",
    unit: 2,
    tags: ["array", "in-place"],
    statement: "Given an array nums, move every 0 to the end while keeping the other values in the same order.\n\nChange nums in place. You do not need to return anything.",
    constraints: ["1 \u2264 nums.length \u2264 100,000", "-1,000,000 \u2264 nums[i] \u2264 1,000,000"],
    examples: [
      { args: [[0, 1, 0, 3, 12]], output: [1, 3, 12, 0, 0] },
      { args: [[0]], output: [0] }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "moveZeroes", python: "move_zeroes" },
    outArg: 0,
    starter: {
      javascript: "function moveZeroes(nums) {\n  // Change nums in place\n}\n",
      python: "def move_zeroes(nums):\n    # Change nums in place\n    pass\n"
    },
    reference: {
      javascript: "function moveZeroes(nums) {\n  let write = 0;\n  for (const x of nums) {\n    if (x !== 0) nums[write++] = x;\n  }\n  while (write < nums.length) nums[write++] = 0;\n}\n",
      python: "def move_zeroes(nums):\n    write = 0\n    for x in nums:\n        if x != 0:\n            nums[write] = x\n            write += 1\n    for i in range(write, len(nums)):\n        nums[i] = 0\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
      { args: [[0]], expected: [0] },
      { args: [[1, 2]], expected: [1, 2] }
    ],
    hiddenTests: [
      { args: [[0, 0, 1]], expected: [1, 0, 0] },
      { args: [[1, 0, 2, 0, 3]], expected: [1, 2, 3, 0, 0] },
      { args: [[-1, 0, -2]], expected: [-1, -2, 0] }
    ],
    largeInputs: () => [[seededInts(1e5, -1, 1, 101)]],
    solve: (nums) => [...nums.filter((x) => x !== 0), ...nums.filter((x) => x === 0)],
    hints: [
      "You can overwrite the front of the array as you read it.",
      "Keep a write index for the next non-zero value. Fill the remaining positions with 0.",
      "write = 0\nfor x: if x != 0: nums[write] = x; write += 1\nfill from write to the end with 0"
    ],
    editorial: {
      approach: "Copy non-zero values forward with a write index, then fill the rest with zeros.",
      time: "O(n)",
      space: "O(1)",
      why: "Removing and appending zeros one by one shifts the array each time, which is O(n\xB2)."
    }
  },
  {
    id: "running-sum",
    title: "Running Sum",
    difficulty: "easy",
    unit: 2,
    tags: ["array", "prefix sum"],
    statement: "Given an array nums, return a new array where each position holds the sum of nums from the start up to that position.",
    constraints: ["1 \u2264 nums.length \u2264 100,000", "-10,000 \u2264 nums[i] \u2264 10,000"],
    examples: [
      { args: [[1, 2, 3, 4]], output: [1, 3, 6, 10] },
      { args: [[3, -1]], output: [3, 2] }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "runningSum", python: "running_sum" },
    starter: {
      javascript: "function runningSum(nums) {\n  // Return the running totals\n}\n",
      python: "def running_sum(nums):\n    # Return the running totals\n    pass\n"
    },
    reference: {
      javascript: "function runningSum(nums) {\n  const out = [];\n  let total = 0;\n  for (const x of nums) {\n    total += x;\n    out.push(total);\n  }\n  return out;\n}\n",
      python: "def running_sum(nums):\n    out = []\n    total = 0\n    for x in nums:\n        total += x\n        out.append(total)\n    return out\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 2, 3, 4]], expected: [1, 3, 6, 10] },
      { args: [[3, -1]], expected: [3, 2] },
      { args: [[5]], expected: [5] }
    ],
    hiddenTests: [
      { args: [[0, 0]], expected: [0, 0] },
      { args: [[-1, -1, -1]], expected: [-1, -2, -3] },
      { args: [[10, -10, 10]], expected: [10, 0, 10] }
    ],
    largeInputs: () => [[seededInts(1e5, -1e4, 1e4, 111)]],
    solve: (nums) => {
      let total = 0;
      return nums.map((x) => total += x);
    },
    visualise: (nums) => runningFrames(nums),
    hints: [
      "Do you need to add everything again at each position?",
      "Keep one running total and add the current number to it.",
      "total = 0\nfor x: total += x; push total"
    ],
    editorial: {
      approach: "Carry a running total and record it after each number.",
      time: "O(n)",
      space: "O(n) for the output",
      why: "Re-adding from the start at each index would be O(n\xB2). Each answer is just the previous answer plus one number."
    }
  },
  {
    id: "reverse-string",
    title: "Reverse a String",
    difficulty: "easy",
    unit: 2,
    tags: ["string", "two pointers"],
    statement: "Given an array of characters chars, reverse it in place. You do not need to return anything.",
    constraints: ["1 \u2264 chars.length \u2264 100,000", "chars[i] is a printable ASCII character"],
    examples: [
      { args: [["h", "e", "l", "l", "o"]], output: ["o", "l", "l", "e", "h"] },
      { args: [["a", "b"]], output: ["b", "a"] }
    ],
    params: [{ name: "chars", type: "string[]" }],
    fn: { javascript: "reverseString", python: "reverse_string" },
    outArg: 0,
    starter: {
      javascript: "function reverseString(chars) {\n  // Reverse chars in place\n}\n",
      python: "def reverse_string(chars):\n    # Reverse chars in place\n    pass\n"
    },
    reference: {
      javascript: "function reverseString(chars) {\n  let l = 0;\n  let r = chars.length - 1;\n  while (l < r) {\n    [chars[l], chars[r]] = [chars[r], chars[l]];\n    l++;\n    r--;\n  }\n}\n",
      python: "def reverse_string(chars):\n    l, r = 0, len(chars) - 1\n    while l < r:\n        chars[l], chars[r] = chars[r], chars[l]\n        l += 1\n        r -= 1\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [["h", "e", "l", "l", "o"]], expected: ["o", "l", "l", "e", "h"] },
      { args: [["a", "b"]], expected: ["b", "a"] },
      { args: [["z"]], expected: ["z"] }
    ],
    hiddenTests: [
      { args: [["a", "b", "c"]], expected: ["c", "b", "a"] },
      { args: [["1", " ", "2", "!"]], expected: ["!", "2", " ", "1"] },
      { args: [["x", "x"]], expected: ["x", "x"] }
    ],
    largeInputs: () => [[seededLetters(1e5, 121).split("")]],
    solve: (chars) => [...chars].reverse(),
    hints: [
      "Which two characters should trade places first?",
      "Use two pointers at the ends. Swap, then move both inward.",
      "l = 0, r = last\nwhile l < r: swap; l += 1; r -= 1"
    ],
    editorial: {
      approach: "Swap the outermost pair and move both pointers inward until they meet.",
      time: "O(n)",
      space: "O(1)",
      why: "Each swap fixes two positions, so n / 2 swaps are enough and no second array is needed."
    }
  },
  {
    id: "trapping-rain",
    title: "Legendary: Trapped Rainwater",
    difficulty: "hard",
    unit: 2,
    tags: ["array", "two pointers"],
    statement: "Each number in height is the height of a wall of width 1. After rain, water collects between the walls. Return how many units of water are trapped.",
    constraints: ["1 \u2264 height.length \u2264 100,000", "0 \u2264 height[i] \u2264 10,000"],
    examples: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], output: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], output: 9 }
    ],
    params: [{ name: "height", type: "int[]" }],
    fn: { javascript: "trap", python: "trap" },
    starter: {
      javascript: "function trap(height) {\n  // Return the units of trapped water\n}\n",
      python: "def trap(height):\n    # Return the units of trapped water\n    pass\n"
    },
    reference: {
      javascript: "function trap(height) {\n  let l = 0, r = height.length - 1;\n  let leftMax = 0, rightMax = 0, water = 0;\n  while (l < r) {\n    if (height[l] < height[r]) {\n      leftMax = Math.max(leftMax, height[l]);\n      water += leftMax - height[l];\n      l++;\n    } else {\n      rightMax = Math.max(rightMax, height[r]);\n      water += rightMax - height[r];\n      r--;\n    }\n  }\n  return water;\n}\n",
      python: "def trap(height):\n    l, r = 0, len(height) - 1\n    left_max = right_max = water = 0\n    while l < r:\n        if height[l] < height[r]:\n            left_max = max(left_max, height[l])\n            water += left_max - height[l]\n            l += 1\n        else:\n            right_max = max(right_max, height[r])\n            water += right_max - height[r]\n            r -= 1\n    return water\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[1]], expected: 0 }
    ],
    hiddenTests: [
      { args: [[3, 0, 3]], expected: 3 },
      { args: [[1, 2, 3]], expected: 0 },
      { args: [[3, 2, 1]], expected: 0 },
      { args: [[2, 0, 2, 0, 2]], expected: 4 }
    ],
    largeInputs: () => [[seededInts(1e5, 0, 1e4, 131)]],
    solve: (height) => {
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
      "How high can water rise above one wall? It depends on the tallest walls on each side.",
      "Water at i is min(tallest left, tallest right) - height[i]. Two pointers can track both without extra arrays.",
      "while l < r:\n  move the side with the shorter wall\n  update that side max\n  add max - height"
    ],
    editorial: {
      approach: "Move two pointers inward from the shorter side. That side\u2019s maximum is the limit on its water level.",
      time: "O(n)",
      space: "O(1)",
      why: "If the left wall is shorter, a taller wall exists on the right, so the left maximum alone decides the water there."
    }
  }
];

// src/data/dsa/unit-3.ts
var twoSumFrames = (nums, target) => {
  const seen = /* @__PURE__ */ new Map();
  const frames = [];
  const table = () => [...seen].map(([value, index]) => ({ label: String(value), value: `index ${index}` }));
  for (let i = 0; i < nums.length; i += 1) {
    const need = target - nums[i];
    if (seen.has(need)) {
      frames.push({ cells: nums.map(String), active: [seen.get(need), i], note: `Need ${need}, and it is in the map. Answer: [${seen.get(need)}, ${i}]`, table: table() });
      return frames;
    }
    frames.push({ cells: nums.map(String), active: [i], note: `At ${nums[i]}, we need ${need}. Not seen yet, so remember ${nums[i]}.`, table: table() });
    seen.set(nums[i], i);
  }
  return frames;
};
var anagramFrames = (s, t) => {
  const counts = /* @__PURE__ */ new Map();
  const frames = [];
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
var seenFrames = (nums) => {
  const seen = /* @__PURE__ */ new Set();
  const frames = [];
  for (let i = 0; i < nums.length; i += 1) {
    const repeat = seen.has(nums[i]);
    seen.add(nums[i]);
    frames.push({
      cells: nums.map(String),
      active: [i],
      note: repeat ? `${nums[i]} is already in the set, so there is a duplicate.` : `${nums[i]} is new. Add it to the set.`,
      table: [{ label: "Set", value: `{${[...seen].join(", ")}}` }]
    });
    if (repeat) break;
  }
  return frames;
};
var unit3Lessons = [
  lesson("u3-l1", "Hash maps", "Look up anything in one step.", [
    {
      type: "concept",
      title: "A map remembers by key",
      body: "A hash map stores key and value pairs. Finding a value by its key takes about one step, however many entries there are. It works like a phone contact list: you search by name, not by scrolling.",
      frames: [
        { cells: ["asha", "ravi", "meena"], active: [0], note: "Store asha \u2192 90", table: [{ label: "asha", value: "90" }] },
        { cells: ["asha", "ravi", "meena"], active: [1], note: "Store ravi \u2192 75", table: [{ label: "asha", value: "90" }, { label: "ravi", value: "75" }] },
        { cells: ["asha", "ravi", "meena"], active: [1], note: "Look up ravi directly: 75", table: [{ label: "asha", value: "90" }, { label: "ravi", value: "75" }] }
      ],
      explanation: "Maps trade some memory for very fast lookups."
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: 'const marks = new Map();\nmarks.set("asha", 90);\nmarks.set("ravi", 75);\nmarks.set("asha", 95);\nconsole.log(marks.get("asha"));',
      steps: [
        { line: 2, note: "asha \u2192 90" },
        { line: 3, note: "ravi \u2192 75" },
        { line: 4, note: "Setting the same key replaces its value" },
        { line: 5, note: "Read asha" }
      ],
      options: ["90", "75", "95", "undefined"],
      answer: 2,
      explanation: "Each key holds one value, so the second set replaces 90 with 95."
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: "const m = new Map();\nm.set(7, 0);\nconsole.log(m.has(9));",
      steps: [
        { line: 2, note: "The key 7 is stored" },
        { line: 3, note: "Is the key 9 stored?" }
      ],
      options: ["true", "false", "0", "7"],
      answer: 1,
      explanation: "Only the key 7 exists. has checks keys, not values."
    },
    {
      type: "complexity",
      prompt: "This stores every value and its index. What are its time and extra space?",
      code: "function indexMap(nums) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    map.set(nums[i], i);\n  }\n  return map;\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: "n inserts at about O(1) each is O(n) time, and the map can hold n entries."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to return the last index of target, or -1, using a map.",
      lines: ["function lastIndex(nums, target) {", "  const map = new Map();", "  for (let i = 0; i < nums.length; i++) {", "    map.set(nums[i], i);", "  }", "  return map.has(target) ? map.get(target) : -1;", "}"],
      check: { fn: "lastIndex", tests: [{ args: [[4, 7, 4], 4], expected: 2 }, { args: [[1], 5], expected: -1 }, { args: [[], 1], expected: -1 }] },
      explanation: "Later indexes replace earlier ones, so the map ends with the last position."
    },
    {
      type: "spot_bug",
      prompt: "This should return the stored score, or 0 for an unknown name. Tap the bad line, then fix it.",
      lines: ["function scoreOf(names, scores, who) {", "  const map = new Map();", "  for (let i = 0; i < names.length; i++) {", "    map.set(scores[i], names[i]);", "  }", "  return map.has(who) ? map.get(who) : 0;", "}"],
      bugLine: 3,
      fix: "map.set(names[i], scores[i]);",
      check: { fn: "scoreOf", tests: [{ args: [["a", "b"], [5, 7], "b"], expected: 7 }, { args: [["a"], [5], "z"], expected: 0 }] },
      explanation: "The key is what you search by, so the name must come first."
    },
    {
      type: "fill_blank",
      prompt: "Store each word with its length.",
      code: "function lengthOf(words, word) {\n  const map = new Map();\n  for (const w of words) {\n    ___\n  }\n  return map.get(word);\n}",
      solution: "map.set(w, w.length);",
      check: { fn: "lengthOf", tests: [{ args: [["hi", "code"], "code"], expected: 4 }, { args: [["a"], "a"], expected: 1 }] },
      explanation: "map.set(key, value) stores the pair for a later O(1) lookup."
    }
  ]),
  lesson("u3-l2", "Sets", 'Answer "have I seen this?" instantly.', [
    {
      type: "concept",
      title: "A set holds unique values",
      body: "A set is like a map with only keys. It ignores duplicates, and checking whether a value is inside takes about one step.",
      frames: [
        { cells: ["3", "1", "3"], active: [0], note: "Add 3", table: [{ label: "Set", value: "{3}" }] },
        { cells: ["3", "1", "3"], active: [1], note: "Add 1", table: [{ label: "Set", value: "{3, 1}" }] },
        { cells: ["3", "1", "3"], active: [2], note: "3 is already there, so nothing changes", table: [{ label: "Set", value: "{3, 1}" }] }
      ],
      explanation: 'Use a set whenever the question is "have I seen this before?"'
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: "const s = new Set([1, 2, 2, 3, 3, 3]);\nconsole.log(s.size);",
      steps: [
        { line: 1, note: "Duplicates are ignored, leaving 1, 2 and 3" },
        { line: 2, note: "Read the size" }
      ],
      options: ["6", "3", "2", "1"],
      answer: 1,
      explanation: "Only three distinct values remain."
    },
    {
      type: "complexity",
      prompt: "Searching an array with includes inside a loop: what are the time and extra space?",
      code: "function hasDuplicate(nums) {\n  const seen = [];\n  for (const x of nums) {\n    if (seen.includes(x)) return true;\n    seen.push(x);\n  }\n  return false;\n}",
      timeOptions: COMPLEXITY,
      time: 3,
      spaceOptions: SPACE,
      space: 1,
      explanation: "includes scans the array, so it is O(n) inside an O(n) loop. That makes O(n\xB2)."
    },
    {
      type: "complexity",
      prompt: "Now with a Set: what are the time and extra space?",
      code: "function hasDuplicate(nums) {\n  const seen = new Set();\n  for (const x of nums) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: "has and add are about O(1), so one pass is O(n)."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to count the distinct values.",
      lines: ["function countDistinct(nums) {", "  const seen = new Set();", "  for (const x of nums) {", "    seen.add(x);", "  }", "  return seen.size;", "}"],
      check: { fn: "countDistinct", tests: [{ args: [[1, 1, 2]], expected: 2 }, { args: [[]], expected: 0 }, { args: [[5, 6, 7]], expected: 3 }] },
      explanation: "Adding everything to a set removes duplicates automatically."
    },
    {
      type: "spot_bug",
      prompt: "This should return the first repeated value, or -1. Tap the bad line, then fix it.",
      lines: ["function firstRepeat(nums) {", "  const seen = new Set();", "  for (const x of nums) {", "    if (!seen.has(x)) return x;", "    seen.add(x);", "  }", "  return -1;", "}"],
      bugLine: 3,
      fix: "if (seen.has(x)) return x;",
      check: { fn: "firstRepeat", tests: [{ args: [[1, 2, 1]], expected: 1 }, { args: [[1, 2, 3]], expected: -1 }, { args: [[4, 4]], expected: 4 }] },
      explanation: "A repeat is a value that is already in the set, so the ! makes the check backwards."
    },
    {
      type: "fill_blank",
      prompt: "Return true if the value was already seen.",
      code: "function hasRepeat(nums) {\n  const seen = new Set();\n  for (const x of nums) {\n    if (___) return true;\n    seen.add(x);\n  }\n  return false;\n}",
      solution: "seen.has(x)",
      check: { fn: "hasRepeat", tests: [{ args: [[1, 2, 1]], expected: true }, { args: [[1, 2]], expected: false }, { args: [[]], expected: false }] },
      explanation: "seen.has(x) answers the question in about one step."
    }
  ]),
  lesson("u3-l3", "Frequency counts", "Count how often each thing appears.", [
    {
      type: "concept",
      title: "Count with a map",
      body: "Store each value as a key and how many times it appears as the value. This one pattern solves anagrams, the most common element and first unique character.",
      frames: [
        { cells: ["b", "a", "b"], active: [0], note: "b appears once", table: [{ label: "b", value: "1" }] },
        { cells: ["b", "a", "b"], active: [1], note: "a appears once", table: [{ label: "b", value: "1" }, { label: "a", value: "1" }] },
        { cells: ["b", "a", "b"], active: [2], note: "b goes up to 2", table: [{ label: "b", value: "2" }, { label: "a", value: "1" }] }
      ],
      explanation: "map.set(x, (map.get(x) ?? 0) + 1) is worth memorising."
    },
    {
      type: "trace",
      prompt: "What does this print?",
      code: 'const counts = new Map();\nfor (const c of "banana") {\n  counts.set(c, (counts.get(c) ?? 0) + 1);\n}\nconsole.log(counts.get("a"));',
      steps: [
        { line: 2, note: "Walk through b, a, n, a, n, a" },
        { line: 3, note: "Each letter adds 1 to its own count" },
        { line: 5, note: "Read the count for a" }
      ],
      options: ["1", "2", "3", "6"],
      answer: 2,
      explanation: '"banana" contains the letter a three times.'
    },
    {
      type: "trace",
      prompt: "Which character is the first one that appears only once?",
      code: 'const s = "aabcb";\nconst counts = new Map();\nfor (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);\nlet found = "";\nfor (const c of s) {\n  if (counts.get(c) === 1) { found = c; break; }\n}\nconsole.log(found);',
      steps: [
        { line: 3, note: "Counts: a = 2, b = 2, c = 1" },
        { line: 6, note: "a and b repeat" },
        { line: 6, note: "c appears once" },
        { line: 8, note: "Time to print" }
      ],
      options: ["a", "b", "c", "nothing"],
      answer: 2,
      explanation: "Two passes: count first, then find the first value with a count of 1."
    },
    {
      type: "complexity",
      prompt: "Counting letters of a lowercase word: what are the time and extra space?",
      code: "function letterCounts(s) {\n  const counts = new Array(26).fill(0);\n  for (const c of s) {\n    counts[c.charCodeAt(0) - 97]++;\n  }\n  return counts;\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 0,
      explanation: "The array always has 26 slots, whatever the word length, so the space is O(1)."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to find how many times target appears.",
      lines: ["function countOf(nums, target) {", "  const counts = new Map();", "  for (const x of nums) {", "    counts.set(x, (counts.get(x) ?? 0) + 1);", "  }", "  return counts.get(target) ?? 0;", "}"],
      check: { fn: "countOf", tests: [{ args: [[1, 1, 2], 1], expected: 2 }, { args: [[1], 9], expected: 0 }, { args: [[], 1], expected: 0 }] },
      explanation: "Use ?? 0 for values the map has never seen."
    },
    {
      type: "visual_sort",
      prompt: "Drag the values from most frequent to least frequent. The list holds 2 three times, 5 twice, and 9 once.",
      items: [9, 5, 2],
      target: [2, 5, 9],
      explanation: "A frequency map makes ranking by count easy: 2 (\xD73), 5 (\xD72), 9 (\xD71)."
    },
    {
      type: "fill_blank",
      prompt: "Add one to the count for c, treating a new letter as 0.",
      code: "function countLetter(s, letter) {\n  const counts = new Map();\n  for (const c of s) {\n    ___\n  }\n  return counts.get(letter) ?? 0;\n}",
      solution: "counts.set(c, (counts.get(c) ?? 0) + 1);",
      check: { fn: "countLetter", tests: [{ args: ["banana", "a"], expected: 3 }, { args: ["abc", "z"], expected: 0 }, { args: ["zz", "z"], expected: 2 }] },
      explanation: "Read the old count, add one, and store it back."
    }
  ]),
  lesson("u3-l4", "The complement trick", "Turn a pair search into one pass.", [
    {
      type: "concept",
      title: "Ask what you still need",
      body: "To find two numbers that add up to a target, stand on one number and ask: what partner do I need? That is target minus this number. If a map already holds it, you are done.",
      frames: twoSumFrames([2, 7, 11, 15], 9),
      explanation: 'The complement turns "search all pairs" into "look up one value".'
    },
    {
      type: "trace",
      prompt: "target is 10 and the current number is 3. What is the complement?",
      code: "const target = 10;\nconst x = 3;\nconsole.log(target - x);",
      steps: [
        { line: 3, note: "Which number adds to 3 to make 10?" }
      ],
      options: ["3", "7", "10", "13"],
      answer: 1,
      explanation: "3 + 7 = 10."
    },
    {
      type: "trace",
      prompt: "Trace the map. What does this print?",
      code: "const nums = [3, 5, 4];\nconst target = 9;\nconst seen = new Map();\nlet answer = -1;\nfor (let i = 0; i < nums.length; i++) {\n  if (seen.has(target - nums[i])) answer = seen.get(target - nums[i]);\n  seen.set(nums[i], i);\n}\nconsole.log(answer);",
      steps: [
        { line: 6, note: "At 3, need 6: not found" },
        { line: 7, note: "Remember 3 at index 0" },
        { line: 6, note: "At 5, need 4: not found" },
        { line: 7, note: "Remember 5 at index 1" },
        { line: 6, note: "At 4, need 5: found at index 1" },
        { line: 9, note: "Time to print" }
      ],
      options: ["0", "1", "2", "-1"],
      answer: 1,
      explanation: "5 + 4 = 9, and 5 was stored at index 1."
    },
    {
      type: "complexity",
      prompt: "Checking every pair: what are the time and extra space?",
      code: "function twoSumSlow(nums, target) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === target) return [i, j];\n    }\n  }\n}",
      timeOptions: COMPLEXITY,
      time: 3,
      spaceOptions: SPACE,
      space: 0,
      explanation: "Trying all pairs is O(n\xB2), although it uses no extra memory."
    },
    {
      type: "complexity",
      prompt: "With the complement map: what are the time and extra space?",
      code: "function twoSumFast(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n}",
      timeOptions: COMPLEXITY,
      time: 2,
      spaceOptions: SPACE,
      space: 1,
      explanation: "One pass with O(1) lookups. The map uses O(n) memory to save all that time."
    },
    {
      type: "parsons",
      prompt: "Arrange the lines to check whether any two numbers add up to target.",
      lines: ["function hasPairSum(nums, target) {", "  const seen = new Set();", "  for (const x of nums) {", "    if (seen.has(target - x)) return true;", "    seen.add(x);", "  }", "  return false;", "}"],
      check: { fn: "hasPairSum", tests: [{ args: [[2, 7, 11], 9], expected: true }, { args: [[1, 2], 5], expected: false }, { args: [[3], 6], expected: false }, { args: [[3, 3], 6], expected: true }] },
      explanation: "Check first and add after, so a number cannot pair with itself."
    },
    {
      type: "fill_blank",
      prompt: "Work out the partner this number needs.",
      code: "function pairIndexes(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = ___;\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}",
      solution: "target - nums[i]",
      check: { fn: "pairIndexes", tests: [{ args: [[2, 7, 11], 9], expected: [0, 1] }, { args: [[3, 2, 4], 6], expected: [1, 2] }, { args: [[1], 5], expected: [] }] },
      explanation: "need + nums[i] must equal target, so need = target - nums[i]."
    }
  ])
];
var uniqueIndex = (s) => {
  const counts = /* @__PURE__ */ new Map();
  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);
  for (let i = 0; i < s.length; i += 1) if (counts.get(s[i]) === 1) return i;
  return -1;
};
var groupWords = (words) => {
  const groups = /* @__PURE__ */ new Map();
  for (const word of words) {
    const key = [...word].sort().join("");
    groups.set(key, [...groups.get(key) ?? [], word]);
  }
  return [...groups.values()];
};
var longestRun = (nums) => {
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
var unit3Problems = [
  {
    id: "contains-duplicate",
    title: "Contains Duplicate",
    difficulty: "easy",
    unit: 3,
    tags: ["hash set"],
    statement: "Given an array of integers nums, return true if any value appears at least twice, and false if every value is distinct.",
    constraints: ["1 \u2264 nums.length \u2264 100,000", "-1,000,000,000 \u2264 nums[i] \u2264 1,000,000,000"],
    examples: [
      { args: [[1, 2, 3, 1]], output: true },
      { args: [[1, 2, 3]], output: false }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "containsDuplicate", python: "contains_duplicate" },
    starter: {
      javascript: "function containsDuplicate(nums) {\n  // Return true if any value repeats\n}\n",
      python: "def contains_duplicate(nums):\n    # Return True if any value repeats\n    pass\n"
    },
    reference: {
      javascript: "function containsDuplicate(nums) {\n  const seen = new Set();\n  for (const x of nums) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}\n",
      python: "def contains_duplicate(nums):\n    seen = set()\n    for x in nums:\n        if x in seen:\n            return True\n        seen.add(x)\n    return False\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[1, 2, 3, 1]], expected: true },
      { args: [[1, 2, 3]], expected: false },
      { args: [[7]], expected: false }
    ],
    hiddenTests: [
      { args: [[0, 0]], expected: true },
      { args: [[-1, 1]], expected: false },
      { args: [[5, 4, 3, 2, 1, 5]], expected: true }
    ],
    largeInputs: () => [[seededPermutation(1e5, 141)]],
    solve: (nums) => new Set(nums).size !== nums.length,
    visualise: (nums) => seenFrames(nums),
    hints: [
      "As you read each number, what do you wish you could ask quickly?",
      "Keep a set of the numbers you have already seen.",
      "seen = empty set\nfor x: if x in seen, return true; add x\nreturn false"
    ],
    editorial: {
      approach: "Walk the array with a set of seen values, and stop at the first repeat.",
      time: "O(n)",
      space: "O(n)",
      why: 'Comparing all pairs is O(n\xB2). A set answers "seen before?" in about one step.'
    }
  },
  {
    id: "first-unique",
    title: "First Unique Character",
    difficulty: "easy",
    unit: 3,
    tags: ["hash map", "string"],
    statement: "Given a lowercase string s, return the index of the first character that appears exactly once. If there is none, return -1.",
    constraints: ["1 \u2264 s.length \u2264 100,000", "s contains only lowercase English letters"],
    examples: [
      { args: ["leetcode"], output: 0, explanation: "l appears once and comes first." },
      { args: ["aabb"], output: -1 }
    ],
    params: [{ name: "s", type: "string" }],
    fn: { javascript: "firstUniqueChar", python: "first_unique_char" },
    starter: {
      javascript: "function firstUniqueChar(s) {\n  // Return the index, or -1\n}\n",
      python: "def first_unique_char(s):\n    # Return the index, or -1\n    pass\n"
    },
    reference: {
      javascript: "function firstUniqueChar(s) {\n  const counts = new Map();\n  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);\n  for (let i = 0; i < s.length; i++) {\n    if (counts.get(s[i]) === 1) return i;\n  }\n  return -1;\n}\n",
      python: "def first_unique_char(s):\n    counts = {}\n    for c in s:\n        counts[c] = counts.get(c, 0) + 1\n    for i, c in enumerate(s):\n        if counts[c] == 1:\n            return i\n    return -1\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: ["leetcode"], expected: 0 },
      { args: ["aabb"], expected: -1 },
      { args: ["loveleetcode"], expected: 2 }
    ],
    hiddenTests: [
      { args: ["z"], expected: 0 },
      { args: ["aab"], expected: 2 },
      { args: ["abcabcd"], expected: 6 }
    ],
    largeInputs: () => [[`${seededLetters(99999, 151, 25)}z`]],
    solve: uniqueIndex,
    hints: [
      "You cannot know a character is unique until you have seen the whole string.",
      "Make one pass to count letters, and a second pass to find the first count of 1.",
      "count all letters\nfor i: if count[s[i]] == 1, return i\nreturn -1"
    ],
    editorial: {
      approach: "Count every letter, then scan again in order for the first letter with a count of 1.",
      time: "O(n)",
      space: "O(1), since there are at most 26 letters",
      why: "Two separate passes are still O(n), and the count table cannot grow past the alphabet size."
    }
  },
  {
    id: "group-anagrams",
    title: "Group Anagrams",
    difficulty: "medium",
    unit: 3,
    tags: ["hash map", "string"],
    statement: "Given an array of lowercase words, group the words that are anagrams of each other. Return the groups in any order, with the words inside each group in any order.",
    constraints: ["1 \u2264 words.length \u2264 10,000", "1 \u2264 words[i].length \u2264 10"],
    examples: [
      { args: [["eat", "tea", "tan", "ate", "nat", "bat"]], output: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]] },
      { args: [["a"]], output: [["a"]] }
    ],
    params: [{ name: "words", type: "string[]" }],
    fn: { javascript: "groupAnagrams", python: "group_anagrams" },
    compare: "groups",
    starter: {
      javascript: "function groupAnagrams(words) {\n  // Return an array of groups\n}\n",
      python: "def group_anagrams(words):\n    # Return a list of groups\n    pass\n"
    },
    reference: {
      javascript: 'function groupAnagrams(words) {\n  const groups = new Map();\n  for (const word of words) {\n    const key = [...word].sort().join("");\n    if (!groups.has(key)) groups.set(key, []);\n    groups.get(key).push(word);\n  }\n  return [...groups.values()];\n}\n',
      python: 'def group_anagrams(words):\n    groups = {}\n    for word in words:\n        key = "".join(sorted(word))\n        groups.setdefault(key, []).append(word)\n    return list(groups.values())\n'
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [["eat", "tea", "tan", "ate", "nat", "bat"]], expected: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]] },
      { args: [["a"]], expected: [["a"]] },
      { args: [["ab", "ba", "c"]], expected: [["ab", "ba"], ["c"]] }
    ],
    hiddenTests: [
      { args: [["abc", "def"]], expected: [["abc"], ["def"]] },
      { args: [["aa", "aa"]], expected: [["aa", "aa"]] },
      { args: [["ab", "abb", "bab"]], expected: [["ab"], ["abb", "bab"]] }
    ],
    largeInputs: () => {
      const text = seededLetters(6e4, 161, 6);
      return [[Array.from({ length: 1e4 }, (_, i) => text.slice(i * 6, i * 6 + 6))]];
    },
    solve: groupWords,
    hints: [
      "What do all anagrams of a word have in common?",
      "Sorting the letters gives every anagram the same key.",
      "for word: key = sorted letters\nadd word to groups[key]\nreturn all groups"
    ],
    editorial: {
      approach: "Use the sorted letters as a map key, so all anagrams land in the same group.",
      time: "O(n \xD7 k log k), for n words of length k",
      space: "O(n \xD7 k)",
      why: "Comparing each word with every other would be O(n\xB2). A shared key finds its group in one lookup."
    }
  },
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "easy",
    unit: 3,
    tags: ["hash map", "array"],
    statement: "Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target.\n\nEach input has exactly one solution, and you may not use the same element twice. Return the two indices in any order.",
    constraints: ["2 \u2264 nums.length \u2264 100,000", "-1,000,000,000 \u2264 nums[i] \u2264 1,000,000,000", "Exactly one valid answer exists"],
    examples: [
      { args: [[2, 7, 11, 15], 9], output: [0, 1], explanation: "nums[0] + nums[1] = 2 + 7 = 9" },
      { args: [[3, 2, 4], 6], output: [1, 2] },
      { args: [[3, 3], 6], output: [0, 1] }
    ],
    params: [{ name: "nums", type: "int[]" }, { name: "target", type: "int" }],
    fn: { javascript: "twoSum", python: "two_sum" },
    compare: "sorted",
    starter: {
      javascript: "function twoSum(nums, target) {\n  // Return the two indices\n}\n",
      python: "def two_sum(nums, target):\n    # Return the two indices\n    pass\n"
    },
    reference: {
      javascript: "function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n",
      python: "def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        need = target - x\n        if need in seen:\n            return [seen[need], i]\n        seen[x] = i\n    return []\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] }
    ],
    hiddenTests: [
      { args: [[1, 5], 6], expected: [0, 1] },
      { args: [[-3, 4, 3, 90], 0], expected: [0, 2] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
      { args: [[5, 75, 25], 100], expected: [1, 2] },
      { args: [[1e9, -1e9, 7], 0], expected: [0, 1] }
    ],
    largeInputs: () => {
      const nums = Array.from({ length: 99998 }, (_, i) => (i + 1) * 2);
      return [[[...nums, 1000001, 1000003], 2000004]];
    },
    solve: (nums, target) => {
      const seen = /* @__PURE__ */ new Map();
      for (let i = 0; i < nums.length; i += 1) {
        const need = target - nums[i];
        if (seen.has(need)) return [seen.get(need), i];
        seen.set(nums[i], i);
      }
      return [];
    },
    visualise: (nums, target) => twoSumFrames(nums, target),
    hints: [
      "What if you remembered numbers you have already seen?",
      "Use a hash map from value to index. For each number, look up target minus that number.",
      "seen = {}\nfor i, x in nums:\n  need = target - x\n  if need in seen: return [seen[need], i]\n  seen[x] = i"
    ],
    editorial: {
      approach: "Walk the array once. For each number, check whether its complement (target - number) is already in a map of value to index. If not, store the number.",
      time: "O(n)",
      space: "O(n)",
      why: "Checking every pair is O(n\xB2), about 5 billion checks for 100,000 numbers. The map replaces the inner loop with one lookup. Checking before storing stops a number from pairing with itself."
    }
  },
  {
    id: "valid-anagram",
    title: "Valid Anagram",
    difficulty: "easy",
    unit: 3,
    tags: ["hash map", "string"],
    statement: "Given two lowercase strings s and t, return true if t uses exactly the same letters as s, with the same counts.",
    constraints: ["1 \u2264 s.length, t.length \u2264 100,000", "s and t contain only lowercase English letters"],
    examples: [
      { args: ["listen", "silent"], output: true },
      { args: ["rat", "car"], output: false }
    ],
    params: [{ name: "s", type: "string" }, { name: "t", type: "string" }],
    fn: { javascript: "isAnagram", python: "is_anagram" },
    starter: {
      javascript: "function isAnagram(s, t) {\n  // Return true if t is an anagram of s\n}\n",
      python: "def is_anagram(s, t):\n    # Return True if t is an anagram of s\n    pass\n"
    },
    reference: {
      javascript: "function isAnagram(s, t) {\n  if (s.length !== t.length) return false;\n  const counts = new Map();\n  for (const c of s) counts.set(c, (counts.get(c) ?? 0) + 1);\n  for (const c of t) {\n    if (!counts.get(c)) return false;\n    counts.set(c, counts.get(c) - 1);\n  }\n  return true;\n}\n",
      python: "def is_anagram(s, t):\n    if len(s) != len(t):\n        return False\n    counts = {}\n    for c in s:\n        counts[c] = counts.get(c, 0) + 1\n    for c in t:\n        if not counts.get(c):\n            return False\n        counts[c] -= 1\n    return True\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: ["listen", "silent"], expected: true },
      { args: ["rat", "car"], expected: false },
      { args: ["a", "ab"], expected: false }
    ],
    hiddenTests: [
      { args: ["aab", "abb"], expected: false },
      { args: ["z", "z"], expected: true },
      { args: ["abcd", "dcba"], expected: true }
    ],
    largeInputs: () => {
      const s = seededLetters(1e5, 171);
      return [[s, [...s].reverse().join("")]];
    },
    solve: (s, t) => s.length === t.length && [...s].sort().join("") === [...t].sort().join(""),
    visualise: (s, t) => anagramFrames(s, t),
    hints: [
      "If the lengths differ, can they be anagrams?",
      "Count the letters of s, then subtract the letters of t.",
      "if lengths differ: return false\ncount letters of s\nfor c in t: if count[c] is 0, return false; count[c] -= 1"
    ],
    editorial: {
      approach: "Count letters in s, then use up those counts while reading t.",
      time: "O(n)",
      space: "O(1), since there are at most 26 letters",
      why: "Sorting both strings also works, but costs O(n log n). Equal lengths plus no count going below zero proves the match."
    }
  },
  {
    id: "longest-consecutive",
    title: "Legendary: Longest Chain",
    difficulty: "hard",
    unit: 3,
    tags: ["hash set"],
    statement: "Given an unsorted array of integers nums, return the length of the longest run of consecutive values, such as 4, 5, 6.\n\nThe values can appear anywhere in the array. Your solution must run in O(n).",
    constraints: ["0 \u2264 nums.length \u2264 100,000", "-1,000,000,000 \u2264 nums[i] \u2264 1,000,000,000"],
    examples: [
      { args: [[100, 4, 200, 1, 3, 2]], output: 4, explanation: "The chain is 1, 2, 3, 4." },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], output: 9 }
    ],
    params: [{ name: "nums", type: "int[]" }],
    fn: { javascript: "longestConsecutive", python: "longest_consecutive" },
    starter: {
      javascript: "function longestConsecutive(nums) {\n  // Return the length of the longest chain\n}\n",
      python: "def longest_consecutive(nums):\n    # Return the length of the longest chain\n    pass\n"
    },
    reference: {
      javascript: "function longestConsecutive(nums) {\n  const values = new Set(nums);\n  let best = 0;\n  for (const x of values) {\n    if (values.has(x - 1)) continue;\n    let length = 1;\n    while (values.has(x + length)) length++;\n    best = Math.max(best, length);\n  }\n  return best;\n}\n",
      python: "def longest_consecutive(nums):\n    values = set(nums)\n    best = 0\n    for x in values:\n        if x - 1 in values:\n            continue\n        length = 1\n        while x + length in values:\n            length += 1\n        best = max(best, length)\n    return best\n"
    },
    timeLimitMs: 1500,
    publicTests: [
      { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
      { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
      { args: [[]], expected: 0 }
    ],
    hiddenTests: [
      { args: [[5]], expected: 1 },
      { args: [[1, 1, 1]], expected: 1 },
      { args: [[-2, -1, 0, 1]], expected: 4 },
      { args: [[10, 30, 20]], expected: 1 }
    ],
    largeInputs: () => [[seededPermutation(1e5, 181)], [seededInts(1e5, -1e9, 1e9, 182)]],
    solve: longestRun,
    hints: [
      "A set gives instant lookups. How do you know a number is the start of a chain?",
      "x starts a chain only if x - 1 is not in the set. Count upwards from those numbers only.",
      "values = set(nums)\nfor x: if x - 1 not in values:\n  count up while x + length is in values"
    ],
    editorial: {
      approach: "Put everything in a set. Only start counting from numbers that have no predecessor.",
      time: "O(n)",
      space: "O(n)",
      why: "Each value is counted as part of exactly one chain, so the inner while loop runs at most n times in total, even though it is nested."
    }
  }
];

// src/data/dsa/index.ts
var dsaLessons = [...unit1Lessons, ...unit2Lessons, ...unit3Lessons];
var dsaProblems = [...unit1Problems, ...unit2Problems, ...unit3Problems];
var lessonMap = new Map(dsaLessons.map((lesson2) => [lesson2.id, lesson2]));
var problemMap = new Map(dsaProblems.map((problem) => [problem.id, problem]));
var findLesson = (id) => lessonMap.get(id) ?? null;
var findProblem = (id) => problemMap.get(id) ?? null;
var allExercises = new Map(dsaLessons.flatMap((lesson2) => lesson2.exercises.map((exercise) => [exercise.id, exercise])));
var L = (id) => ({ id: `node-${id}`, kind: "lesson", title: findLesson(id)?.title ?? id, lessonId: id });
var P = (id) => ({ id: `node-${id}`, kind: "problem", title: findProblem(id)?.title ?? id, problemIds: [id] });
var C = (unit, ...ids) => ({ id: `node-checkpoint-${unit}`, kind: "checkpoint", title: "Checkpoint", problemIds: ids });
var X = (id) => ({ id: `node-${id}`, kind: "legendary", title: findProblem(id)?.title ?? id, problemIds: [id] });
var dsaUnits = [
  {
    id: "unit-1",
    number: 1,
    title: "Complexity",
    ideas: "Big-O, counting steps, best vs worst case",
    checkpointExample: "Pick the faster of two solutions",
    nodes: [L("u1-l1"), P("sum-to-n"), L("u1-l2"), P("find-max"), L("u1-l3"), P("count-evens"), L("u1-l4"), P("second-largest"), C(1, "even-sum-pairs"), X("max-subarray")]
  },
  {
    id: "unit-2",
    number: 2,
    title: "Arrays and strings",
    ideas: "Traversal, prefix sums, in-place updates",
    checkpointExample: "Running sum, reverse a string",
    nodes: [L("u2-l1"), P("max-consecutive-ones"), L("u2-l2"), P("range-sum"), L("u2-l3"), P("move-zeroes"), L("u2-l4"), C(2, "running-sum", "reverse-string"), X("trapping-rain")]
  },
  {
    id: "unit-3",
    number: 3,
    title: "Hashing",
    ideas: "Hash maps and sets, frequency counts",
    checkpointExample: "Two sum, valid anagram",
    nodes: [L("u3-l1"), P("contains-duplicate"), L("u3-l2"), P("first-unique"), L("u3-l3"), P("group-anagrams"), L("u3-l4"), C(3, "two-sum", "valid-anagram"), X("longest-consecutive")]
  },
  { id: "unit-4", number: 4, title: "Two pointers and sliding window", ideas: "Opposite ends, growing and shrinking windows", checkpointExample: "Longest substring without repeats", nodes: [] },
  { id: "unit-5", number: 5, title: "Stacks and queues", ideas: "LIFO, FIFO, monotonic stack", checkpointExample: "Valid parentheses, next greater element", nodes: [] },
  { id: "unit-6", number: 6, title: "Linked lists", ideas: "Pointers, fast and slow, reversal", checkpointExample: "Reverse a list, detect a cycle", nodes: [] },
  { id: "unit-7", number: 7, title: "Recursion", ideas: "Base case, call stack, backtracking intro", checkpointExample: "Subsets, permutations", nodes: [] },
  { id: "unit-8", number: 8, title: "Binary search", ideas: "Sorted search, search on the answer", checkpointExample: "First bad version, square root", nodes: [] },
  { id: "unit-9", number: 9, title: "Sorting", ideas: "Merge sort, quicksort, custom comparators", checkpointExample: "Merge intervals", nodes: [] },
  { id: "unit-10", number: 10, title: "Trees", ideas: "Traversals, BST, depth and height", checkpointExample: "Max depth, validate BST", nodes: [] },
  { id: "unit-11", number: 11, title: "Graphs", ideas: "BFS, DFS, grids, topological order", checkpointExample: "Number of islands, course schedule", nodes: [] },
  { id: "unit-12", number: 12, title: "Dynamic programming", ideas: "Memoisation, tabulation, 1D and 2D DP", checkpointExample: "Climbing stairs, coin change", nodes: [] }
];
var allNodes = dsaUnits.flatMap((unit) => unit.nodes);
var dailyPool = allNodes.filter((node) => node.kind === "problem" || node.kind === "checkpoint").flatMap((node) => node.problemIds ?? []);

// src/utils/dsa-harness.ts
var MARKER = "DSA";
var PREVIEW_CHARS = 400;
var LOG_CHARS = 1e3;
function fnv(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function canonical(value, compare = "exact") {
  if (compare === "sorted" && Array.isArray(value)) {
    return [...value].sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
  }
  if (compare === "groups" && Array.isArray(value)) {
    const groups = value.map((group) => Array.isArray(group) ? [...group].sort() : group);
    return groups.map((group) => JSON.stringify(group)).sort().map((text) => JSON.parse(text));
  }
  return value;
}
function digest(value, compare) {
  const text = JSON.stringify(canonical(value, compare)) ?? "null";
  return { text, len: text.length, h: fnv(text) };
}
var jsHarness = ({ fn, outArg, compare = "exact" }, publicCount) => `
;(function(){
var C=JSON.parse(self.__educloudStdin),E=self.__educloudEmit,N=performance,M=${JSON.stringify(MARKER)},P=${publicCount},A=${outArg ?? -1},K=${JSON.stringify(compare)},O=self.console;
function H(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function Q(v){if(K==='sorted'&&Array.isArray(v))return v.slice().sort(function(a,b){return a<b?-1:a>b?1:0});if(K==='groups'&&Array.isArray(v))return v.map(function(g){return Array.isArray(g)?g.slice().sort():g}).map(function(g){return JSON.stringify(g)}).sort().map(function(t){return JSON.parse(t)});return v}
function W(v){return typeof v==='object'&&v!==null?JSON.stringify(v):String(v)}
function R(e){var m=String(e&&e.stack||'').match(/<anonymous>:(\\d+):\\d+/);return (e&&e.name?e.name+': '+e.message:String(e))+(m?' (line '+m[1]+')':'')}
for(var i=0;i<C.length;i++){
  var log='',pub=i<P,cap=function(){if(log.length<${LOG_CHARS})log+=[].map.call(arguments,W).join(' ')+'\\n'};
  self.console={log:cap,info:cap,debug:cap,warn:cap,error:cap};
  var line={i:i,ok:false},t=N.now();
  try{
    if(typeof ${fn}!=='function')throw new ReferenceError('Keep the function named ${fn}.');
    var r=${fn}.apply(null,C[i]),ms=N.now()-t,v=A>=0?C[i][A]:r,s=JSON.stringify(Q(v===undefined?null:v));
    if(s===undefined)s='null';
    line.ok=true;line.ms=Math.round(ms*10)/10;line.len=s.length;line.h=H(s);if(pub)line.out=s.slice(0,${PREVIEW_CHARS});
  }catch(e){line.err=R(e);line.ms=Math.round((N.now()-t)*10)/10}
  self.console=O;
  if(pub&&log)line.log=log.slice(0,${LOG_CHARS});
  E(M+JSON.stringify(line));
}
})();
`;
var pythonHarness = ({ fn, outArg, compare = "exact" }, publicCount) => `

def __educloud_harness():
    import io, json, sys, time, traceback
    from js import __educloudEmit as emit, __educloudStdin as stdin
    cases = json.loads(stdin)
    def text(value):
        return json.dumps(value, separators=(",", ":"), ensure_ascii=False)
    def clean(value):
        if value is None or isinstance(value, (bool, int, str)):
            return value
        if isinstance(value, float):
            return int(value) if value.is_integer() else value
        if isinstance(value, (list, tuple)):
            return [clean(item) for item in value]
        raise TypeError("Return a list, number, string or boolean, not " + type(value).__name__)
    def order(value):
        kind = ${JSON.stringify(compare)}
        if kind == "sorted" and isinstance(value, list):
            return sorted(value)
        if kind == "groups" and isinstance(value, list):
            groups = [sorted(group) if isinstance(group, list) else group for group in value]
            return [json.loads(item) for item in sorted(text(group) for group in groups)]
        return value
    def fnv(value):
        result = 2166136261
        for char in value:
            result = ((result ^ ord(char)) * 16777619) & 0xffffffff
        return result
    real = sys.stdout
    for index, args in enumerate(cases):
        visible = index < ${publicCount}
        sys.stdout = io.StringIO()
        line = {"i": index, "ok": False}
        start = time.perf_counter()
        try:
            target = globals().get(${JSON.stringify(fn)})
            if not callable(target):
                raise NameError("Keep the function named ${fn}.")
            result = target(*args)
            elapsed = (time.perf_counter() - start) * 1000
            value = args[${outArg ?? -1}] if ${outArg === void 0 ? "False" : "True"} else result
            out = text(order(clean(value)))
            line.update(ok=True, ms=round(elapsed, 1), len=len(out), h=fnv(out))
            if visible:
                line["out"] = out[:${PREVIEW_CHARS}]
        except Exception as error:
            frames = [f for f in traceback.extract_tb(error.__traceback__) if f.filename == "main.py" and f.name != "__educloud_harness"]
            where = f" (line {frames[-1].lineno})" if frames else ""
            line.update(err=f"{type(error).__name__}: {error}{where}", ms=round((time.perf_counter() - start) * 1000, 1))
        logged = sys.stdout.getvalue()
        sys.stdout = real
        if visible and logged:
            line["log"] = logged[:${LOG_CHARS}]
        emit(${JSON.stringify(MARKER)} + json.dumps(line))

__educloud_harness()
`;
function buildProgram(language, source, spec, inputs, publicCount) {
  const harness = language === "python" ? pythonHarness(spec, publicCount) : jsHarness(spec, publicCount);
  return { source: `${source}
${harness}`, stdin: JSON.stringify(inputs) };
}
function parseHarness(stdout) {
  const lines = /* @__PURE__ */ new Map();
  const other = [];
  for (const raw of stdout.split("\n")) {
    if (!raw.startsWith(MARKER)) {
      if (raw) other.push(raw);
      continue;
    }
    try {
      const line = JSON.parse(raw.slice(MARKER.length));
      if (typeof line.i === "number" && !lines.has(line.i)) lines.set(line.i, line);
    } catch {
      other.push(raw);
    }
  }
  return { lines, other: other.join("\n") };
}
function parseCustomInput(text, params) {
  let args;
  try {
    args = JSON.parse(`[${text}]`);
  } catch {
    return { error: `Write ${params.length} value${params.length === 1 ? "" : "s"} as JSON, separated by commas.` };
  }
  if (!Array.isArray(args) || args.length !== params.length) {
    return { error: `Expected ${params.length} value${params.length === 1 ? "" : "s"}: ${params.map((p) => p.name).join(", ")}.` };
  }
  const valid = (value, type) => {
    if (type === "int") return Number.isSafeInteger(value);
    if (type === "string") return typeof value === "string";
    if (type.endsWith("[]")) return Array.isArray(value) && value.every((item) => valid(item, type.slice(0, -2)));
    return false;
  };
  const bad = params.find((param, index) => !valid(args[index], param.type));
  if (bad) return { error: `${bad.name} should be ${bad.type}.` };
  return { args };
}

// src/services/mock/judgeService.ts
import { mockCodeRunner } from "./runner-client.mjs";
var RUN_BUDGET_MS = { javascript: 5e3, python: 1e4 };
var LANGUAGE_FACTOR = { javascript: 1, python: 4 };
var runner = mockCodeRunner;
var asLanguage = (id) => id === "python" ? "python" : "javascript";
var clone = (value) => JSON.parse(JSON.stringify(value));
var showArgs = (args) => args.map((arg) => JSON.stringify(arg)).join(", ");
var shorten = (text, max = 400) => text.length > max ? `${text.slice(0, max)}\u2026` : text;
async function execute(language, source, spec, inputs, visible) {
  const program = buildProgram(language, source, spec, inputs, visible);
  const result = await runner.run({ languageId: language, source: program.source, stdin: program.stdin, timeLimitMs: RUN_BUDGET_MS[language] });
  if (result.status === "compile_error") return { kind: "compile", message: result.compileOutput || result.stderr };
  if (result.status === "internal_error") return { kind: "failed", message: result.stderr || "The runner stopped." };
  const { lines } = parseHarness(result.stdout);
  return {
    kind: "ran",
    lines,
    timedOut: result.status === "time_limit",
    // A crash outside the function, such as bad top-level code, stops every test.
    message: result.status === "runtime_error" ? result.stderr : ""
  };
}
function classify(line, expected, limitMs, timedOut) {
  if (!line) return timedOut ? "time_limit" : "not_run";
  if (!line.ok) return "runtime_error";
  if ((line.ms ?? 0) > limitMs) return "time_limit";
  return line.len === expected.len && line.h === expected.h ? "passed" : "wrong_answer";
}
var specFor = (problem, language) => ({
  fn: problem.fn[language],
  outArg: problem.outArg,
  compare: problem.compare
});
function hiddenCases(problem) {
  const large = (problem.largeInputs?.() ?? []).map((args) => ({
    args,
    expected: problem.solve(...clone(args))
  }));
  return [...problem.hiddenTests, ...large];
}
var mockJudgeService = {
  mode: "practice",
  async run(problemId, request) {
    const problem = findProblem(problemId);
    if (!problem) throw new Error("This problem does not exist.");
    const language = asLanguage(request.languageId);
    const custom = (request.customInputs ?? []).map((text) => ({ text, parsed: parseCustomInput(text, problem.params) }));
    const valid = custom.filter((c) => "args" in c.parsed);
    const inputs = [...problem.publicTests.map((t) => t.args), ...valid.map((c) => c.parsed.args)];
    const execution = await execute(language, request.source, specFor(problem, language), clone(inputs), inputs.length);
    const limit = problem.timeLimitMs * LANGUAGE_FACTOR[language];
    const publicCount = problem.publicTests.length;
    if (execution.kind !== "ran") {
      const status = execution.kind === "compile" ? "compile_error" : "not_run";
      return problem.publicTests.map((test, index) => ({
        id: `public-${index}`,
        scope: "public",
        status,
        input: showArgs(test.args),
        expected: digest(test.expected, problem.compare).text,
        error: index === 0 ? execution.message : void 0
      }));
    }
    const results = problem.publicTests.map((test, index) => {
      const line = execution.lines.get(index);
      const expected = digest(test.expected, problem.compare);
      const status = classify(line, expected, limit, execution.timedOut);
      return {
        id: `public-${index}`,
        scope: "public",
        status: status === "not_run" && execution.message ? "runtime_error" : status,
        input: shorten(showArgs(test.args)),
        expected: shorten(expected.text),
        actual: line?.out,
        logs: line?.log,
        error: line?.err ?? (status === "not_run" ? execution.message : void 0),
        runtimeMs: line?.ms
      };
    });
    let validIndex = 0;
    for (const [index, entry] of custom.entries()) {
      if ("error" in entry.parsed) {
        results.push({ id: `custom-${index}`, scope: "custom", status: "runtime_error", input: entry.text, error: entry.parsed.error });
        continue;
      }
      const line = execution.lines.get(publicCount + validIndex);
      validIndex += 1;
      const status = !line ? execution.timedOut ? "time_limit" : "not_run" : line.ok ? (line.ms ?? 0) > limit ? "time_limit" : "ran" : "runtime_error";
      results.push({ id: `custom-${index}`, scope: "custom", status, input: shorten(entry.text), actual: line?.out, logs: line?.log, error: line?.err, runtimeMs: line?.ms });
    }
    return results;
  },
  async submit(problemId, request) {
    const problem = findProblem(problemId);
    if (!problem) throw new Error("This problem does not exist.");
    const language = asLanguage(request.languageId);
    const hidden = hiddenCases(problem);
    const all = [...problem.publicTests, ...hidden];
    const total = all.length;
    const execution = await execute(language, request.source, specFor(problem, language), clone(all.map((t) => t.args)), 0);
    if (execution.kind === "compile") return { status: "compile_error", passed: 0, total, message: execution.message };
    if (execution.kind === "failed") return { status: "internal_error", passed: 0, total, message: execution.message };
    const limit = problem.timeLimitMs * LANGUAGE_FACTOR[language];
    let passed = 0;
    let slowest = 0;
    let firstFailure;
    let message;
    all.forEach((test, index) => {
      const line = execution.lines.get(index);
      const raw = classify(line, digest(test.expected, problem.compare), limit, execution.timedOut);
      const status = raw === "not_run" ? execution.message ? "runtime_error" : "time_limit" : raw;
      if (line?.ms) slowest = Math.max(slowest, line.ms);
      if (status === "passed") {
        passed += 1;
        return;
      }
      if (firstFailure) return;
      firstFailure = {
        category: status === "time_limit" ? "time_limit" : status === "runtime_error" ? "runtime_error" : "wrong_answer",
        scope: index < problem.publicTests.length ? "public" : "hidden"
      };
      if (status === "runtime_error" && index < problem.publicTests.length) message = line?.err ?? execution.message;
    });
    if (firstFailure) return { status: firstFailure.category, passed, total, firstFailure, runtimeMs: slowest, message };
    return { status: "accepted", passed, total, runtimeMs: slowest };
  },
  // Device timing is too noisy for a fair graph, so this waits for Judge0.
  complexity: async () => []
};
export {
  mockJudgeService as judge
};
