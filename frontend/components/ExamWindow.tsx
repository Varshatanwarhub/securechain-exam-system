
import React, { useState, useEffect, useRef } from 'react';
import { Exam, Question, ExamResult } from '../types';
import { Shield, Camera, Mic, Timer, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { blockchainService } from '../services/blockchain';
import { db } from '../services/db';

interface ExamWindowProps {
  exam: Exam;
  user: { id: string; name: string };
  onComplete: (result: ExamResult) => void;
  onCancel: () => void;
}

const ExamWindow: React.FC<ExamWindowProps> = ({ exam, user, onComplete, onCancel }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(exam.timeLimitMinutes * 60);
  const [warningCount, setWarningCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const startProctoring = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        
        // Fullscreen request
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen();
        }
      } catch (err) {
        alert("Camera and Microphone access are mandatory for this exam.");
        onCancel();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setWarningCount(prev => {
          const newCount = prev + 1;
          if (newCount >= 3) {
            alert("Multiple tab switches detected. Automatic submission triggered.");
            handleSubmit();
          } else {
            alert(`Warning ${newCount}/3: Please stay on the exam tab. Switching tabs is prohibited.`);
          }
          return newCount;
        });
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setWarningCount(prev => prev + 1);
        alert("Please remain in full-screen mode.");
      }
    };

    startProctoring();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      clearInterval(timer);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (document.fullscreenElement) {
        document.exitFullscreen();
      }
    };
  }, []);

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    let correct = 0;
    let wrong = 0;
    let unattempted = 0;

    exam.questions.forEach(q => {
      const ans = answers[q.id];
      if (ans === undefined) {
        unattempted++;
      } else if (ans === q.correctOption) {
        correct++;
      } else {
        wrong++;
      }
    });

    const result: ExamResult = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      examId: exam.id,
      examTitle: exam.title,
      totalQuestions: exam.questions.length,
      correctAnswers: correct,
      wrongAnswers: wrong,
      unattempted: unattempted,
      score: (correct / exam.questions.length) * 100,
      timestamp: Date.now()
    };

    // Store in Blockchain
    const block = await blockchainService.addBlock(result);
    result.blockchainHash = block.hash;
    
    db.saveResult(result);
    onComplete(result);
  };

  const currentQuestion = exam.questions[currentQuestionIndex];
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-400" />
          <h1 className="font-bold text-lg">{exam.title}</h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full">
            <Timer className="w-4 h-4 text-amber-400" />
            <span className="font-mono text-lg">{formatTime(timeLeft)}</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 text-sm">
                <Camera className="w-4 h-4 text-green-400" />
                <span>Live Feed On</span>
             </div>
             <div className="flex items-center gap-2 text-sm">
                <Mic className="w-4 h-4 text-green-400" />
                <span>Audio Active</span>
             </div>
          </div>
          <button 
            onClick={handleSubmit}
            className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            Submit Exam
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center">
          <div className="max-w-3xl w-full bg-white border border-slate-200 rounded-xl shadow-sm p-8">
            <div className="mb-8">
              <span className="text-sm font-semibold text-blue-600 mb-2 block">
                Question {currentQuestionIndex + 1} of {exam.questions.length}
              </span>
              <h2 className="text-2xl font-semibold text-slate-800 leading-snug">
                {currentQuestion.text}
              </h2>
            </div>

            <div className="space-y-4">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => setAnswers(prev => ({ ...prev, [currentQuestion.id]: idx }))}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center gap-4 ${
                    answers[currentQuestion.id] === idx
                      ? 'border-blue-500 bg-blue-50 text-blue-900 ring-2 ring-blue-100'
                      : 'border-slate-100 hover:border-slate-300 bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    answers[currentQuestion.id] === idx ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
                  }`}>
                    {answers[currentQuestion.id] === idx && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </div>
                  <span className="text-lg">{option}</span>
                </button>
              ))}
            </div>

            <div className="mt-12 flex justify-between">
              <button
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                className="px-6 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-30 font-medium"
              >
                Previous
              </button>
              <button
                disabled={currentQuestionIndex === exam.questions.length - 1}
                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                className="px-6 py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-30 font-medium"
              >
                Next Question
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Monitoring */}
        <div className="w-80 bg-slate-50 border-l border-slate-200 p-6 flex flex-col gap-6 overflow-y-auto shrink-0">
          <div className="rounded-xl overflow-hidden bg-slate-900 aspect-video relative">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 right-2 px-2 py-1 bg-red-600 text-[10px] text-white rounded uppercase font-bold tracking-wider animate-pulse">
              Live Monitoring
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Proctoring Stats
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Tab Switches</span>
                <span className={`font-mono font-bold ${warningCount > 0 ? 'text-red-500' : 'text-slate-700'}`}>
                  {warningCount}/3
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Device Status</span>
                <span className="text-green-600 font-bold uppercase text-[10px]">Verified</span>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-slate-800 mb-4 text-sm">Question Palette</h3>
            <div className="grid grid-cols-5 gap-2">
              {exam.questions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-semibold transition-colors ${
                    currentQuestionIndex === idx
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                      : answers[q.id] !== undefined
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-white text-slate-400 border border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamWindow;
