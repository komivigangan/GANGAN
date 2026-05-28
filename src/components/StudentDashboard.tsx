import React, { useState } from 'react';
import { User, PedagogicalResource, Assessment, StudentSubmission, CalendarEvent, TutoringQuestion } from '../types';
import { ACADEMIC_SUBJECTS } from '../data';
import { BookOpen, Download, HelpCircle, FileText, CheckCircle, Award, Calendar, ExternalLink, QrCode, Sparkles, Filter, Search, BookMarked, BrainCircuit, Smartphone, ChevronRight, Play, Trophy, Check, MessageSquare, ThumbsUp, Plus } from 'lucide-react';
import PerformanceComparisonChart from './PerformanceComparisonChart';

interface StudentDashboardProps {
  studentUser: User;
  resources: PedagogicalResource[];
  assessments: Assessment[];
  submissions: StudentSubmission[];
  allSubmissions?: StudentSubmission[];
  calendarEvents: CalendarEvent[];
  onStartAssessment: (assessment: Assessment) => void;
  onOpenAiTutor: () => void;
  onLogOut: () => void;
  users: User[];
  tutoringQuestions: TutoringQuestion[];
  onAddQuestion: (q: TutoringQuestion) => void;
  onAnswerQuestion: (qId: string, text: string, authId: string, authName: string, role: 'TEACHER' | 'STUDENT') => void;
  onMarkAsAnswered: (qId: string, solved: boolean) => void;
  onVoteQuestionHelpful: (qId: string, uId: string) => void;
  onVoteReplyHelpful: (qId: string, rId: string, uId: string) => void;
  onCompleteLesson: (uId: string, rId: string) => void;
}

export default function StudentDashboard({
  studentUser,
  resources,
  assessments,
  submissions,
  allSubmissions = [],
  calendarEvents,
  onStartAssessment,
  onOpenAiTutor,
  onLogOut,
  users,
  tutoringQuestions,
  onAddQuestion,
  onAnswerQuestion,
  onMarkAsAnswered,
  onVoteQuestionHelpful,
  onVoteReplyHelpful,
  onCompleteLesson
}: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'EXPLORE' | 'ASSESSMENTS' | 'GRADES' | 'TUTORING' | 'LEADERBOARD'>('EXPLORE');
  const [showPerformanceChart, setShowPerformanceChart] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [selectedResourceType, setSelectedResourceType] = useState('ALL');
  const [showQrForResource, setShowQrForResource] = useState<PedagogicalResource | null>(null);

  // Download simulation state
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Filters
  const filteredResources = resources.filter(res => {
    if (res.status !== 'APPROVED') return false;
    
    // Auto filter to match student level
    const studentLvlSimple = studentUser.classLevel || 'Tle D';
    if (res.classLevel !== studentLvlSimple) return false;

    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          res.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubject === 'ALL' || res.subject === selectedSubject;
    const matchesType = selectedResourceType === 'ALL' || res.type === selectedResourceType;

    return matchesSearch && matchesSubject && matchesType;
  });

  // Unique subjects among approved resources
  const availableSubjects = Array.from(new Set(resources.filter(r => r.status === 'APPROVED').map(r => r.subject)));

  // Available Assessments for this specific student
  const studentLvl = studentUser.classLevel || 'Tle D';
  const availableAssessments = assessments.filter(ass => {
    return ass.classLevel === studentLvl && ass.isPublished && !submissions.some(s => s.assessmentId === ass.id);
  });

  const handleDownload = (res: PedagogicalResource) => {
    setDownloadingId(res.id);
    setTimeout(() => {
      // Simulate real file download in the browser iframe context safely
      const mockContent = `EDUCONNECT TOGO\nDocument: ${res.title}\nDescription: ${res.description}\nClasse: ${res.classLevel}\nMatière: ${res.subject}`;
      const blob = new Blob([mockContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${res.title.replace(/\s+/g, '_')}_EDUCONNECT.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloadingId(null);
      
      // Increment download counter
      res.downloadCount += 1;
    }, 1200);
  };

  const handleDownloadCSV = () => {
    if (submissions.length === 0) return;

    // Excel compatible CSV generation for standard French environments (using semi-colon separator)
    const csvRows = [
      ["Titre de l'evaluation", "Date de soumission", "Note obtenue", "Note maximale", "Note sur 20", "Corrige par Enseignant", "Commentaires Enseignant", "Commentaires IA EduConnect"]
    ];

    submissions.forEach(sub => {
      csvRows.push([
        sub.assessmentTitle,
        new Date(sub.submittedAt).toLocaleDateString(),
        sub.score.toString(),
        sub.maxScore.toString(),
        Math.round((sub.score / sub.maxScore) * 20).toString(),
        sub.gradedByTeacher ? 'Oui' : 'Non',
        sub.teacherFeedback || '',
        sub.aiDetailedCorrection || ''
      ]);
    });

    const csvContent = csvRows
      .map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(";"))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EduConnect_Notes_${studentUser.lastName || ''}_${studentUser.firstName || ''}_${new Date().toLocaleDateString().replace(/\//g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // SVG Progress Chart Points calculation
  const computedScores = submissions.map((sub, idx) => ({
    name: sub.assessmentTitle.substring(0, 10) + '...',
    score: (sub.score / sub.maxScore) * 100, // percentage
    percentageText: `${Math.round((sub.score / sub.maxScore) * 20)}/20`
  }));

  // Average calculation
  const totalSubmissions = submissions.length;
  const gradeSum = submissions.reduce((sum, s) => sum + (s.score / s.maxScore) * 20, 0);
  const averageText = totalSubmissions > 0 ? (gradeSum / totalSubmissions).toFixed(2) + ' / 20' : 'N/A';

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Student portal header */}
      <header className="bg-blue-900 border-b border-blue-800 text-white shadow-lg relative overflow-hidden">
        {/* Subtle Togolese design accent */}
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-emerald-500 via-yellow-400 to-red-650"></div>

        <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={studentUser.profilePhoto || 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150'}
                alt="Profil élève"
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full border-2 border-emerald-400 object-cover shadow-md"
              />
              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-blue-900 animate-pulse"></span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg font-extrabold tracking-tight">{studentUser.firstName} {studentUser.lastName}</h1>
                <span className="px-2 py-0.5 rounded bg-blue-950 text-emerald-400 border border-blue-850 text-[10px] font-bold uppercase font-mono">
                  {studentUser.classLevel} - Série {studentUser.series}
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-yellow-300 border border-yellow-500/20 text-[10px] font-bold font-mono uppercase flex items-center gap-1">
                  ⭐ Niveau {Math.floor((studentUser.points || 0) / 200) + 1}
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 text-[10px] font-bold font-mono uppercase">
                  ⚡ {studentUser.points || 0} XP
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-1">
                Portail Éducatif numérique d&apos;apprentissage du Lycée Hedzranawoe TOGO
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAiTutor}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 px-3.5 rounded-xl transition duration-200 flex items-center gap-2 border border-emerald-500/20 shadow-md transform hover:scale-[1.02]"
            >
              <BrainCircuit className="h-4 w-4 text-yellow-350" />
              Tuteur Intelligent AI
            </button>
            <button
              onClick={onLogOut}
              className="bg-blue-950 hover:bg-slate-800 text-slate-300 text-xs font-semibold py-1.5 px-3 rounded-lg transition border border-blue-850"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Navigation tabs - Styled as custom Bento Pill containers */}
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl mb-8 border border-slate-200/70 shadow-xs overflow-x-auto max-w-fit">
          <button
            onClick={() => setActiveTab('EXPLORE')}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer font-display ${
              activeTab === 'EXPLORE' ? 'bg-[#1e3a8a] text-white rounded-xl shadow-xs' : 'text-slate-600 hover:bg-slate-50 rounded-xl'
            }`}
          >
            <BookMarked className="h-4 w-4" />
            Ressources de cours
            <span className={`ml-1 px-1.5 py-0.5 text-[10px] rounded-md font-mono ${activeTab === 'EXPLORE' ? 'bg-[#152960] text-blue-150' : 'bg-slate-100 text-slate-500'}`}>
              {filteredResources.length}
            </span>
          </button>
          
          <button
            onClick={() => setActiveTab('ASSESSMENTS')}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 relative cursor-pointer font-display ${
              activeTab === 'ASSESSMENTS' ? 'bg-[#1e3a8a] text-white rounded-xl shadow-xs' : 'text-slate-600 hover:bg-slate-50 rounded-xl'
            }`}
          >
            <FileText className="h-4 w-4" />
            Devoirs en Ligne Actifs
            {availableAssessments.length > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-xs leading-none font-mono animate-pulse">
                {availableAssessments.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('GRADES')}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer font-display ${
              activeTab === 'GRADES' ? 'bg-[#1e3a8a] text-white rounded-xl shadow-xs' : 'text-slate-600 hover:bg-slate-50 rounded-xl'
            }`}
          >
            <Award className="h-4 w-4" />
            Mon Bulletin & Copies
          </button>

          <button
            onClick={() => setActiveTab('TUTORING')}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer font-display ${
              activeTab === 'TUTORING' ? 'bg-[#1e3a8a] text-white rounded-xl shadow-xs' : 'text-slate-600 hover:bg-slate-50 rounded-xl'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Forum & Tutorat
            <span className={`ml-1 px-1.5 py-0.5 text-[10px] rounded-md font-mono ${activeTab === 'TUTORING' ? 'bg-[#152960] text-blue-150' : 'bg-slate-100 text-slate-500'}`}>
              {tutoringQuestions.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('LEADERBOARD')}
            className={`px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer font-display ${
              activeTab === 'LEADERBOARD' ? 'bg-[#1e3a8a] text-white rounded-xl shadow-xs' : 'text-slate-600 hover:bg-slate-50 rounded-xl'
            }`}
          >
            <Trophy className="h-4 w-4" />
            Classement & Honneurs
          </button>
        </div>

        {/* Tab 1: EXPLORE COURSES AND FILES */}
        {activeTab === 'EXPLORE' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Filter side block - Styled as a nice structural bento vertical cell */}
            <div className="lg:col-span-3 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6 h-fit bento-card">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 font-display">
                  <Filter className="h-4 w-4 text-[#1e3a8a]" />
                  Filtrer les cours
                </h3>
                <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                  Affichage pour votre niveau : <b className="text-slate-705 bg-slate-100 px-1 py-0.5 rounded text-[10px]">{studentUser.classLevel}</b>
                </p>
              </div>

              {/* Instant keyword search */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-display">Recherche intelligente</label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                    <Search className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Documents, fiches, etc..."
                    className="block w-full rounded-xl border border-slate-200 pl-10 p-2.5 text-xs focus:border-[#1e3a8a] transition-all bg-slate-50/50 outline-none font-sans"
                  />
                </div>
              </div>

              {/* Subjects filter */}
              <div className="space-y-2.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-display">Filtrer par Matière</label>
                <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
                  <button
                    onClick={() => setSelectedSubject('ALL')}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex justify-between items-center cursor-pointer ${
                      selectedSubject === 'ALL' ? 'bg-[#1e3a8a]/5 text-[#1e3a8a] font-bold border border-[#1e3a8a]/10' : 'text-slate-650 hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <span>Toutes les matières</span>
                  </button>
                  {availableSubjects.map(subName => (
                    <button
                      key={subName}
                      onClick={() => setSelectedSubject(subName)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex justify-between items-center cursor-pointer ${
                        selectedSubject === subName ? 'bg-[#1e3a8a]/5 text-[#1e3a8a] font-bold border border-[#1e3a8a]/10' : 'text-slate-650 hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <span className="truncate">{subName}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Resource Type filter */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-display">Format de support</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {['ALL', 'PDF', 'EXCEL', 'VIDEO', 'FICHE'].map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setSelectedResourceType(fmt)}
                      className={`px-2 py-1.5 text-center rounded-xl text-[10px] font-bold tracking-tight transition-all cursor-pointer ${
                        selectedResourceType === fmt ? 'bg-slate-900 text-white font-mono' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
                      }`}
                    >
                      {fmt === 'ALL' ? 'Tous' : fmt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Resources list grid */}
            <div className="lg:col-span-9 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-500 font-bold font-mono">
                  {filteredResources.length} supports approuvés par la Direction
                </span>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-100 font-bold tracking-tight font-display">
                  Numérique Conforme Togolais
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredResources.map((res) => (
                  <div key={res.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.03)] space-y-4 flex flex-col justify-between hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 relative overflow-hidden bento-card">
                    <div>
                      <div className="flex justify-between items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-blue-50/70 text-[#1e3a8a] font-bold uppercase rounded-lg text-[10px] font-mono border border-blue-100/30">
                          {res.type}
                        </span>

                        {studentUser.completedLessons?.includes(res.id) ? (
                          <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100 flex items-center gap-0.5 font-mono">
                            ✓ ASSIMILÉ (+55 XP)
                          </span>
                        ) : (
                          <button
                            onClick={() => onCompleteLesson(studentUser.id, res.id)}
                            className="text-[9px] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white transition-all font-bold bg-blue-50/30 px-2 py-0.5 rounded-lg border border-blue-100 flex items-center gap-0.5 cursor-pointer"
                          >
                            Acquis ? (+55 XP)
                          </button>
                        )}

                        <span className="text-[10px] font-bold font-mono text-slate-400">
                          {res.fileSize}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-slate-900 mt-2.5 font-display leading-tight">{res.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-1">Matière: <b className="text-[#1e3a8a]">{res.subject}</b> | Professeur: {res.teacherName}</p>
                      
                      <p className="text-xs text-slate-500 mt-3 leading-relaxed line-clamp-3">
                        {res.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                      {/* Scan / QR trigger */}
                      <button
                        onClick={() => setShowQrForResource(res)}
                        className="text-slate-500 hover:text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        title="Obtenir le QR Code pour mon smartphone"
                      >
                        <QrCode className="h-4 w-4 text-emerald-600" />
                        Code mobile
                      </button>

                      {/* Download button with simulated progress */}
                      <button
                        onClick={() => handleDownload(res)}
                        disabled={downloadingId === res.id}
                        className="bg-[#1e3a8a] hover:bg-[#152960] disabled:bg-slate-200 text-white rounded-xl py-2 px-3.5 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer"
                      >
                        {downloadingId === res.id ? (
                          <>
                            <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            Téléchargement...
                          </>
                        ) : (
                          <>
                            <Download className="h-3.5 w-3.5" />
                            Télécharger
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}

                {filteredResources.length === 0 && (
                  <div className="col-span-2 p-12 bg-white rounded-3xl text-center text-slate-400 border border-slate-200/80">
                    <p className="text-sm font-bold font-display text-slate-700">Aucune ressource pédagogique ne correspond à vos filtres.</p>
                    <p className="text-xs mt-1.5 text-slate-400">D&apos;autres cours authentiques pour la classe de {studentUser.classLevel} seront mis en ligne sous peu.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: ASSESSMENTS / IN-LINE QUIZ LISTING */}
        {activeTab === 'ASSESSMENTS' && (
          <div className="max-w-3xl mx-auto space-y-4">
            <h3 className="text-lg font-bold text-slate-900 font-display">Vos Devoirs et Évaluations en Ligne</h3>
            <p className="text-xs text-slate-550 leading-relaxed">
              Ces examens sont conçus par vos enseignants qualifiés. Veuillez vous assurer d&apos;avoir une connexion stable et de respecter le minuteur. Le système inclut une sécurité de validation active.
            </p>

            <div className="space-y-4 pt-2">
              {availableAssessments.map((ass) => (
                <div key={ass.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bento-card">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-800 font-bold border border-amber-200 uppercase rounded-md text-[9px] font-mono">
                        Chronométré
                      </span>
                      <h4 className="text-sm font-bold text-slate-905 font-display">{ass.title}</h4>
                    </div>
                    <p className="text-xs text-slate-400">
                      Matière: <b>{ass.subject}</b> | Auteur : {ass.teacherName} | Nombre de questions : {ass.questions.length}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-xl">{ass.description}</p>
                    <div className="flex gap-4 pt-1.5 text-[10px] text-slate-400 font-bold font-mono">
                      <span className="inline-flex items-center gap-1">🕒 Durée: <b>{ass.durationMinutes} min</b></span>
                      <span>📅 Échéance : {new Date(ass.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onStartAssessment(ass)}
                    className="bg-[#1e3a8a] hover:bg-[#152960] text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-1.5 transform hover:scale-[1.02] transition cursor-pointer font-display"
                  >
                    <Play className="h-4 w-4" fill="currentColor" />
                    Composer
                  </button>
                </div>
              ))}

              {availableAssessments.length === 0 && (
                <div className="p-10 bg-white rounded-3xl text-center text-slate-400 border border-slate-200/80">
                  <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-2.5" />
                  <p className="text-sm font-bold font-display text-slate-800">Aucun devoir en attente pour le moment.</p>
                  <p className="text-xs text-slate-400 mt-1">Vous êtes parfaitement à jour dans l&apos;ensemble de vos matières de la classe de {studentUser.classLevel}.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: GRADES & PERFORMANCE BULLETIN */}
        {activeTab === 'GRADES' && (
          <div className="space-y-8">
            {/* Upper stats summary as interlocking bento boxes with nice gradients and fonts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-[#1e3a8a]/5 border border-[#1e3a8a]/10 p-6 rounded-3xl text-center flex flex-col justify-center items-center relative overflow-hidden bento-card">
                <p className="text-[10px] font-bold text-[#1e3a8a] uppercase tracking-wider font-display">Moyenne Générale Indicative</p>
                <h3 className="text-4xl font-black text-[#1e3a8a] mt-2 font-mono tracking-tight">{averageText}</h3>
                <span className="text-[10px] text-slate-400 mt-2 block font-medium">Barème national officiel (sur 20)</span>
              </div>

              <div className="bg-white border border-slate-200/85 p-6 rounded-3xl text-center flex flex-col justify-center items-center bento-card">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-display">Devoirs Soumis</p>
                <h3 className="text-4xl font-black text-slate-900 mt-2 font-mono">{submissions.length}</h3>
                <span className="text-[10px] text-emerald-600 font-bold mt-2 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">Assiduité : 100%</span>
              </div>

              {/* Dynamic SVG Growth curve integrated as a Bento block */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/85 flex flex-col justify-between bento-card">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-display mb-1.5">Évolution de performance</p>
                
                {submissions.length < 2 ? (
                  <p className="text-xs text-slate-400 text-center py-4 italic">Un minimum de deux évaluations est requis pour estimer la tendance.</p>
                ) : (
                  <div className="w-full">
                    {/* Hand crafted smooth SVG chart */}
                    <svg viewBox="0 0 120 40" className="w-full h-12 text-[#1e3a8a]">
                      <polyline
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={computedScores.map((pt, i) => `${(i / (computedScores.length - 1)) * 100 + 10},${35 - (pt.score / 100) * 25}`).join(' ')}
                      />
                      {computedScores.map((pt, i) => (
                        <circle
                          key={i}
                          cx={(i / (computedScores.length - 1)) * 100 + 10}
                          cy={35 - (pt.score / 100) * 25}
                          r="2.5"
                          fill="#10b981"
                        />
                      ))}
                    </svg>
                    <div className="flex justify-between text-[10px] font-mono mt-1.5 text-slate-400">
                      <span>Début</span>
                      <span>Analyse</span>
                      <span>Actuel</span>
                    </div>
                  </div>
                )}
              </div>
            </div>


            {/* STUNNING GAMIFICATION BADGES GRID BLOCK */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/85 bento-card">
              <div className="flex justify-between items-center mb-5 border-b pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
                    <Award className="h-5.5 w-5.5 text-yellow-500" />
                    Mes Badges & Habilitations Scolaires
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Relevez des défis académiques pour débloquer ces honneurs officiels.</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                    {(studentUser.badges || []).length} / 5 Débloqués
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {[
                  {
                    id: 'first_steps',
                    label: 'Premier Pas',
                    details: 'S\'inscrire sur EduConnect Togo',
                    emoji: '🌱',
                    color: 'from-emerald-500/10 to-emerald-500/20 border-emerald-400 text-emerald-700'
                  },
                  {
                    id: 'speed_learner',
                    label: 'Lecteur Assidu',
                    details: 'Assimiler et valider 1 cours',
                    emoji: '📚',
                    color: 'from-blue-500/10 to-blue-500/20 border-blue-400 text-blue-700'
                  },
                  {
                    id: 'perfect_score',
                    label: 'Calculateur d\'Élite',
                    details: 'Avoir un score de 20/20',
                    emoji: '🎯',
                    color: 'from-yellow-500/10 to-yellow-500/20 border-yellow-450 text-yellow-700'
                  },
                  {
                    id: 'helpful_tutor',
                    label: 'Tuteur d\'Élite',
                    details: 'Donner 1 réponse bien notée',
                    emoji: '💡',
                    color: 'from-purple-500/10 to-purple-500/20 border-purple-400 text-purple-700'
                  },
                  {
                    id: 'super_student',
                    label: 'Savant National',
                    details: 'Atteindre un total de 500 XP',
                    emoji: '👑',
                    color: 'from-rose-500/10 to-rose-500/20 border-rose-450 text-rose-700'
                  }
                ].map((badge) => {
                  const isUnlocked = (studentUser.badges || []).includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={`p-4.5 rounded-2xl border text-center flex flex-col items-center justify-between gap-3 transition-all duration-300 relative group overflow-hidden ${
                        isUnlocked
                          ? `bg-gradient-to-br ${badge.color} hover:-translate-y-1 shadow-xs`
                          : 'bg-slate-50 border-slate-100 text-slate-400 grayscale'
                      }`}
                    >
                      {/* Badge Glow Effect if Unlocked */}
                      {isUnlocked && (
                        <span className="absolute -top-6 -left-6 w-12 h-12 bg-white/20 rounded-full blur-xl group-hover:scale-150 transition-transform"></span>
                      )}

                      <div className="text-3xl filter drop-shadow-sm group-hover:scale-110 transition-transform duration-300">
                        {isUnlocked ? badge.emoji : '🔒'}
                      </div>

                      <div>
                        <h4 className="text-xs font-bold font-display leading-tight">{badge.label}</h4>
                        <p className="text-[10px] text-slate-500 mt-1 font-normal leading-normal">{badge.details}</p>
                      </div>

                      <div>
                        {isUnlocked ? (
                          <span className="text-[9px] text-emerald-700 bg-emerald-100/55 font-bold px-2 py-0.5 rounded-full font-mono uppercase tracking-wider">
                            Acquis
                          </span>
                        ) : (
                          <span className="text-[9px] text-slate-400 bg-slate-200/50 font-bold px-2 py-0.5 rounded-full font-mono uppercase tracking-wider">
                            À débloquer
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>


            {/* List student completed submissions with reviews */}
            <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 overflow-hidden bento-card">
              <div className="px-6 py-5 bg-slate-50/70 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display">Détail des notes acquises</h3>
                  <p className="text-xs text-slate-500 leading-normal">Accédez aux corrections et explications didactiques rédigées par vos professeurs.</p>
                </div>
                {submissions.length > 0 && (
                  <button
                    id="download-csv-grades-btn"
                    onClick={handleDownloadCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-[#1e3a8a] text-white rounded-xl text-xs font-bold hover:bg-[#152960] transition-colors cursor-pointer shrink-0 self-start sm:self-auto shadow-xs shadow-blue-900/10"
                  >
                    <Download className="h-4 w-4" />
                    Télécharger CSV
                  </button>
                )}
              </div>

              {submissions.length === 0 ? (
                <p className="p-10 text-center text-xs text-slate-400 italic font-mono">Aucune note n&apos;est répertoriée. Remplissez un devoir en ligne pour commencer.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {submissions.map((sub, sIdx) => (
                    <div key={sub.id} className="p-6 space-y-4">
                      <div className="flex justify-between items-start gap-4 flex-wrap">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 font-display">{sub.assessmentTitle}</h4>
                          <p className="text-[10px] text-slate-400 mt-1 font-mono">Date de soumission : {new Date(sub.submittedAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-black text-emerald-600 font-mono">
                            {Math.round((sub.score / sub.maxScore) * 20)}/20
                          </p>
                          <span className="text-[10px] text-slate-400 font-bold font-mono">Points acquis: {sub.score} / {sub.maxScore}</span>
                        </div>
                      </div>

                      {/* Teacher notes */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {sub.teacherFeedback && (
                          <div className="p-4 bg-blue-50/50 border border-blue-100/30 rounded-2xl text-xs space-y-1.5">
                            <h5 className="font-bold text-[#1e3a8a] flex items-center gap-1 font-display uppercase tracking-wider text-[10px]">
                              ✍️ Évaluation Enseignante :
                            </h5>
                            <p className="text-slate-700 leading-relaxed italic">&quot;{sub.teacherFeedback}&quot;</p>
                          </div>
                        )}

                        {sub.aiDetailedCorrection && (
                          <div className="p-4 bg-emerald-50/30 border border-emerald-100/30 rounded-2xl text-xs space-y-1.5">
                            <h5 className="font-bold text-emerald-800 flex items-center gap-1.5 font-display uppercase tracking-wider text-[10px]">
                              <BrainCircuit className="h-4 w-4 text-emerald-600 animate-pulse" />
                              Synthèse Analytique (AI EduConnect) :
                            </h5>
                            <p className="text-slate-600 leading-relaxed font-normal">{sub.aiDetailedCorrection}</p>
                          </div>
                        )}
                      </div>

                      {/* Expand details link */}
                      <details className="group">
                        <summary className="cursor-pointer text-xs text-[#1e3a8a] font-bold hover:underline list-none inline-flex items-center gap-1 pt-2">
                          Voir la correction détaillée par question
                          <ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90 text-slate-400" />
                        </summary>
                        <div className="mt-4 pl-4 border-l-2 border-slate-200/80 space-y-4 pt-1">
                          {Object.entries(sub.answers).map(([qId, stuAns], qIdx) => (
                            <div key={qId} className="space-y-1 text-xs">
                              <p className="font-bold text-slate-800 font-display">Question {qIdx + 1} (Fiche ID: {qId}) :</p>
                              <p className="text-slate-550">Votre réponse de test : <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-900 font-mono text-[11px]">{stuAns}</span></p>
                            </div>
                          ))}
                        </div>
                      </details>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: TUTORING DISCUSSION MODULE */}
        {activeTab === 'TUTORING' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left box: Create question & help guidelines */}
            <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 h-fit space-y-5 bento-card">
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest font-display">Besoin d&apos;entraide ?</h3>
                <p className="text-xs text-slate-500 mt-1">Posez une question technique ou académique sur les cours de votre classe.</p>
              </div>

              {/* Form creation */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = e.currentTarget;
                  const title = (target.elements.namedItem('qTitle') as HTMLInputElement).value;
                  const text = (target.elements.namedItem('qText') as HTMLTextAreaElement).value;
                  const subject = (target.elements.namedItem('qSubject') as HTMLSelectElement).value;
                  const relResource = (target.elements.namedItem('qResource') as HTMLSelectElement).value;

                  let resourceId = '';
                  let resourceTitle = '';
                  if (relResource !== 'NONE') {
                    const matchRes = resources.find(r => r.id === relResource);
                    if (matchRes) {
                      resourceId = matchRes.id;
                      resourceTitle = matchRes.title;
                    }
                  }

                  const newQuestion: TutoringQuestion = {
                    id: `tq_${Date.now()}`,
                    studentId: studentUser.id,
                    studentName: `${studentUser.firstName} {studentUser.lastName}`,
                    studentClassLevel: studentUser.classLevel,
                    title,
                    text,
                    subject,
                    createdAt: new Date().toISOString(),
                    isAnswered: false,
                    replies: [],
                    helpfulCount: 0,
                    helpfulUserIds: [],
                    ...(resourceId ? { resourceId, resourceTitle } : {})
                  };

                  onAddQuestion(newQuestion);
                  target.reset();
                  alert("Votre question d'entraide a bien été publiée sur le mur de tutorat !");
                }}
                className="space-y-4 text-xs text-slate-800"
              >
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 font-display uppercase tracking-wider">Matière concernée</label>
                  <select
                    name="qSubject"
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 outline-none focus:border-[#1e3a8a] border bg-slate-50/50 cursor-pointer text-xs"
                  >
                    {ACADEMIC_SUBJECTS.map(subj => (
                      <option key={subj} value={subj}>{subj}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 font-display uppercase tracking-wider">Associer une Leçon (Optionnel)</label>
                  <select
                    name="qResource"
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 outline-none focus:border-[#1e3a8a] border bg-slate-50/50 cursor-pointer text-xs"
                  >
                    <option value="NONE">-- Aucune leçon liée --</option>
                    {resources.filter(r => r.classLevel === studentUser.classLevel && r.status === 'APPROVED').map(res => (
                      <option key={res.id} value={res.id}>{res.title} ({res.subject})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 font-display uppercase tracking-wider">Titre explicite de votre question</label>
                  <input
                    type="text"
                    name="qTitle"
                    required
                    placeholder="ex: Comment trouver les bornes en math-limites ?"
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 outline-none focus:border-[#1e3a8a] border bg-slate-50/50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 font-display uppercase tracking-wider">Description détaillée de votre doute</label>
                  <textarea
                    name="qText"
                    required
                    rows={4}
                    placeholder="Écrivez de façon claire votre énoncé ou l'élément qui vous pose problème. Vos camarades ou un enseignant certifié vous répondront prochainement."
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 outline-none focus:border-[#1e3a8a] border bg-slate-50/50 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1e3a8a] hover:bg-[#152960] text-white rounded-2xl py-3 text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  Soumettre au Forum (+15 XP)
                </button>
              </form>
            </div>

            {/* Right box: Dynamic forum stream */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex justify-between items-center bg-white p-4.5 rounded-2xl border flex-wrap gap-2.5">
                <span className="text-xs font-bold text-slate-800 font-display uppercase tracking-wider">Mur de questions d&apos;entraide (FAQ)</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black text-[#1e3a8a] bg-blue-50 border border-blue-100">
                  {tutoringQuestions.length} discussions actives
                </span>
              </div>

              {/* Forum list */}
              <div className="space-y-4 max-h-[650px] overflow-y-auto pr-1">
                {tutoringQuestions.length === 0 ? (
                  <p className="text-center py-10 text-slate-400 text-xs italic bg-white rounded-3xl border border-dashed p-4">
                    Aucune question d&apos;entraide en cours. Soyez le premier à solliciter de l&apos;aide !
                  </p>
                ) : (
                  tutoringQuestions.map((q) => {
                    const hasVotedQuestion = q.helpfulUserIds?.includes(studentUser.id) || false;
                    return (
                      <div key={q.id} className="bg-white p-5 rounded-3xl border border-slate-200 space-y-4 bento-card">
                        
                        <div className="flex justify-between items-start gap-3 flex-wrap">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded border border-blue-100/40 bg-blue-50/60 text-[#1e3a8a] text-[9px] font-bold uppercase font-mono">{q.subject}</span>
                              <span className="text-[10px] font-mono text-slate-400">Niveau: {q.studentClassLevel}</span>
                              {q.isAnswered ? (
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-100 text-[9px] font-bold font-mono">✓ Résolu</span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-805 border border-amber-100 text-[9px] font-bold font-mono">En attente</span>
                              )}
                            </div>
                            <h4 className="text-sm font-black text-slate-900 font-display mt-2">{q.title}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5 font-normal">Par: <b className="text-slate-800">{q.studentName}</b> • Le {new Date(q.createdAt).toLocaleDateString()}</p>
                          </div>

                          {/* Upvote Question button */}
                          <button
                            onClick={() => onVoteQuestionHelpful(q.id, studentUser.id)}
                            className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                              hasVotedQuestion
                                ? 'bg-emerald-50 text-[#10b981] border-[#10b981]/20'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            ▲ Utile ({q.helpfulCount})
                          </button>
                        </div>

                        {/* Description content */}
                        <p className="text-xs text-slate-600 bg-slate-50/60 p-3.5 rounded-2xl border border-slate-150 leading-relaxed font-normal">{q.text}</p>

                        {/* Linked resource referall */}
                        {q.resourceId && q.resourceTitle && (
                          <div className="text-[10px] text-[#1e3a8a] bg-blue-50/40 p-2.5 rounded-xl border border-blue-100/30 flex items-center gap-1">
                            💡 Concerne le cours: <b className="font-display truncate text-slate-800 max-w-sm">{q.resourceTitle}</b>
                          </div>
                        )}

                        {/* List replies thread */}
                        {q.replies && q.replies.length > 0 && (
                          <div className="border-t pt-4 space-y-3">
                            <h5 className="text-[10px] font-bold uppercase tracking-widest text-[#1e3a8a] font-display">Discussion ({q.replies.length})</h5>
                            
                            <div className="space-y-3.5 max-h-52 overflow-y-auto pl-2 border-l border-slate-100">
                              {q.replies.map(rep => {
                                const hasVotedReply = rep.helpfulUserIds?.includes(studentUser.id) || false;
                                return (
                                  <div key={rep.id} className="text-xs space-y-1 bg-slate-50/40 p-3 rounded-2xl border border-slate-150 relative">
                                    <div className="flex justify-between items-center gap-2 flex-wrap">
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-slate-950 font-display">{rep.authorName}</span>
                                        {rep.authorRole === 'TEACHER' ? (
                                          <span className="px-2 py-0.2 rounded bg-blue-900 text-white text-[8px] font-bold font-mono scale-90">ENSEIGNANT CERTIFIÉ</span>
                                        ) : (
                                          <span className="px-2 py-0.2 rounded bg-slate-200 text-slate-600 text-[8px] font-semibold scale-90">Camarade Élève</span>
                                        )}
                                      </div>

                                      {/* Upvote reply helpful votes */}
                                      <button
                                        onClick={() => onVoteReplyHelpful(q.id, rep.id, studentUser.id)}
                                        className={`px-2 py-1 rounded-lg border text-[9px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                                          hasVotedReply
                                            ? 'bg-emerald-50 text-[#10b981] border-[#10b981]/25'
                                            : 'bg-white hover:bg-slate-50 text-slate-400 border-slate-200'
                                        }`}
                                      >
                                        👍 Utile ({rep.helpfulVotes})
                                      </button>
                                    </div>

                                    <p className="text-slate-650 leading-normal pl-1 text-[11px] font-normal">{rep.text}</p>
                                    
                                    <span className="text-[9px] text-slate-400 block font-mono text-right italic pt-0.5">
                                      Posté le {new Date(rep.createdAt).toLocaleDateString()}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Form answer thread reply */}
                        <div className="pt-2">
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const target = e.currentTarget;
                              const text = (target.elements.namedItem('rText') as HTMLTextAreaElement).value;
                              onAnswerQuestion(q.id, text, studentUser.id, `${studentUser.firstName} ${studentUser.lastName}`, 'STUDENT');
                              target.reset();
                              alert("Votre avis a bien été partagé et ajouté au fil de discussion ! (+30 XP gagnés)");
                            }}
                            className="flex gap-2"
                          >
                            <input
                              type="text"
                              name="rText"
                              required
                              placeholder="Proposez une solution ou une piste d'études..."
                              className="text-xs w-full block rounded-xl border border-slate-200 bg-slate-50 p-2.5 outline-none focus:bg-white focus:border-[#1e3a8a] transition-all"
                            />
                            <button
                              type="submit"
                              className="bg-[#1e3a8a] text-white hover:bg-[#152960] font-bold py-2 px-4 rounded-xl text-xs transition duration-200 shrink-0 cursor-pointer"
                            >
                              Répondre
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

        {/* Tab 5: LEADERBOARD VIEW */}
        {activeTab === 'LEADERBOARD' && (() => {
          const studentClassLevel = studentUser.classLevel || 'Tle D';
          const mySubmissions = submissions;
          const classSubmissions = allSubmissions.filter(sub => {
            const subUser = users.find(u => u.id === sub.studentId);
            return subUser && subUser.classLevel === studentClassLevel;
          });

          const defaultMyAverage = studentUser.points && studentUser.points > 0 ? Math.min(18.5, 10 + (studentUser.points / 100)) : 14.5;
          const studentAverageVal = mySubmissions.length > 0
            ? (mySubmissions.reduce((sum, s) => sum + (s.score / s.maxScore) * 20, 0) / mySubmissions.length)
            : defaultMyAverage;

          const defaultClassAverage = 12.8;
          const classAverageVal = classSubmissions.length > 0
            ? (classSubmissions.reduce((sum, s) => sum + (s.score / s.maxScore) * 20, 0) / classSubmissions.length)
            : defaultClassAverage;

          const classScoresNormalized = classSubmissions.map(s => (s.score / s.maxScore) * 20);
          const bestScoreVal = classScoresNormalized.length > 0
            ? Math.max(...classScoresNormalized)
            : Math.max(studentAverageVal, 16.5);

          return (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 bento-card">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 border-b pb-5">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
                      <Trophy className="h-5.5 w-5.5 text-yellow-500" />
                      Tableau d&apos;Honneur du Lycée Hedzranawoe
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">Mesurez vos efforts avec vos camarades de l&apos;ensemble du lycée d&apos;Hedzranawoe TOGO.</p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                    <button
                      id="compare-performance-btn"
                      onClick={() => setShowPerformanceChart(!showPerformanceChart)}
                      className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs ${
                        showPerformanceChart
                          ? 'bg-amber-500 text-white hover:bg-amber-600'
                          : 'bg-[#1e3a8a] text-white hover:bg-[#152960]'
                      }`}
                    >
                      <BrainCircuit className="h-4 w-4" />
                      {showPerformanceChart ? "Masquer la comparaison" : "Comparer mes performances"}
                    </button>

                    <div className="bg-slate-50 border px-4 py-2 rounded-2xl text-xs flex items-center gap-4 font-mono ml-auto lg:ml-0">
                      <div>
                        <span className="text-slate-400 block text-[9px]">Mon Rang:</span>
                        <span className="font-bold text-[#1e3a8a] text-[13px]">
                          {users.filter(u => u.role === 'STUDENT').sort((a,b) => (b.points || 0) - (a.points || 0)).findIndex(u => u.id === studentUser.id) + 1}er / {users.filter(u => u.role === 'STUDENT').length}
                        </span>
                      </div>
                      <div className="border-l pl-4">
                        <span className="text-slate-400 block text-[9px]">Série leader:</span>
                        <span className="font-bold text-emerald-600 text-[13px]">Série D</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Draw D3 Performance chart comparison if toggled active */}
                {showPerformanceChart && (
                  <div className="mb-6">
                    <PerformanceComparisonChart
                      studentAverage={studentAverageVal}
                      classAverage={classAverageVal}
                      bestScore={bestScoreVal}
                      classLevel={studentClassLevel}
                    />
                  </div>
                )}

                {/* Leaderboard Stack */}
                <div className="space-y-3.5">
                {users
                  .filter(u => u.role === 'STUDENT')
                  .sort((a, b) => (b.points || 0) - (a.points || 0))
                  .map((usr, index) => {
                    const isCurrentUser = usr.id === studentUser.id;
                    const level = Math.floor((usr.points || 0) / 200) + 1;
                    
                    return (
                      <div
                        key={usr.id}
                        className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 transition-all ${
                          isCurrentUser
                            ? 'bg-[#1e3a8a]/5 border-[#1e3a8a] ring-2 ring-[#1e3a8a]/10 hover:bg-[#1e3a8a]/10'
                            : 'bg-white hover:bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-4 w-full sm:w-auto">
                          {/* Position Badge */}
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-mono font-black border text-sm shrink-0 ${
                            index === 0
                              ? 'bg-yellow-50 text-yellow-600 border-yellow-200 shadow-xs'
                              : index === 1
                              ? 'bg-slate-50 text-slate-500 border-slate-200'
                              : index === 2
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-slate-50 text-slate-500 border-slate-200'
                          }`}>
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`}
                          </div>

                          <div className="relative">
                            <img
                              src={usr.profilePhoto || 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100'}
                              alt="profil"
                              referrerPolicy="no-referrer"
                              className="h-11 w-11 rounded-full object-cover border"
                            />
                            {isCurrentUser && (
                              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#10b981] text-[9px] text-[#2c3e50] font-black">✓</span>
                            )}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-slate-900 font-display">
                                {usr.firstName} {usr.lastName}
                              </h4>
                              {isCurrentUser && (
                                <span className="text-[9px] bg-[#1e3a8a] text-white px-1.5 py-0.5 rounded font-bold font-mono">Moi</span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-550 mt-0.5">
                              {usr.classLevel} • {usr.establishment}
                            </p>
                          </div>
                        </div>

                        {/* Badges / XP summary */}
                        <div className="flex items-center gap-6 justify-between w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0">
                          {/* Badges icons view list */}
                          <div className="flex gap-1.5 flex-wrap">
                            {(usr.badges || []).map(badgeId => {
                              const badgeDetails: Record<string, { label: string; details: string; emoji: string }> = {
                                first_steps: { label: 'Premier Pas', details: 'S\'inscrire', emoji: '🌱' },
                                speed_learner: { label: 'Lecteur Assidu', details: 'Compléter une leçon', emoji: '📚' },
                                perfect_score: { label: 'Élite', details: 'Performance de 20/20', emoji: '🎯' },
                                helpful_tutor: { label: 'Tuteur en herbe', details: 'Aider d\'autres élèves', emoji: '💡' },
                                super_student: { label: 'Savant National', details: 'Niveau d\'excellence', emoji: '👑' }
                              };
                              const badge = badgeDetails[badgeId] || { label: 'Mérite', emoji: '⭐' };
                              return (
                                <span
                                  key={badgeId}
                                  title={`${badge.label}`}
                                  className="h-7 w-7 rounded-lg bg-slate-100 flex items-center justify-center border hover:scale-110 transition-transform cursor-help"
                                >
                                  {badge.emoji}
                                </span>
                              );
                            })}
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-[#1e3a8a] text-base font-black font-mono">
                              {(usr.points || 0)} XP
                            </p>
                            <span className="text-[10px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-100 font-mono">
                              Niveau {level}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Gamified rules of the Togo National curriculum leaderboard */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 border-t pt-6">
                <div className="p-4 bg-slate-50 rounded-2xl text-xs space-y-1.5">
                  <h5 className="font-bold text-slate-800 font-display flex items-center gap-1">
                    📖 Complétion de Leçons
                  </h5>
                  <p className="text-slate-500 leading-normal">Gagnez <b>+55 XP</b> pour chaque leçon ou document PDF/Fiche validé et assimilé sur votre espace.</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl text-xs space-y-1.5">
                  <h5 className="font-bold text-slate-800 font-display flex items-center gap-1">
                    🎯 Quizz & Devoirs
                  </h5>
                  <p className="text-slate-500 leading-normal">Chaque quiz complété rapporte <b>+100 XP</b> de base, avec un bonus proportionnel pour les scores élevés (Ex: +100 XP pour un 20/20!).</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl text-xs space-y-1.5">
                  <h5 className="font-bold text-slate-800 font-display flex items-center gap-1">
                    💡 Entraide & Discussions
                  </h5>
                  <p className="text-slate-500 leading-normal">Gagnez <b>+30 XP</b> pour avoir rédigé une réponse d&apos;aide, et <b>+25 XP</b> supplémentaires si elle est certifiée utile.</p>
                </div>
              </div>
            </div>
          </div>
          );
        })()}

        {/* Floating QR Modal for Mobile Device Sync */}
        {showQrForResource && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white p-7 rounded-3xl max-w-sm w-full space-y-5 shadow-2xl relative text-center border border-slate-200">
              <button
                onClick={() => setShowQrForResource(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold text-base cursor-pointer"
              >
                ✕
              </button>

              <div className="mx-auto flex items-center justify-center bg-blue-50 h-14 w-14 rounded-2xl mb-2.5">
                <Smartphone className="h-7 w-7 text-[#1e3a8a]" />
              </div>

              <div>
                <h4 className="text-base font-bold text-slate-900 font-display">Accéder sur votre Smartphone</h4>
                <p className="text-xs text-slate-400 mt-1.5 leading-normal">Scannez ce QR Code institutionnel pour télécharger ce cours instantanément et l&apos;étudier hors-ligne.</p>
              </div>

              {/* simulated geometric high quality QR CODE */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-center">
                <div className="w-40 h-40 bg-white p-2 border border-slate-200/80 flex flex-col justify-between items-center relative gap-1.5 shadow-xs rounded-xl">
                  {/* Pattern grid lines */}
                  <div className="grid grid-cols-4 gap-2 w-full h-full opacity-85">
                    {[...Array(16)].map((_, i) => (
                      <div
                        key={i}
                        className={`rounded-xs ${
                          (i % 3 === 0 || i === 0 || i === 3 || i === 12 || i === 15) ? 'bg-[#1e3a8a]' : 'bg-slate-200'
                        }`}
                      ></div>
                    ))}
                  </div>
                  {/* Miniature Togo Flag inside QR Code */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-1 rounded border border-slate-100">
                    <div className="w-6 h-4 bg-[#006a4e] flex"></div>
                  </div>
                </div>
              </div>

              <div className="text-xs space-y-1 bg-slate-50 p-3 text-slate-600 rounded-xl border border-slate-100">
                <p className="font-bold text-slate-800 font-display truncate">{showQrForResource.title}</p>
                <p className="text-[10px] text-slate-400 font-mono uppercase">Reference: {showQrForResource.id}</p>
              </div>

              <button
                onClick={() => {
                  alert("Lien de partage copié dans le presse-papier !");
                  setShowQrForResource(null);
                }}
                className="w-full bg-[#1e3a8a] hover:bg-[#152960] text-white font-bold py-3 rounded-2xl text-xs transition-colors cursor-pointer"
              >
                Copier le lien d&apos;inscription directe
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
