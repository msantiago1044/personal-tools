export type AnswerKey = 'A' | 'B' | 'C' | 'D';

export type UnadCourseId = 'hsc' | 'metodos' | 'scm';

export type UnadPhaseNumber = 1 | 2 | 3;

export interface UnadCheckpointQuestion {
  id: string;
  question: string;
  options: { key: AnswerKey; text: string }[];
  correctKey: AnswerKey;
  justification: {
    correct: string;
    incorrect: string;
  };
}

export interface UnadClass {
  id: number;
  courseId: UnadCourseId;
  courseShortName: string;
  phase: UnadPhaseNumber;
  phaseLabel: string;
  title: string;
  objective: string;
  referenceBasis: string;
  conceptCapsule: string;
  keyFacts: string[];
  appliedCase: {
    title: string;
    situation: string;
    resolution: string;
  };
  examTrap: {
    title: string;
    trap: string;
    rule: string;
  };
  checkpoint: UnadCheckpointQuestion;
}

export interface UnadExamQuestion {
  id: number;
  courseId: UnadCourseId;
  phase: UnadPhaseNumber;
  question: string;
  options: { key: AnswerKey; text: string }[];
  correctKey: AnswerKey;
  explanation: string;
}

export interface UnadExam {
  id: string;
  title: string;
  courseFilter: UnadCourseId | 'all';
  description: string;
  questionsCount: number;
  timeLimitMinutes: number;
  cutoffPercentage: number;
  questions: UnadExamQuestion[];
}

export interface UnadCourseMeta {
  id: UnadCourseId;
  code: string;
  name: string;
  shortName: string;
  emoji: string;
  description: string;
  phaseTitles: Record<UnadPhaseNumber, string>;
  classRange: [number, number];
  accentClass: string;
  badgeClass: string;
}

export interface UnadCheatsheetItem {
  id: string;
  courseLabel: string;
  title: string;
  content: string;
  highlight?: string;
}

export interface UserUnadGpProgress {
  completedClasses: number[];
  checkpointAnswers: Record<number, AnswerKey>;
  examResults: Record<
    string,
    {
      score: number;
      total: number;
      percentage: number;
      passed: boolean;
      date: string;
    }
  >;
}
