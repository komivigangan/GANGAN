import React, { useState } from 'react';
import { User, PedagogicalResource, Assessment, StudentSubmission, Announcement, Question, QuestionType, TutoringQuestion } from '../types';
import { TOGO_LEVELS, TOGO_SERIES, ACADEMIC_SUBJECTS } from '../data';
import { Plus, Sparkles, BookOpen, Clock, FileText, Check, AlertTriangle, Play, HelpCircle, Eye, Trash, Award, Trash2, Send, ListCollapse, MessageSquare } from 'lucide-react';

interface TeacherDashboardProps {
  teacherUser: User;
  resources: PedagogicalResource[];
  onAddResource: (newRes: PedagogicalResource) => void;
  onDeleteResource: (resId: string) => void;
  assessments: Assessment[];
  onAddAssessment: (newAss: Assessment) => void;
  onDeleteAssessment: (assId: string) => void;
  submissions: StudentSubmission[];
  onGradeSubmission: (submissionId: string, finalScore: number, feedback: string) => void;
  announcements: Announcement[];
  onAddAnnouncement: (newAnn: Announcement) => void;
  onLogOut: () => void;
  tutoringQuestions: TutoringQuestion[];
  onAnswerQuestion: (qId: string, text: string, authId: string, authName: string, role: 'TEACHER' | 'STUDENT') => void;
  onMarkAsAnswered: (qId: string, solved: boolean) => void;
}

export default function TeacherDashboard({
  teacherUser,
  resources,
  onAddResource,
  onDeleteResource,
  assessments,
  onAddAssessment,
  onDeleteAssessment,
  submissions,
  onGradeSubmission,
  announcements,
  onAddAnnouncement,
  onLogOut,
  tutoringQuestions,
  onAnswerQuestion,
  onMarkAsAnswered
}: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState<'RESOURCES' | 'CREATE_ASSESSMENT' | 'SUBMISSIONS' | 'TUTORING'>('RESOURCES');

  // Resource Upload form state
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resType, setResType] = useState<PedagogicalResource['type']>('PDF');
  const [resLevel, setResLevel] = useState(TOGO_LEVELS[4]); // default 2nde S
  const [resSeries, setResSeries] = useState(TOGO_SERIES[0].code);
  const [resUploadName, setResUploadName] = useState('');
  const [resSuccess, setResSuccess] = useState('');

  // Manual Assessment draft state
  const [assTitle, setAssTitle] = useState('');
  const [assDesc, setAssDesc] = useState('');
  const [assDuration, setAssDuration] = useState(15);
  const [assLevel, setAssLevel] = useState(TOGO_LEVELS[4]);
  const [assSeries, setAssSeries] = useState(TOGO_SERIES[2].code); // D
  const [questions, setQuestions] = useState<Question[]>([]);
  
  // Custom manual question builder
  const [qPrompt, setQPrompt] = useState('');
  const [qType, setQType] = useState<QuestionType>('QCM');
  const [qOptions, setQOptions] = useState<string[]>(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState('');
  const [qExplan, setQExplan] = useState('');
  const [qPoints, setQPoints] = useState(4);

  // AI Automatic Question Generator inputs
  const [aiTheme, setAiTheme] = useState('');
  const [aiQty, setAiQty] = useState(3);
  const [aiQType, setAiQType] = useState<'QCM' | 'TRUE_FALSE' | 'SHORT_ANSWER'>('QCM');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState('');

  // Select submission to grade
  const [selectedSub, setSelectedSub] = useState<StudentSubmission | null>(null);
  const [manualGradeScore, setManualGradeScore] = useState(10);
  const [manualGradeFeedback, setManualGradeFeedback] = useState('');

  // Handlers
  const handleAddResourceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle || !resDesc) return;

    const newRes: PedagogicalResource = {
      id: `res_${Date.now()}`,
      title: resTitle,
      description: resDesc,
      type: resType,
      classLevel: resLevel,
      series: resSeries,
      subject: teacherUser.subjectTaught || 'Enseignement général',
      teacherId: teacherUser.id,
      teacherName: `M. ${teacherUser.lastName}`,
      fileSize: resUploadName ? '1.2 MB bg' : '450 KB',
      status: 'PENDING', // MUST BE PENDING, Awaiting admin checks
      downloadCount: 0,
      viewCount: 0,
      createdAt: new Date().toISOString()
    };

    onAddResource(newRes);
    setResTitle('');
    setResDesc('');
    setResUploadName('');
    setResSuccess('Votre ressource a bien été envoyée en attente de vérification par la direction.');
    setTimeout(() => setResSuccess(''), 4000);
  };

  const handleAddManualQuestion = () => {
    if (!qPrompt) return;

    const newQ: Question = {
      id: `q_${Date.now()}`,
      type: qType,
      prompt: qPrompt,
      options: (qType === 'QCM' || qType === 'TRUE_FALSE') ? qOptions.filter(o => o !== '') : undefined,
      correctAnswer: qCorrect,
      explanation: qExplan,
      points: Number(qPoints)
    };

    setQuestions([...questions, newQ]);
    setQPrompt('');
    setQCorrect('');
    setQExplan('');
    setQOptions(['', '', '', '']);
  };

  // Call the server-side Gemini AI question generation pipeline
  const handleGenerateAiQuiz = async () => {
    setIsGenerating(true);
    setAiError('');
    try {
      const response = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: teacherUser.subjectTaught,
          classLevel: assLevel,
          theme: aiTheme,
          numberOfQuestions: aiQty,
          questionType: aiQType
        })
      });

      if (!response.ok) {
        throw new Error('Impossible de se connecter au moteur pédagogique.');
      }

      const data = await response.json();
      if (data.questions && Array.isArray(data.questions)) {
        // Assign dynamic unique ids so they don't collision
        const formatted = data.questions.map((q: any, idx: number) => ({
          ...q,
          id: `ai_${Date.now()}_${idx}`
        }));
        setQuestions([...questions, ...formatted]);
        setAiTheme('');
      } else {
        setAiError('Réponse mal formatée renvoyée par le serveur.');
      }
    } catch (err: any) {
      setAiError(err.message || 'La génération IA a échoué.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assTitle || questions.length === 0) return;

    const newAss: Assessment = {
      id: `ass_${Date.now()}`,
      title: assTitle,
      description: assDesc,
      subject: teacherUser.subjectTaught || 'Mathématiques',
      classLevel: assLevel,
      series: assSeries,
      durationMinutes: assDuration,
      questions,
      teacherId: teacherUser.id,
      teacherName: `M. ${teacherUser.lastName}`,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days deadline
      isPublished: true,
      createdAt: new Date().toISOString()
    };

    onAddAssessment(newAss);
    setAssTitle('');
    setAssDesc('');
    setQuestions([]);
    setActiveTab('RESOURCES');
  };

  const handleSaveManualGrade = () => {
    if (!selectedSub) return;
    onGradeSubmission(selectedSub.id, Number(manualGradeScore), manualGradeFeedback);
    setSelectedSub(null);
    setManualGradeFeedback('');
  };

  // Filter lists
  const teacherResources = resources.filter(r => r.teacherId === teacherUser.id);
  const teacherAssessments = assessments.filter(a => a.teacherId === teacherUser.id);
  const teacherSubmissions = submissions.filter(s => {
    const assessment = assessments.find(a => a.id === s.assessmentId);
    return assessment?.teacherId === teacherUser.id;
  });

  return (
    <div className="bg-[#f8fafc] min-h-screen text-slate-850 font-sans">
      {/* Page Header */}
      <header className="bg-gradient-to-r from-[#1e3a8a] via-[#1e40af] to-[#0f172a] text-white shadow-md relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#10b981]/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 py-6 sm:px-8 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-2xl border border-white/15 shadow-inner">
              <BookOpen className="h-6 w-6 text-[#10b981]" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight font-display text-white uppercase sm:text-2xl">
                Portail Enseignant EduConnect
              </h1>
              <p className="text-xs text-slate-200 mt-0.5">
                Lycée Hedzranawoe | Professeur : <span className="text-white font-bold bg-white/10 px-2 py-0.5 rounded ml-1 font-display">M. {teacherUser.firstName} {teacherUser.lastName}</span> ({teacherUser.subjectTaught})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!teacherUser.isVerifiedTeacher && (
              <span className="px-3.5 py-1.5 bg-amber-500/20 text-amber-205 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 leading-none">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                Dossier en attente d&apos;approbation par la Direction
              </span>
            )}
            <button
              onClick={onLogOut}
              className="px-4 py-2 bg-slate-900 hover:bg-red-700 text-white border border-slate-800 rounded-2xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Primary Actions Portal */}
      <main className="max-w-7xl mx-auto px-6 py-8 sm:px-8 lg:px-8">
        {/* Tab switchers - Bento Pill Container */}
        <div className="flex gap-1 mb-8 bg-slate-200/60 p-1.5 rounded-2xl border border-slate-200/80 shadow-xs max-w-2xl overflow-x-auto">
          <button
            onClick={() => setActiveTab('RESOURCES')}
            className={`flex-1 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'RESOURCES' ? 'bg-[#1e3a8a] text-white shadow-xs' : 'text-slate-600 hover:bg-white/50'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Supports ({teacherResources.length})
          </button>
          
          <button
            onClick={() => setActiveTab('CREATE_ASSESSMENT')}
            className={`flex-1 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'CREATE_ASSESSMENT' ? 'bg-[#1e3a8a] text-white shadow-xs' : 'text-slate-600 hover:bg-white/50'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
            Évaluations ({teacherAssessments.length})
          </button>

          <button
            onClick={() => setActiveTab('SUBMISSIONS')}
            className={`flex-1 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'SUBMISSIONS' ? 'bg-[#1e3a8a] text-white shadow-xs' : 'text-slate-600 hover:bg-white/50'
            }`}
          >
            <Award className="h-4 w-4" />
            Notes ({teacherSubmissions.length})
          </button>

          <button
            onClick={() => setActiveTab('TUTORING')}
            className={`flex-1 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'TUTORING' ? 'bg-[#1e3a8a] text-white shadow-xs' : 'text-slate-600 hover:bg-white/50'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Tutorat FAQ ({tutoringQuestions.length})
          </button>
        </div>

        {/* C O N T E N T   S H E E T S */}

        {/* Tab 1: Mes ressources & dépôt */}
        {activeTab === 'RESOURCES' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Class publish form info */}
            <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 p-7 space-y-5 h-fit bento-card">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Publier un document</h3>
                <p className="text-xs text-slate-400 mt-1 leading-normal">Mettez à disposition des collèges et lycées des fiches pédagogiques, polycopiés ou exercices.</p>
              </div>

              <form onSubmit={handleAddResourceSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Titre explicite de la ressource</label>
                  <input
                    type="text"
                    required
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="ex: TD No. 2 - Fonctions Exponentielles"
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] border outline-none bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Courte description didactique</label>
                  <textarea
                    rows={3}
                    required
                    value={resDesc}
                    onChange={(e) => setResDesc(e.target.value)}
                    placeholder="Détaillez les compétences scolaires ciblées par ce cours..."
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] border outline-none bg-slate-50/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Format</label>
                    <select
                      value={resType}
                      onChange={(e) => setResType(e.target.value as PedagogicalResource['type'])}
                      className="mt-1.5 block w-full rounded-xl border-slate-200 bg-slate-50/50 p-3 text-xs focus:border-[#1e3a8a] border outline-none cursor-pointer"
                    >
                      <option value="PDF">Fichier PDF</option>
                      <option value="WORD">Fiche Word</option>
                      <option value="EXCEL">Modèle Excel</option>
                      <option value="VIDEO">Lien Vidéo (YouTube)</option>
                      <option value="FICHE">Fiche Pédagogique</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Classe</label>
                    <select
                      value={resLevel}
                      onChange={(e) => setResLevel(e.target.value)}
                      className="mt-1.5 block w-full rounded-xl border-slate-200 bg-slate-50/50 p-3 text-xs focus:border-[#1e3a8a] border outline-none cursor-pointer"
                    >
                      {TOGO_LEVELS.map(lvl => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Série académique applicable</label>
                  <select
                    value={resSeries}
                    onChange={(e) => setResSeries(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl border-slate-200 bg-slate-50/50 p-3 text-xs focus:border-[#1e3a8a] border outline-none cursor-pointer"
                  >
                    {TOGO_SERIES.map(se => (
                      <option key={se.code} value={se.code}>{se.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider mb-1.5">Téléverser la pièce jointe</label>
                  <div className="border border-dashed border-slate-300 rounded-2xl p-4.5 text-center bg-slate-50/70 hover:bg-slate-50 transition-colors cursor-pointer relative">
                    <input
                      type="file"
                      onChange={(e) => {
                        const files = e.target.files;
                        if (files && files[0]) {
                          setResUploadName(files[0].name);
                        }
                      }}
                      className="hidden"
                      id="doc-teacher-upload"
                    />
                    <label htmlFor="doc-teacher-upload" className="cursor-pointer text-xs text-[#1e3a8a] font-semibold flex flex-col items-center justify-center gap-1">
                      <Plus className="h-4 w-4 text-[#10b981]" />
                      <span>{resUploadName ? `✓ ${resUploadName}` : 'Sélectionner un fichier de cours'}</span>
                    </label>
                  </div>
                </div>

                {resSuccess && (
                  <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs leading-relaxed font-semibold border border-emerald-100">
                    {resSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#1e3a8a] hover:bg-[#152960] text-white rounded-2xl py-3 text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  Soumettre pour approbation administrative
                </button>
              </form>
            </div>

            {/* List teaching library */}
            <div className="lg:col-span-2 space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Mes Ressources Pédagogiques Publiées</h3>
                <p className="text-xs text-slate-400 mt-1">Suivez le statut de livraison de vos supports didactiques.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {teacherResources.map((res) => (
                  <div key={res.id} className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4 relative overflow-hidden bento-card flex flex-col justify-between">
                    {/* Status accent top/left mark */}
                    <div className={`absolute top-0 left-0 w-full h-1 ${
                      res.status === 'APPROVED' ? 'bg-[#10b981]' : res.status === 'PENDING' ? 'bg-amber-400' : 'bg-red-500'
                    }`}></div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1e3a8a] text-[10px] font-bold font-mono border border-blue-100 uppercase">
                            {res.type}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono font-bold">
                            {res.classLevel}
                          </span>
                        </div>

                        <div>
                          {res.status === 'APPROVED' && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-wider">
                              Validé
                            </span>
                          )}
                          {res.status === 'PENDING' && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-150 uppercase tracking-wider animate-pulse">
                              Vérification...
                            </span>
                          )}
                          {res.status === 'REJECTED' && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-red-50 text-red-700 border border-red-150 uppercase tracking-wider">
                              Rejeté
                            </span>
                          )}
                        </div>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 font-display line-clamp-1">{res.title}</h4>
                      <p className="text-xs text-slate-500 leading-normal line-clamp-3">{res.description}</p>
                      
                      {res.status === 'REJECTED' && res.feedback && (
                        <div className="p-3 bg-red-50 text-red-800 rounded-xl border border-red-100 text-[11px] leading-relaxed">
                          <b>Motif du rejet :</b> {res.feedback}
                        </div>
                      )}
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 flex justify-between items-center text-[10px] font-mono text-slate-400">
                      <div className="flex gap-2.5">
                        <span>👁️ {res.viewCount} views</span>
                        <span>📥 {res.downloadCount} dl</span>
                      </div>

                      <button
                        onClick={() => onDeleteResource(res.id)}
                        className="text-red-500 hover:text-red-700 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" /> Supprimer
                      </button>
                    </div>
                  </div>
                ))}

                {teacherResources.length === 0 && (
                  <div className="col-span-full p-11 bg-white rounded-3xl border border-dashed border-slate-300/80 text-center text-slate-400">
                    <p className="text-sm font-bold font-display text-slate-700">Aucune ressource répertoriée.</p>
                    <p className="text-xs mt-1 text-slate-400">Utilisez la fiche de publication latérale pour soumettre un cours.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Composer une évaluation (Manual & AI generation) */}
        {activeTab === 'CREATE_ASSESSMENT' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* AI Generator Panel & Add question panel */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Gemini AI quiz generator panel */}
              <div className="bg-gradient-to-br from-[#0f172a] to-[#1e3b8b] text-white rounded-3xl shadow-md p-6 space-y-4 border border-blue-900/60 relative overflow-hidden bento-card">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-400 animate-spin-slow" />
                  <h3 className="text-sm font-bold tracking-tight uppercase font-display text-[#10b981]">Générateur d&apos;Évaluations (Gemini AI)</h3>
                </div>
                <p className="text-xs text-slate-350 leading-relaxed">
                  L&apos;IA va concevoir des fiches d&apos;exercice ou de quiz scolaires calibrées sur le programme officiel du Togo pour de la matière <b>{teacherUser.subjectTaught}</b>.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Thème / Chapitre du cours</label>
                    <input
                      type="text"
                      value={aiTheme}
                      onChange={(e) => setAiTheme(e.target.value)}
                      placeholder="ex: Les intégrales définies ou SYSCOHADA"
                      className="mt-1.5 block w-full rounded-xl border-slate-700 bg-slate-900/40 p-3 text-xs focus:border-[#10b981] text-white outline-none placeholder-slate-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Format</label>
                      <select
                        value={aiQType}
                        onChange={(e) => setAiQType(e.target.value as any)}
                        className="mt-1.5 block w-full rounded-xl border-slate-700 bg-slate-950 text-white p-3 text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="QCM">QCM</option>
                        <option value="TRUE_FALSE">Vrai / Faux</option>
                        <option value="SHORT_ANSWER">Réponse Courte</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Quantité</label>
                      <select
                        value={aiQty}
                        onChange={(e) => setAiQty(Number(e.target.value))}
                        className="mt-1.5 block w-full rounded-xl border-slate-700 bg-slate-950 text-white p-3 text-xs focus:outline-none cursor-pointer"
                      >
                        <option value={1}>1 Question</option>
                        <option value={3}>3 Questions</option>
                        <option value={5}>5 Questions</option>
                      </select>
                    </div>
                  </div>

                  {aiError && (
                    <div className="p-3 bg-red-900/40 text-red-205 rounded-xl text-xs border border-red-800">
                      {aiError}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleGenerateAiQuiz}
                    disabled={isGenerating || !aiTheme}
                    className="w-full bg-[#10b981] hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold py-3 rounded-2xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isGenerating ? (
                      <>
                        <span className="h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                        Génération intelligente...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 text-[#1e3a8a]" />
                        Générer via Gemini-3.5
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Manual Question Form */}
              <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4 bento-card">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest border-b border-slate-100 pb-2.5 font-display">Création Manuelle</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Énoncé / Consigne</label>
                    <textarea
                      rows={2}
                      value={qPrompt}
                      onChange={(e) => setQPrompt(e.target.value)}
                      placeholder="Saisissez la consigne de l'exercice..."
                      className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs focus:border-[#1e3a8a] border outline-none bg-slate-50/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Type</label>
                      <select
                        value={qType}
                        onChange={(e) => setQType(e.target.value as QuestionType)}
                        className="mt-1.5 block w-full rounded-xl border-slate-200 bg-slate-50/50 p-3 text-xs focus:border-[#1e3a8a] border outline-none cursor-pointer"
                      >
                        <option value="QCM">QCM</option>
                        <option value="TRUE_FALSE">Vrai / Faux</option>
                        <option value="SHORT_ANSWER">Réponse courte</option>
                        <option value="GAP_FILL">Texte à trous</option>
                        <option value="ESSAY">Dissertation / Écrit</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Points</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={qPoints}
                        onChange={(e) => setQPoints(Number(e.target.value))}
                        className="mt-1.5 block w-full rounded-xl border-slate-200 p-2.5 text-xs focus:border-[#1e3a8a] border outline-none bg-slate-50/50"
                      />
                    </div>
                  </div>

                  {/* QCM Options input if type is QCM */}
                  {qType === 'QCM' && (
                    <div className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Options de choix (Proposer 4 choix distincts)</label>
                      {qOptions.map((opt, oIdx) => (
                        <input
                           key={oIdx}
                           type="text"
                           required
                           value={opt}
                           onChange={(e) => {
                             const updated = [...qOptions];
                             updated[oIdx] = e.target.value;
                             setQOptions(updated);
                           }}
                           placeholder={`Choix proposé ${oIdx + 1}`}
                           className="block w-full rounded-lg border-slate-200 bg-white p-2 text-xs focus:border-[#1e3a8a] border outline-none"
                         />
                      ))}
                    </div>
                  )}

                  {/* Vrai Faux setup */}
                  {qType === 'TRUE_FALSE' && (
                    <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border">
                      <label className="block text-xs font-semibold text-slate-600">Régler de manière standard :</label>
                      <button
                        type="button"
                        onClick={() => setQOptions(['Vrai', 'Faux'])}
                        className="bg-blue-50 border border-blue-200 hover:bg-blue-100/70 text-[#1e3a8a] font-bold p-2 text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        Configurer les deux choix (Vrai / Faux)
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Réponse attendue</label>
                    <input
                      type="text"
                      required
                      value={qCorrect}
                      onChange={(e) => setQCorrect(e.target.value)}
                      placeholder={qType === 'QCM' ? 'Saisissez l&apos;option correcte mot pour mot' : 'ex: Vrai ou la fraction attendue'}
                      className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs focus:border-[#1e3a8a] border outline-none bg-slate-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Justification académique</label>
                    <input
                      type="text"
                      value={qExplan}
                      onChange={(e) => setQExplan(e.target.value)}
                      placeholder="Pourquoi est-ce la solution à retenir ?"
                      className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs focus:border-[#1e3a8a] border outline-none bg-slate-50/50"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddManualQuestion}
                    className="w-full bg-[#1e3a8a] hover:bg-[#152960] text-white rounded-2xl py-3 text-xs font-bold transition-all cursor-pointer"
                  >
                    Valider la question ({questions.length} enregistrées)
                  </button>
                </div>
              </div>
            </div>

            {/* Assessment Details & Compilation Panel */}
            <div className="lg:col-span-7 bg-white rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-5 bento-card">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Structure Générale et Envoi</h3>
                <p className="text-xs text-slate-400 mt-1">Établissez le protocole d&apos;examen avant d&apos;envoyer le Devoir aux classes.</p>
              </div>

              <form onSubmit={handleSaveAssessment} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Dénomination du Devoir</label>
                    <input
                      type="text"
                      required
                      value={assTitle}
                      onChange={(e) => setAssTitle(e.target.value)}
                      placeholder="ex: Devoir Mensuel d&apos;Analyse"
                      className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs focus:border-[#1e3a8a] border outline-none bg-slate-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Temps imparti (Minutes)</label>
                    <input
                      type="number"
                      min={5}
                      max={200}
                      required
                      value={assDuration}
                      onChange={(e) => setAssDuration(Number(e.target.value))}
                      className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs focus:border-[#1e3a8a] border outline-none bg-slate-50/50 font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Classe cible</label>
                    <select
                      value={assLevel}
                      onChange={(e) => setAssLevel(e.target.value)}
                      className="mt-1.5 block w-full rounded-xl border-slate-200 bg-slate-50/50 p-3 text-xs focus:border-[#1e3a8a] border outline-none cursor-pointer"
                    >
                      {TOGO_LEVELS.map(lvl => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Série académique</label>
                    <select
                      value={assSeries}
                      onChange={(e) => setAssSeries(e.target.value)}
                      className="mt-1.5 block w-full rounded-xl border-slate-200 bg-slate-50/50 p-3 text-xs focus:border-[#1e3a8a] border outline-none cursor-pointer"
                    >
                      {TOGO_SERIES.map(se => (
                        <option key={se.code} value={se.code}>{se.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider mb-1.5">Consignes à donner aux élèves</label>
                  <textarea
                    rows={2}
                    value={assDesc}
                    onChange={(e) => setAssDesc(e.target.value)}
                    placeholder="ex: Calculatrice autorisée, temps limité. Veillez à la clarté de votre rédaction."
                    className="mt-1 block w-full rounded-xl border-slate-200 p-3 text-xs focus:border-[#1e3a8a] border outline-none bg-slate-50/50"
                  />
                </div>

                {/* Question preview list */}
                <div className="space-y-4 pt-4.5 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-[#1e3a8a] uppercase tracking-wider flex justify-between font-display">
                    <span>Questions configurées ({questions.length})</span>
                    <span className="font-mono bg-blue-50 px-2 py-0.5 rounded border border-blue-100 text-[#1e3a8a] font-bold">Total: {questions.reduce((sum, q) => sum + q.points, 0)} Pts</span>
                  </h4>

                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {questions.map((q, idx) => (
                      <div key={q.id} className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 text-xs flex justify-between items-start gap-3 bento-card">
                        <div className="space-y-1">
                          <p className="font-bold text-slate-800 font-display">
                            {idx + 1}. <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono font-bold uppercase mr-1">{q.type}</span> {q.prompt}
                          </p>
                          {q.options && (
                            <p className="text-[10px] text-slate-400 font-mono">Choix : {q.options.join(' | ')}</p>
                          )}
                          <p className="text-[11px] text-emerald-700 font-semibold font-mono">✓ Correction : {q.correctAnswer}</p>
                          <p className="text-[10px] text-slate-400 italic">Justification: {q.explanation}</p>
                        </div>

                        <div className="flex flex-col items-end gap-2 text-right shrink-0">
                          <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-lg text-[10px] font-bold font-mono">
                            {q.points} Pts
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuestions(questions.filter(x => x.id !== q.id))}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {questions.length === 0 && (
                      <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50 text-slate-400">
                        <p className="text-xs font-semibold leading-relaxed">Aucune question n&apos;est rattachée pour le moment.</p>
                        <p className="text-[11px] mt-1 text-slate-450">Ajoutez des questions manuellement ou déclenchez le générateur AI à gauche.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    type="submit"
                    disabled={questions.length === 0}
                    className="bg-[#1e3a8a] text-white rounded-2xl py-3 px-6 text-xs font-bold hover:bg-[#152960] disabled:bg-slate-200 disabled:text-slate-450 transition cursor-pointer shadow-xs"
                  >
                    Publier l&apos;Évaluation aux élèves
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Tab 3: Grades Tracker / Grades & Papers submission */}
        {activeTab === 'SUBMISSIONS' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 overflow-hidden bento-card">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/70">
                <h3 className="text-base font-bold text-slate-900 font-display">Suivi des Copies & Intégration des notes</h3>
                <p className="text-xs text-slate-500 leading-normal">
                  Consultez les copies scolaires. Les devoirs sous format QCM ont été corrigés automatiquement. Vous pouvez évaluer les dissertations et commentaires manuellement d&apos;un clic.
                </p>
              </div>

              {teacherSubmissions.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <p className="text-sm font-bold text-slate-700 font-display">Aucune copie reçue.</p>
                  <p className="text-xs mt-1 text-slate-400">Les devoirs remis par les lycéens de vos séries apparaîtront immédiatement dans ce tableau.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {teacherSubmissions.map((sub) => (
                    <div key={sub.id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-5 hover:bg-slate-50/50 transition-colors">
                      <div className="space-y-2.5 max-w-full overflow-hidden">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-905 font-display">{sub.studentName}</h4>
                          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-[#1e3a8a] border border-indigo-100 text-[10px] font-bold">
                            {sub.assessmentTitle}
                          </span>
                        </div>
                        
                        <p className="text-[10px] text-slate-400 font-mono">
                          Remis le : {new Date(sub.submittedAt).toLocaleDateString()} | Composition : {(sub.timeSpentSeconds / 60).toFixed(1)} min
                        </p>

                        <div className="text-xs text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200/60 max-w-2xl font-mono text-[11px] leading-relaxed">
                          {Object.entries(sub.answers).map(([qId, ans]) => (
                            <p key={qId} className="truncate">
                              <span className="text-[#1e3a8a] font-bold font-display">Q[{qId}] :</span> {ans}
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* Display or prompt grading */}
                      <div className="text-right shrink-0 space-y-3">
                        <div>
                          <p className="text-3xl font-black text-[#1e3a8a] font-mono leading-none">
                            {sub.score} <span className="text-sm text-slate-400 font-normal">/ {sub.maxScore}</span>
                          </p>
                          <div className="mt-1.5 flex justify-end">
                            {sub.gradedByTeacher ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold">
                                Appréciée & Validée
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-100 text-[10px] font-bold animate-pulse">
                                Correction requise
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedSub(sub);
                            setManualGradeScore(sub.score);
                            setManualGradeFeedback(sub.teacherFeedback || '');
                          }}
                          className="w-full text-xs bg-[#1e3a8a] hover:bg-[#152960] text-white rounded-xl py-2 px-3.5 font-bold transition-colors cursor-pointer"
                        >
                          Évaluer la copie
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Grading dialog / panel */}
            {selectedSub && (
              <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xl space-y-5 max-w-3xl animate-fade-in bento-card">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h4 className="text-sm font-bold text-slate-900 font-display">
                    Grille d&apos;Appréciation : {selectedSub.studentName}
                  </h4>
                  <button 
                    onClick={() => setSelectedSub(null)} 
                    className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
                  >
                    ✕ Fermer
                  </button>
                </div>

                <div className="text-xs text-slate-600 bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                  <h5 className="font-bold text-[#1e3a8a] font-display uppercase tracking-wider text-[10px] mb-1">MOTEUR d&apos;aide à la notation (EduConnect AI) :</h5>
                  <p className="leading-relaxed">
                    Pour les dissertations ou commentaires scolaires, attribuez la note finale selon la rigueur démonstrative de l&apos;étudiant. Justifiez l&apos;appréciation finale.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Note (sur {selectedSub.maxScore})</label>
                    <input
                      type="number"
                      min={0}
                      max={selectedSub.maxScore}
                      value={manualGradeScore}
                      onChange={(e) => setManualGradeScore(Number(e.target.value))}
                      className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs font-bold font-mono border bg-slate-50/50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Commentaire Pédagogique Constructif</label>
                    <input
                      type="text"
                      value={manualGradeFeedback}
                      onChange={(e) => setManualGradeFeedback(e.target.value)}
                      placeholder="Commentaires généraux d&apos;encouragement ou d&apos;évaluation..."
                      className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs border outline-none bg-slate-50/50"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedSub(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2 px-5 rounded-2xl transition-colors cursor-pointer"
                  >
                    Fermer
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveManualGrade}
                    className="bg-[#10b981] hover:bg-emerald-600 text-slate-950 font-bold text-xs py-2 px-5 rounded-2xl transition-colors cursor-pointer shadow-xs"
                  >
                    Valider la note
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: TUTORING QUESTIONS WORKSPACE PANEL */}
        {activeTab === 'TUTORING' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 bento-card">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                    <MessageSquare className="h-5.5 w-5.5 text-blue-600 animate-bounce" />
                    Espace d&apos;Entraide & Tutorat Pédagogique (FAQ)
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Fournissez des explications pédagogiques officielles et certifiez les solutions apportées.</p>
                </div>
                
                <span className="px-3 py-1 bg-blue-50 text-[#1e3a8a] border border-blue-100/40 rounded-xl text-xs font-mono font-bold uppercase">
                  Matière enseignée : {teacherUser.subjectTaught}
                </span>
              </div>

              {/* Support Forum Feed */}
              <div className="space-y-6">
                {tutoringQuestions.length === 0 ? (
                  <p className="text-center py-12 text-slate-400 text-xs italic bg-slate-50 rounded-2xl border border-dashed p-4">
                    Aucune question d&apos;entraide n&apos;est actuellement publiée par les élèves.
                  </p>
                ) : (
                  tutoringQuestions.map((q) => {
                    const isMySubject = q.subject.toLowerCase() === (teacherUser.subjectTaught || '').toLowerCase();
                    return (
                      <div
                        key={q.id}
                        className={`p-5 rounded-3xl border transition-all ${
                          isMySubject
                            ? 'bg-[#1e3a8a]/5 border-[#1e3a8a]/35'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-3 flex-wrap">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap text-xs">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase font-mono border ${
                                isMySubject
                                  ? 'bg-[#1e3a8a] text-white border-transparent'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}>
                                {q.subject}
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono">Classe : {q.studentClassLevel}</span>
                              {isMySubject && (
                                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-bold">★ Votre Spécialité</span>
                              )}
                            </div>

                            <h4 className="text-base font-black text-slate-900 mt-2 font-display">{q.title}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">Posé par : <b className="text-slate-800">{q.studentName}</b> • Le {new Date(q.createdAt).toLocaleDateString()}</p>
                          </div>

                          {/* Action toggle resolved state */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                onMarkAsAnswered(q.id, !q.isAnswered);
                                alert(q.isAnswered ? "La question a été marquée comme active." : "Félicitations ! Vous avez marqué cette question d'entraide comme RÉSOLUE.");
                              }}
                              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                q.isAnswered
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100/50'
                                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100/50'
                              }`}
                            >
                              <Check className="h-4 w-4" />
                              {q.isAnswered ? 'Résolu ✓' : 'Marquer comme Résolue'}
                            </button>
                          </div>
                        </div>

                        {/* Body description text */}
                        <p className="text-xs text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-150 mt-4 leading-relaxed font-normal">{q.text}</p>

                        {/* Allied Lesson title */}
                        {q.resourceId && (
                          <div className="text-[11px] text-[#1e3a8a] bg-blue-50/40 p-2.5 rounded-xl border border-blue-100/30 mt-3 inline-block">
                            📖 Concerne le cours : <span className="text-slate-800 font-bold font-mono">{q.resourceTitle}</span>
                          </div>
                        )}

                        {/* Answers nested loop */}
                        {q.replies && q.replies.length > 0 && (
                          <div className="border-t border-slate-100 pt-4 mt-4 space-y-3.5 pl-3 border-l-2 border-slate-200">
                            <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-display">Réponses apportées ({q.replies.length}) :</h5>
                            
                            {q.replies.map(rep => (
                              <div key={rep.id} className="text-xs space-y-1 p-3.5 bg-slate-50/75 rounded-2xl border border-slate-150 relative">
                                <div className="flex justify-between items-center gap-2">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-bold text-slate-900 font-display">{rep.authorName}</span>
                                    {rep.authorRole === 'TEACHER' ? (
                                      <span className="px-2 py-0.2 rounded bg-[#1e40af] text-white text-[8px] font-bold uppercase font-mono scale-90">Enseignant Certifié</span>
                                    ) : (
                                      <span className="px-2 py-0.2 rounded bg-slate-200 text-slate-605 text-[8px] font-semibold scale-90">Camarade Élève</span>
                                    )}
                                  </div>
                                  <span className="text-[10px] font-mono text-slate-400">👍 Utiles: {rep.helpfulVotes}</span>
                                </div>
                                <p className="text-slate-650 leading-relaxed font-normal">{rep.text}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Official certification comment form */}
                        <div className="mt-4 pt-3 border-t border-slate-100">
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const target = e.currentTarget;
                              const replyText = (target.elements.namedItem('teachText') as HTMLInputElement).value;
                              onAnswerQuestion(q.id, replyText, teacherUser.id, `M. ${teacherUser.lastName}`, 'TEACHER');
                              target.reset();
                              alert("Votre réponse certifiée d'enseignant a bien été ajoutée au fil Discussion !");
                            }}
                            className="flex gap-2"
                          >
                            <input
                              type="text"
                              name="teachText"
                              required
                              placeholder="Écrivez votre réponse pédagogique officielle ou vos directives..."
                              className="text-xs block w-full rounded-xl border border-slate-200 bg-slate-50 p-3 outline-none focus:bg-white focus:border-[#1e3a8a] transition-all"
                            />
                            <button
                              type="submit"
                              className="bg-[#1e3a8a] text-white hover:bg-[#152960] font-bold px-5 rounded-xl text-xs transition-all cursor-pointer shrink-0"
                            >
                              Publier
                            </button>
                          </form>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
