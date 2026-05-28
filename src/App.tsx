import { useState, useEffect } from 'react';
import { User, PedagogicalResource, Assessment, StudentSubmission, Announcement, CalendarEvent, TutoringQuestion } from './types';
import { DEFAULT_USERS, DEFAULT_RESOURCES, DEFAULT_ASSESSMENTS, DEFAULT_SUBMISSIONS, DEFAULT_ANNOUNCEMENTS, ACADEMIC_EVENTS } from './data';

import AuthPage from './components/AuthPage';
import AdminDashboard from './components/AdminDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import AssessmentRunner from './components/AssessmentRunner';
import AiAssistant from './components/AiAssistant';

import { Shield, Sparkles, Bell, HelpCircle, Heart, Moon, Sun, Laptop } from 'lucide-react';

export default function App() {
  // 1. Core State databases
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [resources, setResources] = useState<PedagogicalResource[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [tutoringQuestions, setTutoringQuestions] = useState<TutoringQuestion[]>([]);

  // 2. Navigation / Popup triggers
  const [activeAssessment, setActiveAssessment] = useState<Assessment | null>(null);
  const [showAiTutor, setShowAiTutor] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // 3. Load from localStorage or set defaults
  useEffect(() => {
    // Users database
    const cachedUsers = localStorage.getItem('educonnect_users');
    if (cachedUsers) {
      setUsers(JSON.parse(cachedUsers));
    } else {
      setUsers(DEFAULT_USERS);
      localStorage.setItem('educonnect_users', JSON.stringify(DEFAULT_USERS));
    }

    // Resources database
    const cachedRes = localStorage.getItem('educonnect_resources');
    if (cachedRes) {
      setResources(JSON.parse(cachedRes));
    } else {
      setResources(DEFAULT_RESOURCES);
      localStorage.setItem('educonnect_resources', JSON.stringify(DEFAULT_RESOURCES));
    }

    // Assessments database
    const cachedAss = localStorage.getItem('educonnect_assessments');
    if (cachedAss) {
      setAssessments(JSON.parse(cachedAss));
    } else {
      setAssessments(DEFAULT_ASSESSMENTS);
      localStorage.setItem('educonnect_assessments', JSON.stringify(DEFAULT_ASSESSMENTS));
    }

    // Submissions database
    const cachedSubs = localStorage.getItem('educonnect_submissions');
    if (cachedSubs) {
      setSubmissions(JSON.parse(cachedSubs));
    } else {
      setSubmissions(DEFAULT_SUBMISSIONS);
      localStorage.setItem('educonnect_submissions', JSON.stringify(DEFAULT_SUBMISSIONS));
    }

    // Announcements database
    const cachedAnnArr = localStorage.getItem('educonnect_announcements');
    if (cachedAnnArr) {
      setAnnouncements(JSON.parse(cachedAnnArr));
    } else {
      setAnnouncements(DEFAULT_ANNOUNCEMENTS);
      localStorage.setItem('educonnect_announcements', JSON.stringify(DEFAULT_ANNOUNCEMENTS));
    }

    // Tutoring database
    const cachedQuestions = localStorage.getItem('educonnect_tutoring_questions');
    if (cachedQuestions) {
      setTutoringQuestions(JSON.parse(cachedQuestions));
    } else {
      const initialTutoring: TutoringQuestion[] = [
        {
          id: 'tq_1',
          studentId: 'student_1',
          studentName: 'Yao AWOBI',
          studentClassLevel: 'Tle D',
          title: 'Théorème des Valeurs Intermédiaires (TVI)',
          text: 'Bonjour, je n\'arrive pas à comprendre pourquoi la fonction doit être strictement monotone pour assurer l\'unicité de la solution de f(x) = 0 dans le TVI. Est-ce obligatoire si on veut juste prouver l\'existence ?',
          subject: 'Mathématiques',
          resourceId: 'res_1',
          resourceTitle: 'Cours Complet: Limites et Continuité des Fonctions',
          createdAt: '2026-05-27T14:20:00Z',
          isAnswered: true,
          replies: [
            {
              id: 'tr_1',
              authorId: 'teacher_1',
              authorName: 'M. Komi AMAYI',
              authorRole: 'TEACHER',
              text: 'Bonjour Yao. Absolument pas ! Pour prouver l\'existence d\'au moins une solution, la seule hypothèse essentielle est la CONTINUITÉ de la fonction f sur [a, b] de telle sorte que f(a) et f(b) soient de signes contraires. La monotonie stricte est requise UNIQUE-MENT pour garantir l\'UNICITÉ de cette solution.',
              createdAt: '2026-05-27T16:05:00Z',
              helpfulVotes: 3,
              helpfulUserIds: ['student_2']
            }
          ],
          helpfulCount: 2,
          helpfulUserIds: ['student_2']
        },
        {
          id: 'tq_2',
          studentId: 'student_2',
          studentName: 'Esther FOLI',
          studentClassLevel: '1ère G2',
          title: 'Différence entre Journal et Balance',
          text: 'Est-ce que toutes les opérations saisies dans le livre journal doivent se retrouver obligatoirement dans la balance de vérification en fin de période ?',
          subject: 'Comptabilité générale',
          resourceId: 'res_2',
          resourceTitle: 'Système d\'Enregistrement Comptable: Journal et Balance',
          createdAt: '2026-05-28T08:10:00Z',
          isAnswered: false,
          replies: [],
          helpfulCount: 0,
          helpfulUserIds: []
        }
      ];
      setTutoringQuestions(initialTutoring);
      localStorage.setItem('educonnect_tutoring_questions', JSON.stringify(initialTutoring));
    }

    // Calendar
    setCalendarEvents(ACADEMIC_EVENTS);

    // Dark Mode check
    const cachedDark = localStorage.getItem('educonnect_dark_mode');
    if (cachedDark === 'true') {
      setDarkMode(true);
    }
  }, []);

  // Sync utilities
  const updateUsersDb = (updated: User[]) => {
    setUsers(updated);
    localStorage.setItem('educonnect_users', JSON.stringify(updated));
  };

  const updateResourcesDb = (updated: PedagogicalResource[]) => {
    setResources(updated);
    localStorage.setItem('educonnect_resources', JSON.stringify(updated));
  };

  const updateAssessmentsDb = (updated: Assessment[]) => {
    setAssessments(updated);
    localStorage.setItem('educonnect_assessments', JSON.stringify(updated));
  };

  const updateSubmissionsDb = (updated: StudentSubmission[]) => {
    setSubmissions(updated);
    localStorage.setItem('educonnect_submissions', JSON.stringify(updated));
  };

  const updateAnnouncementsDb = (updated: Announcement[]) => {
    setAnnouncements(updated);
    localStorage.setItem('educonnect_announcements', JSON.stringify(updated));
  };

  const updateTutoringQuestionsDb = (updated: TutoringQuestion[]) => {
    setTutoringQuestions(updated);
    localStorage.setItem('educonnect_tutoring_questions', JSON.stringify(updated));
  };

  // State modification Handlers triggered by child dashboards
  const handleRegisterUser = (newUser: User) => {
    const nextArr = [...users, newUser];
    updateUsersDb(nextArr);
  };

  // ADMIN OPERATIONS
  const handleVerifyTeacher = (teacherId: string, status: boolean) => {
    const updated = users.map(u => {
      if (u.id === teacherId) {
        return { ...u, isVerifiedTeacher: status };
      }
      return u;
    });
    updateUsersDb(updated);
  };

  const handleApproveResource = (resourceId: string, isApproved: boolean, feedback?: string) => {
    const updated = resources.map(r => {
      if (r.id === resourceId) {
        return { 
          ...r, 
          status: isApproved ? 'APPROVED' as const : 'REJECTED' as const,
          feedback: feedback || undefined
        };
      }
      return r;
    });
    updateResourcesDb(updated);
  };

  const handleAddAnnouncement = (newAnn: Announcement) => {
    const nextArr = [newAnn, ...announcements];
    updateAnnouncementsDb(nextArr);
  };

  // TEACHER OPERATIONS
  const handleAddResource = (newRes: PedagogicalResource) => {
    const nextArr = [newRes, ...resources];
    updateResourcesDb(nextArr);
  };

  const handleDeleteResource = (resId: string) => {
    const nextArr = resources.filter(r => r.id !== resId);
    updateResourcesDb(nextArr);
  };

  const handleAddAssessment = (newAss: Assessment) => {
    const nextArr = [newAss, ...assessments];
    updateAssessmentsDb(nextArr);
  };

  const handleDeleteAssessment = (assId: string) => {
    const nextArr = assessments.filter(a => a.id !== assId);
    updateAssessmentsDb(nextArr);
  };

  const handleGradeSubmission = (submissionId: string, finalScore: number, feedback: string) => {
    const updated = submissions.map(s => {
      if (s.id === submissionId) {
        return { 
          ...s, 
          score: finalScore, 
          teacherFeedback: feedback, 
          gradedByTeacher: true 
        };
      }
      return s;
    });
    updateSubmissionsDb(updated);
  };

  // STUDENT OPERATIONS
  const handleFinishSubmission = (newSubmission: StudentSubmission) => {
    const nextArr = [newSubmission, ...submissions];
    updateSubmissionsDb(nextArr);

    // Gamification points calculation
    const isPerfect = newSubmission.score === newSubmission.maxScore;
    const isGoodScore = newSubmission.score >= (newSubmission.maxScore * 0.6); // 12/20 or more
    
    let pointsToAdd = 100; // Base completion XP for submission
    if (isGoodScore) {
      pointsToAdd += Math.round((newSubmission.score / newSubmission.maxScore) * 100); // extra up to +100 XP
    }
    
    const updatedUsers = users.map(u => {
      if (u.id === newSubmission.studentId) {
        const currentPoints = u.points || 0;
        const newPoints = currentPoints + pointsToAdd;
        const currentBadges = u.badges || [];
        const nextBadges = [...currentBadges];
        
        if (isPerfect && !nextBadges.includes('perfect_score')) {
          nextBadges.push('perfect_score');
        }
        if (newPoints >= 500 && !nextBadges.includes('super_student')) {
          nextBadges.push('super_student');
        }
        if (newPoints >= 200 && !nextBadges.includes('first_steps')) {
          nextBadges.push('first_steps');
        }
        
        const updatedUser = {
          ...u,
          points: newPoints,
          badges: nextBadges
        };
        
        if (currentUser && currentUser.id === u.id) {
          setCurrentUser(updatedUser);
        }
        return updatedUser;
      }
      return u;
    });
    
    updateUsersDb(updatedUsers);
    setActiveAssessment(null);
  };

  const handleCompleteLesson = (studentId: string, resourceId: string) => {
    const updatedUsers = users.map(u => {
      if (u.id === studentId) {
        const completedArr = u.completedLessons || [];
        if (completedArr.includes(resourceId)) return u; // Already completed
        
        const nextCompleted = [...completedArr, resourceId];
        const currentPoints = u.points || 0;
        const newPoints = currentPoints + 55; // +55 XP per lesson completed
        const currentBadges = u.badges || [];
        const nextBadges = [...currentBadges];
        
        if (!nextBadges.includes('speed_learner')) {
          nextBadges.push('speed_learner');
        }
        if (newPoints >= 500 && !nextBadges.includes('super_student')) {
          nextBadges.push('super_student');
        }
        
        const updatedUser = {
          ...u,
          points: newPoints,
          badges: nextBadges,
          completedLessons: nextCompleted
        };
        
        if (currentUser && currentUser.id === u.id) {
          setCurrentUser(updatedUser);
        }
        return updatedUser;
      }
      return u;
    });
    updateUsersDb(updatedUsers);
  };

  // TUTORING MODULE CRUD OPERATIONS
  const handleAddTutoringQuestion = (newQuestion: TutoringQuestion) => {
    const nextArr = [newQuestion, ...tutoringQuestions];
    updateTutoringQuestionsDb(nextArr);
  };

  const handleAnswerTutoringQuestion = (
    questionId: string,
    replyText: string,
    authorId: string,
    authorName: string,
    authorRole: 'TEACHER' | 'STUDENT'
  ) => {
    const updated = tutoringQuestions.map(q => {
      if (q.id === questionId) {
        const newReply = {
          id: `tr_${Date.now()}`,
          authorId,
          authorName,
          authorRole,
          text: replyText,
          createdAt: new Date().toISOString(),
          helpfulVotes: 0,
          helpfulUserIds: []
        };
        return {
          ...q,
          isAnswered: authorRole === 'TEACHER' ? true : q.isAnswered,
          replies: [...q.replies, newReply]
        };
      }
      return q;
    });
    updateTutoringQuestionsDb(updated);

    // Give points for answering a question if student!
    if (authorRole === 'STUDENT') {
      const updatedUsers = users.map(u => {
        if (u.id === authorId) {
          const currentPoints = u.points || 0;
          const newPoints = currentPoints + 30; // +30 XP for contributing helpful feedback/answers
          const updatedUser = {
            ...u,
            points: newPoints
          };
          if (currentUser && currentUser.id === u.id) {
            setCurrentUser(updatedUser);
          }
          return updatedUser;
        }
        return u;
      });
      updateUsersDb(updatedUsers);
    }
  };

  const handleMarkAsAnswered = (questionId: string, isAnswered: boolean) => {
    const updated = tutoringQuestions.map(q => {
      if (q.id === questionId) {
        return { ...q, isAnswered };
      }
      return q;
    });
    updateTutoringQuestionsDb(updated);
  };

  const handleVoteQuestionHelpful = (questionId: string, userId: string) => {
    const updated = tutoringQuestions.map(q => {
      if (q.id === questionId) {
        const hasVoted = q.helpfulUserIds.includes(userId);
        const helpfulUserIds = hasVoted 
          ? q.helpfulUserIds.filter(id => id !== userId) // toggle off
          : [...q.helpfulUserIds, userId]; // toggle on
        
        // Award points to the asker of the helpful question if they get helpful reactions (+15 XP)
        if (!hasVoted) {
          setTimeout(() => {
            const updatedUsers = users.map(u => {
              if (u.id === q.studentId) {
                const currentPoints = u.points || 0;
                const newPoints = currentPoints + 15;
                const updatedUser = { ...u, points: newPoints };
                if (currentUser && currentUser.id === u.id) {
                  setCurrentUser(updatedUser);
                }
                return updatedUser;
              }
              return u;
            });
            updateUsersDb(updatedUsers);
          }, 0);
        }

        return {
          ...q,
          helpfulCount: helpfulUserIds.length,
          helpfulUserIds
        };
      }
      return q;
    });
    updateTutoringQuestionsDb(updated);
  };

  const handleVoteReplyHelpful = (questionId: string, replyId: string, userId: string) => {
    const updated = tutoringQuestions.map(q => {
      if (q.id === questionId) {
        const nextReplies = q.replies.map(r => {
          if (r.id === replyId) {
            const hasVoted = r.helpfulUserIds.includes(userId);
            const helpfulUserIds = hasVoted
              ? r.helpfulUserIds.filter(id => id !== userId)
              : [...r.helpfulUserIds, userId];
            
            // Give award points to the replier if student (+25 XP)
            if (!hasVoted && r.authorRole === 'STUDENT') {
              setTimeout(() => {
                const updatedUsers = users.map(u => {
                  if (u.id === r.authorId) {
                    const currentPoints = u.points || 0;
                    const newPoints = currentPoints + 25;
                    const badges = u.badges || [];
                    const nextBadges = [...badges];
                    if (!nextBadges.includes('helpful_tutor')) {
                      nextBadges.push('helpful_tutor');
                    }
                    const updatedUser = { ...u, points: newPoints, badges: nextBadges };
                    if (currentUser && currentUser.id === u.id) {
                      setCurrentUser(updatedUser);
                    }
                    return updatedUser;
                  }
                  return u;
                });
                updateUsersDb(updatedUsers);
              }, 0);
            }

            return {
              ...r,
              helpfulVotes: helpfulUserIds.length,
              helpfulUserIds
            };
          }
          return r;
        });
        return { ...q, replies: nextReplies };
      }
      return q;
    });
    updateTutoringQuestionsDb(updated);
  };

  const handleLogOut = () => {
    setCurrentUser(null);
    setShowAiTutor(false);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    localStorage.setItem('educonnect_dark_mode', String(!darkMode));
  };

  // If student is actively composing an evaluation, HIDE ALL layout, menus to fully immerse them and avoid tab warning interruptions!
  if (activeAssessment && currentUser) {
    return (
      <div className={darkMode ? 'dark bg-slate-950 min-h-screen' : 'bg-slate-50 min-h-screen'}>
        <AssessmentRunner
          assessment={activeAssessment}
          studentId={currentUser.id}
          studentName={`${currentUser.firstName} ${currentUser.lastName}`}
          onFinishSubmission={handleFinishSubmission}
          onCancel={() => setActiveAssessment(null)}
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'} transition-colors duration-200`}>
      {/* Dynamic top message banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-yellow-550 to-red-650 text-white text-center py-1.5 px-4 text-[10px] font-bold tracking-widest uppercase shadow-sm flex items-center justify-center gap-2">
        <span className="bg-red-700 text-white px-2 py-0.5 rounded text-[8px] border border-red-500 font-black">TOGO</span>
        <span>RÉPUBLIQUE TOGOLAISE</span>
      </div>

      {/* Global utility bar if user is logged in */}
      {currentUser && (
        <nav className={`bg-white shadow-xs border-b border-gray-150 ${darkMode ? 'bg-slate-900 border-slate-800' : ''}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-14 items-center">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-blue-900 tracking-tight flex items-center gap-1">
                  <span className="text-emerald-500 font-extrabold font-mono">L.H.</span> 
                  EDUCONNECT
                </span>
                <span className="hidden md:inline px-2 py-0.5 rounded bg-slate-100 text-[9px] font-bold text-slate-500 uppercase font-mono border">
                  v2.5.0-Release
                </span>
              </div>

              {/* Utility actions */}
              <div className="flex items-center gap-3">
                {/* Light-Dark switch */}
                <button
                  onClick={toggleDarkMode}
                  className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-500 transition-colors dark:hover:bg-slate-850 dark:text-slate-400"
                  title="Changer de thème"
                >
                  {darkMode ? <Sun className="h-4.5 w-4.5 text-yellow-500" /> : <Moon className="h-4.5 w-4.5 text-slate-700" />}
                </button>

                {/* Institution Bulletin bell */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-500 transition-colors relative dark:hover:bg-slate-850 dark:text-slate-400"
                  >
                    <Bell className="h-4.5 w-4.5" />
                    {announcements.length > 0 && (
                      <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-gray-100 dark:border-slate-800 p-4 z-40 space-y-3">
                      <div className="flex justify-between items-center border-b pb-1.5 mb-1">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">Avis d&apos;Établissement</h4>
                        <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded font-bold font-mono text-slate-500">{announcements.length}</span>
                      </div>
                      <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1">
                        {announcements.map(ann => (
                          <div key={ann.id} className="text-xs space-y-1">
                            <h5 className="font-bold text-blue-900 dark:text-blue-400">{ann.title}</h5>
                            <p className="text-slate-500 leading-normal">{ann.content}</p>
                            <span className="text-[9px] text-slate-400 font-mono italic">Le {new Date(ann.createdAt).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* AI companion button trigger */}
                <button
                  onClick={() => setShowAiTutor(!showAiTutor)}
                  className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors border border-emerald-100 hover:bg-emerald-100 dark:bg-emerald-900/15 dark:border-emerald-800/40 dark:text-emerald-400"
                >
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  <span className="hidden sm:inline">Tuteur AI</span>
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Main viewport area splits screen if AI assistant is active */}
      <div className="flex">
        {/* Dashboards viewport router */}
        <div className={`flex-1 transition-all ${showAiTutor ? 'max-w-[70%]' : 'w-full'}`}>
          {!currentUser ? (
            <AuthPage
              onLoginSuccess={setCurrentUser}
              users={users}
              onRegisterUser={handleRegisterUser}
            />
          ) : (
            <>
              {currentUser.role === 'ADMIN' && (
                <AdminDashboard
                  adminUser={currentUser}
                  users={users}
                  onVerifyTeacher={handleVerifyTeacher}
                  resources={resources}
                  onApproveResource={handleApproveResource}
                  announcements={announcements}
                  onAddAnnouncement={handleAddAnnouncement}
                  calendarEvents={calendarEvents}
                  onLogOut={handleLogOut}
                />
              )}

              {currentUser.role === 'TEACHER' && (
                <TeacherDashboard
                  teacherUser={currentUser}
                  resources={resources}
                  onAddResource={handleAddResource}
                  onDeleteResource={handleDeleteResource}
                  assessments={assessments}
                  onAddAssessment={handleAddAssessment}
                  onDeleteAssessment={handleDeleteAssessment}
                  submissions={submissions}
                  onGradeSubmission={handleGradeSubmission}
                  announcements={announcements}
                  onAddAnnouncement={handleAddAnnouncement}
                  onLogOut={handleLogOut}
                  tutoringQuestions={tutoringQuestions}
                  onAnswerQuestion={handleAnswerTutoringQuestion}
                  onMarkAsAnswered={handleMarkAsAnswered}
                />
              )}

              {currentUser.role === 'STUDENT' && (
                <StudentDashboard
                  studentUser={currentUser}
                  resources={resources}
                  assessments={assessments}
                  submissions={submissions.filter(s => s.studentId === currentUser.id)}
                  allSubmissions={submissions}
                  calendarEvents={calendarEvents}
                  onStartAssessment={setActiveAssessment}
                  onOpenAiTutor={() => setShowAiTutor(true)}
                  onLogOut={handleLogOut}
                  users={users}
                  tutoringQuestions={tutoringQuestions}
                  onAddQuestion={handleAddTutoringQuestion}
                  onAnswerQuestion={handleAnswerTutoringQuestion}
                  onMarkAsAnswered={handleMarkAsAnswered}
                  onVoteQuestionHelpful={handleVoteQuestionHelpful}
                  onVoteReplyHelpful={handleVoteReplyHelpful}
                  onCompleteLesson={handleCompleteLesson}
                />
              )}
            </>
          )}
        </div>

        {/* Side slideout AI bot */}
        {showAiTutor && currentUser && (
          <div className="w-[30%] shrink-0 h-[calc(100vh-60px)] sticky top-14">
            <AiAssistant
              currentUser={currentUser}
              onClose={() => setShowAiTutor(false)}
            />
          </div>
        )}
      </div>

      {/* Footer conformances */}
      {!activeAssessment && (
        <footer className={`bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-center text-xs mt-12 py-10 space-y-2`}>
          <div className="max-w-4xl mx-auto px-4">
            <p className="font-bold tracking-wider text-slate-200">LYCÉE HEDZRANAWOE EDUCONNECT TOGO</p>
            <p className="text-[10px] text-slate-550 leading-relaxed font-normal">
              Portail développé en conformité avec les directives sur l&apos;économie numérique et la souveraineté pédagogique des collèges et lycées du Togo. Propulsé par l&apos;intelligence artificielle du modèle de langage Gemini.
            </p>
            <p className="text-[9px] text-slate-600 mt-2 font-mono">
              © {new Date().getFullYear()} - Tous droits réservés. République Togolaise.
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
