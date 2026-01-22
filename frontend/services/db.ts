
import { Exam, ExamResult, User, UserRole } from '../types';

const STORAGE_KEYS = {
  EXAMS: 'securechain_exams',
  RESULTS: 'securechain_results',
  USERS: 'securechain_users'
};

export const db = {
  getExams: (): Exam[] => {
    const data = localStorage.getItem(STORAGE_KEYS.EXAMS);
    return data ? JSON.parse(data) : [];
  },
  saveExam: (exam: Exam) => {
    const exams = db.getExams();
    const index = exams.findIndex(e => e.id === exam.id);
    if (index > -1) exams[index] = exam;
    else exams.push(exam);
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(exams));
  },
  getResults: (): ExamResult[] => {
    const data = localStorage.getItem(STORAGE_KEYS.RESULTS);
    return data ? JSON.parse(data) : [];
  },
  saveResult: (result: ExamResult) => {
    const results = db.getResults();
    results.push(result);
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(results));
  },
  getUsers: (): User[] => {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [
      { id: '1', name: 'Admin User', email: 'admin@system.com', role: UserRole.ADMIN },
      { id: '2', name: 'John Doe', email: 'john@student.com', role: UserRole.USER }
    ];
  }
};
