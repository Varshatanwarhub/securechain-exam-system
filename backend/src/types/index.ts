import { Request } from 'express';

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IQuestion {
  _id: string;
  text: string;
  options: string[];
  correctOption: number;
}

export interface IExam {
  _id: string;
  title: string;
  description: string;
  examPassword: string;
  timeLimitMinutes: number;
  questions: IQuestion[];
  isPublished: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IResult {
  _id: string;
  userId: string;
  examId: string;
  userName: string;
  examTitle: string;
  answers: number[];
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  unattempted: number;
  score: number;
  startTime: Date;
  endTime: Date;
  proctoringFlags: string[];
  blockchainHash: string;
  isDeclared: boolean;
}

export interface ICertificate {
  _id: string;
  resultId: string;
  userId: string;
  userName: string;
  examTitle: string;
  score: number;
  verificationCode: string;
  issueDate: Date;
  expiryDate: Date;
  blockchainHash: string;
}

export interface IBlock {
  index: number;
  timestamp: number;
  data: any;
  previousHash: string;
  hash: string;
  nonce: number;
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: UserRole;
  };
}

export interface ProctoringEvent {
  type: 'TAB_SWITCH' | 'FACE_NOT_DETECTED' | 'MULTIPLE_FACES' | 'AUDIO_ANOMALY';
  timestamp: Date;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
}
