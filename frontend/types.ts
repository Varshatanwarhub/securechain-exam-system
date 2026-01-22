
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOption: number;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  password?: string;
  timeLimitMinutes: number;
  questions: Question[];
  isPublished: boolean;
  createdAt: number;
}

export interface ExamResult {
  id: string;
  userId: string;
  examId: string;
  userName: string;
  examTitle: string;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  unattempted: number;
  score: number;
  timestamp: number;
  blockchainHash?: string;
}

export interface Block {
  index: number;
  timestamp: number;
  data: any;
  previousHash: string;
  hash: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
