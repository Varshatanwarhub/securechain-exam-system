
import React, { useState, useEffect } from 'react';
import { User, UserRole, Exam, ExamResult, Question } from './types';
import Layout from './components/Layout';
import ExamWindow from './components/ExamWindow';
import { db } from './services/db';
import { blockchainService } from './services/blockchain';
import { 
  Plus, Search, Calendar, ChevronRight, 
  BarChart3, Award, Lock, Clock, Info,
  CheckCircle2, XCircle, HelpCircle, Hash, ExternalLink,
  FileText, Shield, Settings, Mail, ArrowLeft
} from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [takingExam, setTakingExam] = useState<Exam | null>(null);
  const [lastResult, setLastResult] = useState<ExamResult | null>(null);
  const [isAuth, setIsAuth] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Login State
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const users = db.getUsers();
    // In a real app, we'd verify the password too. 
    // For this mock, we check if the user exists with the correct role.
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === pendingRole);
    
    // Simulating password check (any password works for the mock accounts as long as email/role match)
    if (user && password.length >= 4) {
      setCurrentUser(user);
      setIsAuth(true);
      setPendingRole(null);
      setEmail('');
      setPassword('');
    } else {
      setError('Invalid email or password for the selected portal.');
    }
  };

  const exams = db.getExams();
  const results = db.getResults().filter(r => currentUser?.role === UserRole.ADMIN || r.userId === currentUser?.id);

  if (!isAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl shadow-slate-200 border border-slate-100 overflow-hidden transition-all">
          {pendingRole === null ? (
            /* Portal Selection */
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <div className="p-8 text-center bg-slate-900 text-white">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8" />
                </div>
                <h1 className="text-2xl font-bold">SecureChain System</h1>
                <p className="text-slate-400 text-sm mt-1">Please select your access portal</p>
              </div>
              <div className="p-8 space-y-4">
                <button
                  onClick={() => setPendingRole(UserRole.ADMIN)}
                  className="w-full flex items-center justify-between p-5 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-2xl transition-all group"
                >
                  <div className="text-left">
                    <span className="block font-bold text-slate-800">Admin Portal</span>
                    <span className="text-xs text-slate-500">Manage exams and schedules</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-500" />
                </button>
                <button
                  onClick={() => setPendingRole(UserRole.USER)}
                  className="w-full flex items-center justify-between p-5 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-2xl transition-all group"
                >
                  <div className="text-left">
                    <span className="block font-bold text-slate-800">Student Portal</span>
                    <span className="text-xs text-slate-500">Take exams and view results</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-500" />
                </button>
                
                <div className="pt-4 text-center">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">
                    Blockchain Verified Authentication
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Login Form */
            <div className="animate-in slide-in-from-right-4 duration-300">
              <div className="p-8 pb-4">
                <button 
                  onClick={() => { setPendingRole(null); setError(''); }}
                  className="flex items-center gap-2 text-slate-400 hover:text-slate-600 mb-6 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="text-sm font-semibold">Back to selection</span>
                </button>
                <h2 className="text-2xl font-bold text-slate-900">
                  {pendingRole === UserRole.ADMIN ? 'Admin Sign In' : 'Student Sign In'}
                </h2>
                <p className="text-slate-500 text-sm mt-1">
                  Enter your credentials to access the secure portal.
                </p>
              </div>
              
              <form onSubmit={handleLogin} className="p-8 pt-4 space-y-5">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-600 text-sm animate-in fade-in slide-in-from-top-1">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Email Address</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. name@company.com"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Password</label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 flex items-center justify-center gap-2 group"
                >
                  <span>Sign In</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                
                <div className="pt-4 border-t border-slate-50">
                  <p className="text-xs text-slate-400 text-center">
                    Hint: Use <span className="text-slate-600 font-mono">admin@system.com</span> or <span className="text-slate-600 font-mono">john@student.com</span>
                  </p>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (takingExam) {
    return (
      <ExamWindow 
        exam={takingExam} 
        user={{ id: currentUser!.id, name: currentUser!.name }}
        onComplete={(result) => {
          setLastResult(result);
          setTakingExam(null);
          setActiveTab('dashboard');
        }}
        onCancel={() => setTakingExam(null)}
      />
    );
  }

  const renderDashboard = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Welcome, {currentUser?.name}</h2>
          <p className="text-slate-500">System is operational and secure.</p>
        </div>
        {currentUser?.role === UserRole.ADMIN && (
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
          >
            <Plus className="w-5 h-5" />
            Create Exam
          </button>
        )}
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Exams', val: exams.length, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Completed Attempts', val: results.length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Verified Certificates', val: results.filter(r => r.score >= 40).length, icon: Award, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Blockchain Height', val: blockchainService.getChain().length, icon: Hash, color: 'text-slate-600', bg: 'bg-slate-100' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.val}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Results */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-slate-400" />
            Recent Activity
          </h3>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {results.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {results.slice(0, 5).map((res) => (
                  <div key={res.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${res.score >= 40 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {Math.round(res.score)}%
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{res.examTitle}</p>
                        <p className="text-xs text-slate-500">{new Date(res.timestamp).toLocaleDateString()} • {res.userName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="hidden md:flex flex-col items-end">
                        <span className="text-[10px] text-slate-400 font-mono">HASH: {res.blockchainHash?.substring(0, 12)}...</span>
                        <span className="text-[10px] text-green-600 font-bold uppercase tracking-wider">Blockchain Verified</span>
                      </div>
                      <button className="p-2 hover:bg-slate-200 rounded-lg">
                        <ExternalLink className="w-4 h-4 text-slate-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <p className="text-slate-400">No recent exam records found.</p>
              </div>
            )}
          </div>
        </div>

        {/* Info Card */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Info className="w-5 h-5 text-slate-400" />
            Security Notice
          </h3>
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-slate-400 text-sm mb-4">Blockchain powered data integrity ensures your certificates are valid forever.</p>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 bg-blue-500/20 rounded flex items-center justify-center">
                      <Shield className="w-4 h-4 text-blue-400" />
                   </div>
                   <span className="text-xs">Immutable Record Storage</span>
                </div>
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 bg-green-500/20 rounded flex items-center justify-center">
                      <Lock className="w-4 h-4 text-green-400" />
                   </div>
                   <span className="text-xs">AES-256 Data Hashing</span>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderExams = () => (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Available Examinations</h2>
          <p className="text-slate-500">Browse and enroll in certified exams</p>
        </div>
        <div className="relative hidden md:block">
          <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search exams..." 
            className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map(exam => (
          <div key={exam.id} className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                {exam.title[0]}
              </div>
              <div className="flex items-center gap-1 text-slate-400 text-sm">
                <Clock className="w-4 h-4" />
                {exam.timeLimitMinutes}m
              </div>
            </div>
            <h3 className="text-lg font-bold mb-2 group-hover:text-blue-600 transition-colors">{exam.title}</h3>
            <p className="text-slate-500 text-sm mb-6 flex-1">{exam.description}</p>
            <div className="flex items-center justify-between pt-6 border-t border-slate-50">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {exam.questions.length} Questions
              </span>
              <button 
                onClick={() => setTakingExam(exam)}
                className="px-6 py-2 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Start Now
              </button>
            </div>
          </div>
        ))}
        {exams.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <HelpCircle className="w-8 h-8" />
            </div>
            <p className="text-slate-400">No exams have been published yet.</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderBlockchain = () => (
    <div className="space-y-8">
       <div>
          <h2 className="text-3xl font-bold">Verified Ledger</h2>
          <p className="text-slate-500">Real-time blockchain logs monitoring data integrity</p>
        </div>
        
        <div className="space-y-4">
          {blockchainService.getChain().map((block, i) => (
            <div key={block.hash} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row">
              <div className="md:w-16 bg-slate-900 text-white flex items-center justify-center py-4 md:py-0 font-mono font-bold text-xl">
                #{block.index}
              </div>
              <div className="flex-1 p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block mb-1">Hash</span>
                      <p className="text-xs font-mono text-blue-600 break-all bg-blue-50 p-2 rounded border border-blue-100">
                        {block.hash}
                      </p>
                   </div>
                   <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block mb-1">Previous Hash</span>
                      <p className="text-xs font-mono text-slate-500 break-all bg-slate-50 p-2 rounded border border-slate-100">
                        {block.previousHash}
                      </p>
                   </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block mb-2">Block Data</span>
                  <pre className="text-xs text-slate-700 overflow-x-auto">
                    {JSON.stringify(block.data, null, 2)}
                  </pre>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <span>Timestamp: {new Date(block.timestamp).toLocaleString()}</span>
                  <span className="text-green-600">Seal Status: Verified Integrity</span>
                </div>
              </div>
            </div>
          ))}
        </div>
    </div>
  );

  const CreateExamModal = () => {
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [time, setTime] = useState(30);
    const [questions, setQuestions] = useState<Question[]>([]);

    const addQuestion = () => {
      setQuestions([...questions, {
        id: Math.random().toString(),
        text: '',
        options: ['', '', '', ''],
        correctOption: 0
      }]);
    };

    const handleSave = () => {
      const newExam: Exam = {
        id: Math.random().toString(36).substr(2, 9),
        title,
        description: desc,
        timeLimitMinutes: time,
        questions,
        isPublished: true,
        createdAt: Date.now()
      };
      db.saveExam(newExam);
      setShowCreateModal(false);
      setActiveTab('exams');
    };

    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in duration-300">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center shrink-0">
            <h2 className="text-2xl font-bold">Design New Examination</h2>
            <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
              <XCircle className="w-6 h-6 text-slate-400" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Exam Title</label>
                <input 
                  value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Cybersecurity Fundamentals" 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Time Limit (Minutes)</label>
                <input 
                  type="number" value={time} onChange={e => setTime(parseInt(e.target.value))}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-slate-700">Description</label>
                <textarea 
                   value={desc} onChange={e => setDesc(e.target.value)}
                   rows={2} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">MCQ Questions</h3>
                <button 
                  onClick={addQuestion}
                  className="flex items-center gap-2 text-blue-600 font-bold hover:underline"
                >
                  <Plus className="w-4 h-4" /> Add Question
                </button>
              </div>

              {questions.map((q, idx) => (
                <div key={idx} className="p-6 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-bold">Q{idx+1}</span>
                    <input 
                      value={q.text} 
                      onChange={e => {
                        const newQs = [...questions];
                        newQs[idx].text = e.target.value;
                        setQuestions(newQs);
                      }}
                      placeholder="Enter question text..." 
                      className="flex-1 p-2 border-b border-slate-200 focus:border-blue-500 outline-none text-lg font-medium"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-10">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-3">
                        <input 
                          type="radio" name={`correct-${idx}`} checked={q.correctOption === oIdx}
                          onChange={() => {
                            const newQs = [...questions];
                            newQs[idx].correctOption = oIdx;
                            setQuestions(newQs);
                          }}
                        />
                        <input 
                          value={opt}
                          onChange={e => {
                            const newQs = [...questions];
                            newQs[idx].options[oIdx] = e.target.value;
                            setQuestions(newQs);
                          }}
                          placeholder={`Option ${oIdx + 1}`}
                          className="flex-1 p-2 bg-slate-50 rounded border border-slate-100 outline-none text-sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
            <button onClick={() => setShowCreateModal(false)} className="px-6 py-2 text-slate-500 font-bold hover:text-slate-700">Cancel</button>
            <button 
              onClick={handleSave}
              className="px-8 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
            >
              Publish Exam
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout 
      user={currentUser!} 
      onLogout={() => { setIsAuth(false); setCurrentUser(null); setPendingRole(null); }}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'exams' && renderExams()}
      {activeTab === 'blockchain' && renderBlockchain()}
      {activeTab === 'settings' && (
        <div className="py-12 text-center">
          <Settings className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold">System Settings</h2>
          <p className="text-slate-500">Configure global parameters and security thresholds.</p>
        </div>
      )}
      {showCreateModal && <CreateExamModal />}
    </Layout>
  );
};

export default App;
