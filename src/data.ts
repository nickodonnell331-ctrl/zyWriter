import type { Question, StudentProfile } from "./types";

export const profiles: StudentProfile[] = [
  {
    id: "experienced",
    name: "Alex Morgan",
    initials: "AM",
    role: "Experienced learner",
    level: "Advanced",
    tenure: "18 months on platform",
    completedSets: 142,
    conceptsSeen: ["Variables", "Conditionals", "For loops", "While loops", "Functions"],
    learningContext: "Has used the platform for 18 months, completed 142 question sets, and has repeatedly demonstrated understanding of variables, conditionals, and loops. Can handle concise explanations that connect ideas to prior concepts.",
    teachingApproach: "Assume familiarity with basic programming vocabulary. Be concise, point out the exact misconception, and connect the idea to a concept the learner likely already knows. Avoid explaining fundamentals they have already mastered.",
    accent: "violet"
  },
  {
    id: "new",
    name: "Jamie Chen",
    initials: "JC",
    role: "New learner",
    level: "Getting started",
    tenure: "First session",
    completedSets: 0,
    conceptsSeen: [],
    learningContext: "This is the learner's first question on the platform. There is no prior platform history or demonstrated knowledge available. Do not assume familiarity with programming terminology.",
    teachingApproach: "Use plain language, explain one idea at a time, avoid jargon, and use a small concrete example. Be reassuring without being patronizing. Do not infer ability from the fact that this is a first session.",
    accent: "blue"
  },
  {
    id: "regular",
    name: "Taylor Brooks",
    initials: "TB",
    role: "Regular learner",
    level: "Intermediate",
    tenure: "4 months on platform",
    completedSets: 36,
    conceptsSeen: ["Variables", "Conditionals", "For loops"],
    learningContext: "Has used the platform regularly for four months and completed 36 question sets. Has seen variables, conditionals, and for loops, but has less experience with while loops.",
    teachingApproach: "Use familiar programming terms, connect the explanation to previously encountered loops, and focus on the specific gap. Include a short trace or example if it makes the concept clearer.",
    accent: "emerald"
  }
];

export const questions: Question[] = [
  {
    id: 1,
    section: "5.2.2: While loops",
    topic: "While loops · tracing output",
    prompt: "What is the output of the following code?",
    code: "total = 5\n\nwhile total <= 25:\n    print(total)\n    total = total * 2",
    choices: [
      "5, 10, 20",
      "5, 10, 20, 40",
      "20, 10, 5",
      "5, 10, 15, 20, 25"
    ],
    correctIndex: 0,
    explanation: "The loop starts with total equal to 5. It prints the current value, then doubles it. The values printed are 5, 10, and 20. After 20 is doubled, total becomes 40, so the condition total <= 25 is false and the loop stops.",
    incorrectExplanations: [
      "",
      "The loop checks the condition before each iteration. Once total becomes 40, the condition 40 <= 25 is false, so 40 is not printed.",
      "The value is doubled on every iteration, so the sequence increases rather than decreases.",
      "The code multiplies total by 2 each time; it does not add 5."
    ]
  },
  {
    id: 2,
    section: "5.2.2: While loops",
    topic: "While loops · loop conditions",
    prompt: "How many times does this loop execute?",
    code: "count = 1\n\nwhile count < 8:\n    count = count * 2",
    choices: ["2 times", "3 times", "4 times", "8 times"],
    correctIndex: 1,
    explanation: "The loop body runs with count values 1, 2, and 4. Each iteration doubles count. After the third iteration, count is 8, and 8 < 8 is false. The body therefore executes three times.",
    incorrectExplanations: [
      "Two iterations would leave count at 4. The condition is still true at that point, so another iteration occurs.",
      "",
      "When count becomes 8, the condition count < 8 is false. The loop stops before a fourth iteration.",
      "Eight is the value that makes the condition false; it is not the number of iterations."
    ]
  },
  {
    id: 3,
    section: "5.2.3: For loops",
    topic: "For loops · range",
    prompt: "Which values are produced by this loop?",
    code: "for number in range(2, 6):\n    print(number)",
    choices: [
      "2, 3, 4, 5",
      "2, 3, 4, 5, 6",
      "1, 2, 3, 4, 5",
      "3, 4, 5, 6"
    ],
    correctIndex: 0,
    explanation: "In Python, range(2, 6) starts at 2 and stops before 6. That produces 2, 3, 4, and 5.",
    incorrectExplanations: [
      "",
      "The stop value in range is exclusive, so 6 is not included.",
      "The first argument is the starting value, so the sequence begins at 2 rather than 1.",
      "The first argument is included. The loop begins at 2, not 3."
    ]
  },
  {
    id: 4,
    section: "5.2.3: For loops",
    topic: "For loops · iteration",
    prompt: "What is the final value of result?",
    code: "result = 0\n\nfor value in [2, 4, 6]:\n    result = result + value",
    choices: ["6", "10", "12", "24"],
    correctIndex: 2,
    explanation: "The loop adds each item to result: 0 + 2 = 2, then 2 + 4 = 6, then 6 + 6 = 12. The final value is 12.",
    incorrectExplanations: [
      "Six is the value after adding the first two items, but the loop also processes the final item, 6.",
      "The loop adds all three values. Check the running total after the final iteration.",
      "",
      "The code uses addition, not multiplication. Each value is added to the running total."
    ]
  }
];
