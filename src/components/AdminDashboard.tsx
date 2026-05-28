import React, { useState } from 'react';
import { User, PedagogicalResource, Announcement, CalendarEvent } from '../types';
import { TOGO_LEVELS, ACADEMIC_SUBJECTS } from '../data';
import { CheckCircle, XCircle, Users, FileText, Settings, Award, Bell, Shield, Calendar, Server, HelpCircle, Eye, CornerDownRight, Plus, EyeOff, Save, RefreshCw, Trash2, Database, UploadCloud } from 'lucide-react';

interface AdminDashboardProps {
  adminUser: User;
  users: User[];
  onVerifyTeacher: (teacherId: string, status: boolean) => void;
  resources: PedagogicalResource[];
  onApproveResource: (resourceId: string, isApproved: boolean, feedback?: string) => void;
  announcements: Announcement[];
  onAddAnnouncement: (ann: Announcement) => void;
  calendarEvents: CalendarEvent[];
  onLogOut: () => void;
}

export default function AdminDashboard({
  adminUser,
  users,
  onVerifyTeacher,
  resources,
  onApproveResource,
  announcements,
  onAddAnnouncement,
  calendarEvents,
  onLogOut
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'METRICS' | 'TEACHERS' | 'RESOURCES' | 'ANNOUNCEMENTS' | 'BACKUPS'>('METRICS');
  
  // Announcement states
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annClassLevel, setAnnClassLevel] = useState('ALL');
  const [annSuccess, setAnnSuccess] = useState('');

  // Rejection feedback state
  const [rejectionFeedback, setRejectionFeedback] = useState<Record<string, string>>({});
  const [showRejectInput, setShowRejectInput] = useState<Record<string, boolean>>({});

  // Backup state
  const [backupLogs, setBackupLogs] = useState<Array<{ id: string; date: string; status: string; size: string }>>([
    { id: 'b1', date: '2026-05-28 01:00', status: 'RÉUSSI (AUTO)', size: '3.4 MB' },
    { id: 'b2', date: '2026-05-27 01:00', status: 'RÉUSSI (AUTO)', size: '3.3 MB' },
    { id: 'b3', date: '2026-05-26 01:00', status: 'RÉUSSI (AUTO)', size: '3.2 MB' },
  ]);
  const [isBackingUp, setIsBackingUp] = useState(false);

  // Stats calculation
  const totalStudents = users.filter(u => u.role === 'STUDENT').length;
  const totalTeachers = users.filter(u => u.role === 'TEACHER').length;
  const unverifiedTeachers = users.filter(u => u.role === 'TEACHER' && !u.isVerifiedTeacher).length;
  const pendingResources = resources.filter(r => r.status === 'PENDING').length;
  const approvedResources = resources.filter(r => r.status === 'APPROVED').length;

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;

    const newAnn: Announcement = {
      id: `ann_${Date.now()}`,
      title: annTitle,
      content: annContent,
      authorName: `M. ${adminUser.lastName} (Administration)`,
      authorRole: 'ADMIN',
      targetClass: annClassLevel,
      createdAt: new Date().toISOString()
    };

    onAddAnnouncement(newAnn);
    setAnnTitle('');
    setAnnContent('');
    setAnnSuccess('L\'annonce institutionnelle a été publiée et notifiée à l\'ensemble des utilisateurs ciblés !');
    setTimeout(() => setAnnSuccess(''), 3000);
  };

  const triggerManualBackup = () => {
    setIsBackingUp(true);
    setTimeout(() => {
      const newLog = {
        id: `b_${Date.now()}`,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        status: 'RÉUSSI (MANUEL)',
        size: `${(Math.random() * 0.5 + 3.4).toFixed(1)} MB`
      };
      setBackupLogs([newLog, ...backupLogs]);
      setIsBackingUp(false);
    }, 1500);
  };

  return (
    <div className="bg-slate-55 min-h-screen text-slate-900 font-sans selection:bg-[#10b981]/30 pb-16">
      {/* Top Banner Administration */}
      <header className="bg-gradient-to-r from-[#0f172a] to-[#1e3b8b] text-white border-b border-blue-900/60 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-40 bg-indigo-505/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 py-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-700/50 shadow-md">
              <Shield className="h-7 w-7 text-[#10b981]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight font-display text-white">PORTAIL DIRECTION ADMINISTRATIVE</h1>
              <p className="text-xs text-slate-300 mt-0.5">Lycée Hedzranawoe TOGO • Intégration, contrôle des cours et habilitations</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 flex-wrap justify-center font-mono">
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-[#10b981] border border-[#10b981]/20 text-[11px] font-bold flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10b981] animate-ping"></span>
              Serveur Togo-EduConnect Actif
            </span>
            <button
              onClick={onLogOut}
              className="text-xs bg-rose-600/90 hover:bg-rose-600 text-white font-bold py-2 px-4 rounded-xl transition-all border border-rose-500/20 cursor-pointer shadow-xs"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-8 sm:px-8">
        
        {/* Navigation - Bento Pill layout tab container */}
        <div className="flex flex-wrap gap-2 mb-8 bg-slate-100 p-2 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab('METRICS')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold font-display uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'METRICS'
                ? 'bg-[#1e3a8a] text-white shadow-xs'
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <Users className="h-4 w-4" />
            Statistiques & Métriques
          </button>
          
          <button
            onClick={() => setActiveTab('TEACHERS')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold font-display uppercase tracking-wider transition-all cursor-pointer relative ${
              activeTab === 'TEACHERS'
                ? 'bg-[#1e3a8a] text-white shadow-xs'
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <Award className="h-4 w-4" />
            Vérification Enseignants
            {unverifiedTeachers > 0 && (
              <span className="absolute -top-1.5 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white leading-none font-mono">
                {unverifiedTeachers}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('RESOURCES')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold font-display uppercase tracking-wider transition-all cursor-pointer relative ${
              activeTab === 'RESOURCES'
                ? 'bg-[#1e3a8a] text-white shadow-xs'
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <FileText className="h-4 w-4" />
            Validation des Cours
            {pendingResources > 0 && (
              <span className="absolute -top-1.5 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white leading-none animate-pulse font-mono">
                {pendingResources}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('ANNOUNCEMENTS')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold font-display uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'ANNOUNCEMENTS'
                ? 'bg-[#1e3a8a] text-white shadow-xs'
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <Bell className="h-4 w-4" />
            Annonces Générales
          </button>

          <button
            onClick={() => setActiveTab('BACKUPS')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold font-display uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'BACKUPS'
                ? 'bg-[#1e3a8a] text-white shadow-xs'
                : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <Server className="h-4 w-4" />
            Sécurité & Sauvegardes
          </button>
        </div>

        {/* C O N T E N T   S E C T I O N S */}

        {/* Tab 1: METRICS */}
        {activeTab === 'METRICS' && (
          <div className="space-y-6">
            
            {/* Quick stats asymmetric bento grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              
              <div className="bg-white rounded-3xl border border-slate-205/85 p-6 flex items-center justify-between hover:scale-[1.01] hover:shadow-xs transition-all bento-card">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-display">Effectif Élèves</p>
                  <h3 className="text-4xl font-extrabold text-[#1e3a8a] mt-1 font-mono tracking-tight">{totalStudents}</h3>
                </div>
                <div className="p-3 bg-blue-50 text-[#1e3a8a] rounded-2xl border border-blue-100">
                  <Users className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-205/85 p-6 flex items-center justify-between hover:scale-[1.01] hover:shadow-xs transition-all bento-card">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-display">Corps Enseignant</p>
                  <h3 className="text-4xl font-extrabold text-slate-800 mt-1 font-mono tracking-tight">{totalTeachers}</h3>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
                  <Award className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-205/85 p-6 flex items-center justify-between hover:scale-[1.01] hover:shadow-xs transition-all bento-card border-dashed">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-display">Attente Directrice</p>
                  <h3 className="text-4xl font-extrabold text-amber-600 mt-1 font-mono tracking-tight">{pendingResources}</h3>
                </div>
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100">
                  <FileText className="h-6 w-6 animate-pulse" />
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-205/85 p-6 flex items-center justify-between hover:scale-[1.01] hover:shadow-xs transition-all bento-card">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-display">Documents Scolaires</p>
                  <h3 className="text-4xl font-extrabold text-[#1e3a8a] mt-1 font-mono tracking-tight">{approvedResources}</h3>
                </div>
                <div className="p-3 bg-[#10b981]/10 text-emerald-700 rounded-2xl border border-emerald-100">
                  <CheckCircle className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Dashboard summary analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 p-6 bento-card">
                <h4 className="text-sm font-bold text-slate-800 mb-4 font-display uppercase tracking-widest border-b border-slate-100 pb-2.5">Agenda Administratif & Examens</h4>
                <div className="space-y-3.5">
                  {calendarEvents.map((evt) => (
                    <div key={evt.id} className="p-4 bg-slate-50/60 rounded-2xl border border-slate-205/80 flex gap-4 items-start hover:bg-slate-50 transition-colors">
                      <div className={`p-2.5 rounded-xl text-white ${
                        evt.type === 'EXAM' ? 'bg-amber-500' : evt.type === 'HOLIDAY' ? 'bg-rose-500' : 'bg-[#1e3a8a]'
                      } shadow-xs`}>
                        <Calendar className="h-4.5 w-4.5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center flex-wrap gap-1">
                          <h5 className="text-sm font-bold text-slate-800 font-display">{evt.title}</h5>
                          <span className="text-[10px] font-mono bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold">{evt.date}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{evt.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col justify-between bento-card">
                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-3 font-display uppercase tracking-widest">Contrôle de Conformité</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Toutes les contributions passent par ce portail pour validation. Les enseignants reçoivent une notification instantanée en cas de validation ou correction requise avant mise en ligne.
                  </p>
                  
                  <div className="space-y-2.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-200 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-450 text-[11px]">Audit système:</span>
                      <span className="font-bold text-emerald-600 text-[11px]">OPTIMAL</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450 text-[11px]">Sauvegarde automatique:</span>
                      <span className="font-bold text-[#1e3a8a] text-[11px]">ACTIF (CHRON)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-450 text-[11px]">Réglementation Togo:</span>
                      <span className="font-bold text-amber-600 text-[11px]">CONFORME CEP</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4.5 border-t border-slate-100 flex flex-col gap-2.5">
                  <button
                    onClick={() => setActiveTab('RESOURCES')}
                    className="w-full text-center bg-[#1e3a8a] hover:bg-[#152960] text-white font-bold text-xs py-3 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    Valider les cours en attente ({pendingResources})
                  </button>
                  
                  <button
                    onClick={() => setActiveTab('TEACHERS')}
                    className="w-full text-center bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs py-3 px-4 rounded-xl transition-colors cursor-pointer"
                  >
                    Vérifier les enseignants ({unverifiedTeachers})
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab 2: TEACHERS */}
        {activeTab === 'TEACHERS' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden bento-card">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center flex-wrap gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Validation des Postulants Enseignants</h3>
                <p className="text-xs text-slate-500">Approuvez les pièces justificatives officielles des professeurs du Lycée Public Hedzranawoe.</p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-[#1e3a8a] border border-blue-100 font-mono">
                {users.filter(u => u.role === 'TEACHER').length} Académiciens
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {users.filter(u => u.role === 'TEACHER').map((teacher) => (
                <div key={teacher.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:bg-slate-50/50 transition-colors">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-905 font-display">{teacher.lastName} {teacher.firstName}</h4>
                      {teacher.isVerifiedTeacher ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 font-mono">
                          Habilité Direction
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100 animate-pulse font-mono">
                          Vérification en attente
                        </span>
                      )}
                    </div>
                    
                    <div className="text-xs text-slate-500 space-y-1 bg-slate-50/60 p-3.5 rounded-xl border border-slate-150">
                      <p><b className="text-slate-700 font-display">Spécialité enseignée:</b> {teacher.subjectTaught} — {teacher.establishment}</p>
                      <p><b className="text-slate-700 font-display">Adresse mél:</b> {teacher.email} | <b className="text-slate-700 font-display">Contact mobile:</b> {teacher.phone}</p>
                      <p><b className="text-slate-700 font-display">Dernier diplôme reconnu:</b> {teacher.diploma}</p>
                      <p className="inline-flex items-center gap-1.5 text-[#1e3a8a] bg-blue-50 px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold mt-1.5">
                        📄 Attestation Certifiée : {teacher.certificateFile}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 self-center shrink-0">
                    {!teacher.isVerifiedTeacher ? (
                      <button
                        onClick={() => onVerifyTeacher(teacher.id, true)}
                        className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Accorder l&apos;accès
                      </button>
                    ) : (
                      <button
                        onClick={() => onVerifyTeacher(teacher.id, false)}
                        className="bg-rose-50 hover:bg-rose-105 text-rose-700 border border-rose-100 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <XCircle className="h-4 w-4" />
                        Retirer les droits
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: RESOURCES */}
        {activeTab === 'RESOURCES' && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden bento-card">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50">
                <h3 className="text-base font-bold text-slate-900 font-display">Contrôle de validation des ressources</h3>
                <p className="text-xs text-slate-500">Assurez-vous que les chapitres de cours soient en adéquation stricte avec les directives du ministère de l&apos;éducation togolaise.</p>
              </div>

              {resources.filter(r => r.status === 'PENDING').length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-2.5" />
                  <p className="text-sm font-bold text-slate-750 font-display">Tous les cours ont été instruits.</p>
                  <p className="text-xs text-slate-400 mt-1">Aucun document n&apos;est actuellement en attente d&apos;autorisation administrative.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {resources.filter(r => r.status === 'PENDING').map((res) => (
                    <div key={res.id} className="p-6 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-bold text-slate-900 font-display">{res.title}</h4>
                            <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#1e3a8a] text-[10px] font-bold uppercase font-mono border border-blue-105">{res.type}</span>
                            <span className="px-2.5 py-0.5 rounded-lg bg-purple-50 text-purple-900 text-[10px] font-bold font-mono border border-purple-105">{res.classLevel} - Série {res.series}</span>
                          </div>
                          
                          <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                            Rédacteur : <b className="text-slate-600">{res.teacherName}</b> • {res.subject} • {res.fileSize || 'N/A'}
                          </p>
                          
                          <p className="text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 leading-relaxed max-w-3xl">
                            {res.description}
                          </p>
                        </div>

                        {/* Approvals action */}
                        <div className="flex gap-2 self-start shrink-0">
                          <button
                            onClick={() => onApproveResource(res.id, true)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <CheckCircle className="h-4 w-4 text-slate-950" />
                            Valider & Diffuser
                          </button>
                          
                          <button
                            onClick={() => setShowRejectInput({ ...showRejectInput, [res.id]: !showRejectInput[res.id] })}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-100 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <XCircle className="h-4 w-4" />
                            Corriger...
                          </button>
                        </div>
                      </div>

                      {/* Rejection comment text area */}
                      {showRejectInput[res.id] && (
                        <div className="p-4 bg-rose-50/55 rounded-2xl border border-rose-100 space-y-3 max-w-2xl animate-fade-in">
                          <label className="block text-xs font-bold text-rose-900 font-display uppercase tracking-wider">Motif d&apos;ajustement exigé :</label>
                          <textarea
                            rows={2}
                            value={rejectionFeedback[res.id] || ''}
                            onChange={(e) => setRejectionFeedback({ ...rejectionFeedback, [res.id]: e.target.value })}
                            placeholder="Veuillez spécifier ce qui doit être modifié (ex: Fichier corrompu, programme hors sujet...)"
                            className="block w-full rounded-xl border-slate-200 bg-white p-3 text-xs outline-none focus:border-rose-500 border"
                          />
                          <button
                            onClick={() => {
                              onApproveResource(res.id, false, rejectionFeedback[res.id] || "Le document ne correspond pas au canevas officiel.");
                              setShowRejectInput({ ...showRejectInput, [res.id]: false });
                            }}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl cursor-pointer"
                          >
                            Exécuter le renvoi
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Approved and rejected directory reference */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 bento-card">
              <h4 className="text-sm font-bold text-slate-800 mb-4 font-display uppercase tracking-widest border-b border-slack-100 pb-2">Historique d&apos;Instruction</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full text-xs text-left text-slate-600">
                  <thead className="bg-[#0f172a] text-slate-300 uppercase text-[10px] font-bold tracking-wider rounded-xl">
                    <tr>
                      <th className="px-5 py-3 rounded-l-xl">Titre du document académique</th>
                      <th className="px-5 py-3">Matière / Niveau</th>
                      <th className="px-5 py-3">Professeur rédacteur</th>
                      <th className="px-5 py-3 rounded-r-xl">Décision Administrative</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {resources.filter(r => r.status !== 'PENDING').map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-slate-900 font-display">{r.title}</td>
                        <td className="px-5 py-3.5">{r.subject} <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded ml-1">{r.classLevel}</span></td>
                        <td className="px-5 py-3.5">{r.teacherName}</td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                            r.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-rose-50 text-rose-850 border border-rose-100'
                          }`}>
                            {r.status === 'APPROVED' ? 'Publié aux Élèves' : 'Refusé / Correction'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {resources.filter(r => r.status !== 'PENDING').length === 0 && (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-slate-400">Aucun historique de révision n&apos;est enregistré.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: ANNOUNCEMENTS */}
        {activeTab === 'ANNOUNCEMENTS' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4 bento-card">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest font-display">Diffuser un Communiqué</h3>
              <p className="text-xs text-slate-500">Publiez une annonce majeure qui s&apos;affichera en tête des flux élèves et enseignants.</p>
              
              <form onSubmit={handlePostAnnouncement} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Objet du Communiqué</label>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="ex: Fermeture exceptionnelle et calendrier de bac"
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs outline-none focus:border-[#1e3a8a] border bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Destinataires</label>
                  <select
                    value={annClassLevel}
                    onChange={(e) => setAnnClassLevel(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs outline-none focus:border-[#1e3a8a] border bg-slate-50/50 cursor-pointer"
                  >
                    <option value="ALL">Tout l&apos;Établissement (Général + Technique)</option>
                    {TOGO_LEVELS.map(lvl => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 font-display uppercase tracking-wider">Texte de l&apos;Annonce</label>
                  <textarea
                    rows={4}
                    required
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    placeholder="Rédigez ici le message officiel de la Direction administrative..."
                    className="mt-1.5 block w-full rounded-xl border-slate-200 p-3 text-xs outline-none focus:border-[#1e3a8a] border bg-slate-50/50"
                  />
                </div>

                {annSuccess && (
                  <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 text-xs font-bold">
                    {annSuccess}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#1e3a8a] hover:bg-[#152960] rounded-2xl py-3 text-xs font-bold text-white transition-all cursor-pointer shadow-xs"
                >
                  Publier l&apos;annonce officielle
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 bento-card">
              <h3 className="text-sm font-bold text-slate-800 mb-4 font-display uppercase tracking-widest border-b border-slate-100 pb-2.5">Tableau des Annonces Actives</h3>
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-4 bg-slate-50/75 rounded-2xl border border-slate-200 space-y-2.5">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <h4 className="text-xs font-bold text-slate-900 font-display">{ann.title}</h4>
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#1e3a8a] border border-blue-105 text-[9px] font-bold font-mono">
                        Niveau: {ann.targetClass}
                      </span>
                    </div>
                    
                    <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-xl border border-slate-150">{ann.content}</p>
                    
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono pt-1">
                      <span>{ann.authorName}</span>
                      <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
                {announcements.length === 0 && (
                  <div className="p-10 text-center text-slate-450 border border-dashed rounded-2xl">
                    Aucun communiqué publié ou actif pour l&apos;établissement.
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* Tab 5: BACKUPS */}
        {activeTab === 'BACKUPS' && (
          <div className="space-y-6 animate-fade-in text-slate-900">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5 bento-card">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 font-display uppercase tracking-wider">Archivage Scolaire & Base SQL</h3>
                  <p className="text-xs text-slate-500">Téléchargez ou archivez l&apos;ensemble des scores, devoirs et ressources hébergées de manière cryptée.</p>
                </div>
                
                <button
                  onClick={triggerManualBackup}
                  disabled={isBackingUp}
                  className="bg-[#10b981] hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-450 text-slate-950 font-bold text-xs py-3 px-5 rounded-2xl flex items-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  <RefreshCw className={`h-4 w-4 text-slate-950 ${isBackingUp ? 'animate-spin' : ''}`} />
                  {isBackingUp ? 'Sauvegarde cryptée...' : 'Créer Snapshot Base'}
                </button>
              </div>

              <div className="bg-slate-50/70 rounded-2xl border border-slate-200/80 p-5">
                <h4 className="text-xs font-bold text-slate-650 mb-3 font-display uppercase tracking-wider">Copie de sauvegarde et Hash Securisé (AES-256)</h4>
                
                <div className="space-y-3">
                  {backupLogs.map((log) => (
                    <div key={log.id} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3">
                      <div className="flex items-center gap-3">
                        <Database className="h-5 w-5 text-emerald-600 shrink-0" />
                        <div>
                          <p className="font-bold text-slate-800 font-mono">TogoEduConnect_Database_Backup_{log.id}.tar</p>
                          <p className="text-[10px] text-slate-400 font-mono">MD5 Hash: afee897b399201f893ce74</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 justify-between sm:justify-end">
                        <span className="text-slate-400 font-mono">{log.date}</span>
                        <span className="font-mono bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded border border-emerald-100 font-bold text-[10px]">{log.status}</span>
                        <span className="font-mono text-slate-500 font-bold">{log.size}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
