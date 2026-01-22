import express from 'express';
import {
  createExam,
  getAllExams,
  getExamById,
  verifyExamPassword,
  startExam,
  updateExam,
  deleteExam
} from '../controllers/examController';
import { authenticate, authorizeRole } from '../middleware/authMiddleware';
import { UserRole } from '../types';

const router = express.Router();

router.post('/', authenticate, authorizeRole(UserRole.ADMIN), createExam);
router.get('/', authenticate, getAllExams);
router.get('/:examId', authenticate, getExamById);
router.post('/:examId/verify-password', authenticate, verifyExamPassword);
router.post('/:examId/start', authenticate, startExam);
router.put('/:examId', authenticate, authorizeRole(UserRole.ADMIN), updateExam);
router.delete('/:examId', authenticate, authorizeRole(UserRole.ADMIN), deleteExam);

export default router;