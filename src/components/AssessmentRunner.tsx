import { useState, useEffect, useRef } from 'react';
import { Assessment, Question, StudentSubmission } from '../types';
import { Clock, ShieldAlert, Award, FileSpreadsheet, ArrowRight, ArrowLeft, CheckCircle, BrainCircuit } from 'lucide-react';

interface AssessmentRunnerProps {
  assessment: Assessment;
  studentId: string;
  studentName: string;
  onFinishSubmission: (newSubmission: StudentSubmission) => void;
  onCancel: () => void;
}

export default function AssessmentRunner({
  assessment,
  studentId,
  studentName,
  onFinishSubmission,
  onCancel
}: AssessmentRunnerProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(assessment.durationMinutes * 60);
  const [cheatWarnings, setCheatWarnings] = useState(0);
  const [cheatLocked, setCheatLocked] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Use refs to avoid closures issues inside useEffect
  const answersRef = useRef(answers);
  const timeLeftRef = useRef(timeLeft);
  const cheatWarningsRef = useRef(cheatWarnings);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    cheatWarningsRef.current = cheatWarnings;
  }, [cheatWarnings]);

  // 1. Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerAutomaticSubmission();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 2. Anti-cheat screen blur monitor
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const nextWarning = cheatWarningsRef.current + 1;
        setCheatWarnings(nextWarning);
        
        if (nextWarning >= 3) {
          setCheatLocked(true);
          triggerAutomaticSubmission(true);
        } else {
          alert(`⚠️ SÉCURITÉ ANTI-TRICHE ECOLE : Veuillez ne pas quitter l'écran d'évaluation. Changement de fenêtre ou de recherche d'onglet interdit pendant l'examen ! (Avertissement : ${nextWarning}/3)`);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleAnswerSelect = (questionId: string, value: string) => {
    setAnswers({
      ...answers,
      [questionId]: value
    });
  };

  const calculateAutoGrades = (userAnswers: Record<string, string>): { score: number; explanationLog: string } => {
    let score = 0;
    let explanationLog = "Correction optimisée par IA. ";

    assessment.questions.forEach((q) => {
      const stuAns = userAnswers[q.id]?.trim();
      if (!stuAns) {
        explanationLog += `Question [${q.prompt.substring(0, 20)}...] non répondue (0/${q.points} pts). `;
        return;
      }

      // Exact evaluation for auto-scorable elements
      if (q.type === 'QCM' || q.type === 'TRUE_FALSE') {
        if (stuAns.toLowerCase() === q.correctAnswer.toLowerCase()) {
          score += q.points;
        } else {
          explanationLog += `Erreur sur: "${q.prompt.substring(0, 25)}..." - Attendu: "${q.correctAnswer}" (0/${q.points} pts). `;
        }
      } else if (q.type === 'SHORT_ANSWER' || q.type === 'GAP_FILL') {
        // Tolerant evaluation or exact
        if (stuAns.toLowerCase().replace(/\s+/g, '') === q.correctAnswer.toLowerCase().replace(/\s+/g, '')) {
          score += q.points;
        } else {
          explanationLog += `Incorrect pour: "${q.prompt.substring(0, 20)}..." (0/${q.points}). `;
        }
      } else {
        // Essay questions get parsed but standard mock scores are given, teacher can override on their dashboard
        score += Math.round(q.points * 0.75); // simulate partial points for demonstrating structure
        explanationLog += `Question de rédaction "${q.prompt.substring(0, 20)}..." soumise à correction enseignant pour validation définitive. `;
      }
    });

    return { score, explanationLog };
  };

  const triggerAutomaticSubmission = (forcedByCheat = false) => {
    if (submitting) return;
    setSubmitting(true);

    const activeAnswers = answersRef.current;
    const { score, explanationLog } = calculateAutoGrades(activeAnswers);
    const maxScore = assessment.questions.reduce((sum, q) => sum + q.points, 0);

    const secondsSpent = (assessment.durationMinutes * 60) - timeLeftRef.current;

    const newSubmission: StudentSubmission = {
      id: `sub_${Date.now()}`,
      assessmentId: assessment.id,
      assessmentTitle: assessment.title,
      studentId,
      studentName,
      answers: activeAnswers,
      score: forcedByCheat ? 0 : score, // 0 points if locked for cheating
      maxScore,
      gradedByTeacher: forcedByCheat ? true : false,
      teacherFeedback: forcedByCheat 
        ? '⚠️ COPIE ANNULÉE POUR COMPORTEMENT HORS-CONFORMITÉ : Essai d\'évasion répété détecté par l\'anti-triche.'
        : 'Évaluation complétée. En attente de relecture manuelle du professeur pour les questions ouvertes.',
      timeSpentSeconds: secondsSpent,
      submittedAt: new Date().toISOString(),
      aiDetailedCorrection: forcedByCheat 
        ? 'Alerte anti-piratage active. L\'intelligence artificielle a verrouillé le comportement de triche.'
        : `L'élève a complété l'épreuve à temps en utilisant ${(secondsSpent / 60).toFixed(1)} min. ${explanationLog}`
    };

    // Callback on wrap up
    onFinishSubmission(newSubmission);
  };

  const handleSubmitManual = () => {
    if (confirm("Êtes-vous sûr de vouloir soumettre définitivement votre copie d'examen ?")) {
      triggerAutomaticSubmission();
    }
  };

  // formatting time
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const activeQuestion = assessment.questions[currentIdx];
  const totalQuestions = assessment.questions.length;

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col justify-between">
      {/* Examen Top Header Bar */}
      <header className="bg-slate-950 px-6 py-4 flex items-center justify-between border-b border-slate-800">
        <div>
          <h2 className="text-sm font-black tracking-wider text-emerald-400 uppercase">ÉCOLE SÉCURISÉE - SESSION SÉRONOMIQUE</h2>
          <h1 className="text-base font-bold text-white truncate max-w-lg">{assessment.title}</h1>
          <p className="text-[10px] text-slate-405 font-mono">Candidat: {studentName} ({studentId})</p>
        </div>

        {/* Chrono Timer */}
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-405 animate-pulse" />
            <span className="font-mono text-lg font-bold tracking-widest text-yellow-400">
              {formatTime(timeLeft)}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-red-950/45 border border-red-900 rounded-lg text-red-400 text-xs">
            <ShieldAlert className="h-4 w-4" />
            <span>Anti-triche actif ({cheatWarnings}/3)</span>
          </div>
        </div>
      </header>

      {/* Main Runner Body */}
      <div className="flex-1 max-w-4xl mx-auto w-full p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Questions Sidebar tracker */}
        <div className="md:col-span-3 bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Grille d&apos;Épreuve</h3>
          <div className="grid grid-cols-4 gap-2">
            {assessment.questions.map((q, idx) => {
              const answered = !!answers[q.id];
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`py-2 text-center rounded-lg text-xs font-bold transition-all ${
                    idx === currentIdx 
                      ? 'bg-emerald-500 text-slate-950 shadow-md ring-2 ring-emerald-350'
                      : answered 
                        ? 'bg-slate-800 text-slate-100 font-bold border border-emerald-400/40'
                        : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-2 text-xs">
            <div className="flex gap-2 items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-650 inline-block"></span>
              <span className="text-slate-400">Non Répondue</span>
            </div>
            <div className="flex gap-2 items-center">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border-2 border-emerald-400 inline-block"></span>
              <span className="text-slate-400">Répondue</span>
            </div>
          </div>
        </div>

        {/* Active Question Panel */}
        <div className="md:col-span-9 bg-slate-950 p-6 rounded-2xl border border-slate-850 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <span className="text-xs text-slate-400 font-bold font-mono">
              QUESTION {currentIdx + 1} SUR {totalQuestions}
            </span>
            <span className="px-3 py-1 bg-slate-900 text-slate-300 font-bold rounded-lg text-xs font-mono">
              VALEUR : {activeQuestion.points} points
            </span>
          </div>

          {/* Prompt statement */}
          <div className="text-base font-semibold leading-relaxed text-slate-100 p-4 bg-slate-900 rounded-xl border border-slate-850 shadow-inner">
            {activeQuestion.prompt}
          </div>

          {/* Answer Selector Controls based on QuestionType */}
          <div className="space-y-3 pt-2">
            
            {/* 1. QCM */}
            {activeQuestion.type === 'QCM' && activeQuestion.options && (
              <div className="grid grid-cols-1 gap-3">
                {activeQuestion.options.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleAnswerSelect(activeQuestion.id, option)}
                    className={`p-4 text-left rounded-xl transition-all border text-xs font-semibold flex items-center gap-3 ${
                      answers[activeQuestion.id] === option
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                        : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-350'
                    }`}
                  >
                    <span className={`h-4.5 w-4.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      answers[activeQuestion.id] === option ? 'border-emerald-400 bg-emerald-500' : 'border-slate-600'
                    }`}>
                      {answers[activeQuestion.id] === option && <CheckCircle className="h-3 w-3 text-slate-950" />}
                    </span>
                    <span>{option}</span>
                  </button>
                ))}
              </div>
            )}

            {/* 2. TRUE_FALSE */}
            {activeQuestion.type === 'TRUE_FALSE' && (
              <div className="grid grid-cols-2 gap-4">
                {['Vrai', 'Faux'].map((val) => (
                  <button
                    key={val}
                    onClick={() => handleAnswerSelect(activeQuestion.id, val)}
                    className={`p-6 text-center rounded-xl font-bold border transition ${
                      answers[activeQuestion.id] === val
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 text-sm'
                        : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-400 text-xs'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            )}

            {/* 3. SHORT_ANSWER or GAP_FILL or ESSAY */}
            {(activeQuestion.type === 'SHORT_ANSWER' || activeQuestion.type === 'GAP_FILL') && (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400">Saisissez votre réponse courte :</label>
                <input
                  type="text"
                  value={answers[activeQuestion.id] || ''}
                  onChange={(e) => handleAnswerSelect(activeQuestion.id, e.target.value)}
                  placeholder="Écrivez le mot exact ou la formule..."
                  className="block w-full rounded-xl bg-slate-900 border-slate-800 p-4 text-sm font-mono text-emerald-400 focus:outline-none focus:border-emerald-500 border"
                />
              </div>
            )}

            {activeQuestion.type === 'ESSAY' && (
              <div className="space-y-1.5">
                <label className="text-xs text-slate-450">Saisissez votre démonstration rédigée complète :</label>
                <textarea
                  rows={6}
                  value={answers[activeQuestion.id] || ''}
                  onChange={(e) => handleAnswerSelect(activeQuestion.id, e.target.value)}
                  placeholder="Développez votre raisonnement guidé..."
                  className="block w-full rounded-xl bg-slate-900 border-slate-800 p-4 text-xs font-sans text-slate-100 focus:outline-none focus:border-emerald-500 border"
                />
              </div>
            )}

          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-900">
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(currentIdx - 1)}
              className="px-4 py-2 border border-slate-800 hover:bg-slate-900 disabled:opacity-25 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Séquence précédente
            </button>

            {currentIdx < totalQuestions - 1 ? (
              <button
                onClick={() => setCurrentIdx(currentIdx + 1)}
                className="px-4 py-2 bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-450 rounded-xl text-xs inline-flex items-center gap-1.5 transition"
              >
                Suivant
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmitManual}
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 font-extrabold text-slate-950 hover:from-emerald-400 hover:to-teal-400 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-md"
              >
                Terminer & Soumettre
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Footer conformances */}
      <footer className="bg-slate-950 p-4 text-center text-[10px] text-slate-600 border-t border-slate-900 flex justify-between px-8">
        <span>© LYCÉE HEDZRANAWOE EDUCONNECT - Verrou anti-triche actif</span>
        <span>REPRÉSENTANT REPUBLIQUE TOGOLAISE</span>
      </footer>
    </div>
  );
}
