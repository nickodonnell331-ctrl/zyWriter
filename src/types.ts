export type StudentProfile = {
  id: string;
  name: string;
  initials: string;
  role: string;
  level: string;
  tenure: string;
  completedSets: number;
  conceptsSeen: string[];
  learningContext: string;
  teachingApproach: string;
  accent: string;
};

export type Question = {
  id: number;
  section: string;
  topic: string;
  prompt: string;
  code?: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  incorrectExplanations: string[];
};
