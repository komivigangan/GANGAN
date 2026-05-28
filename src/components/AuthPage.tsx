import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { TOGO_LEVELS, TOGO_SERIES, ACADEMIC_SUBJECTS } from '../data';
import { GraduationCap, ShieldCheck, UserCheck, Phone, Mail, Lock, Upload, KeyRound, Smartphone, AlertCircle, ArrowRight } from 'lucide-react';

interface AuthPageProps {
  onLoginSuccess: (user: User) => void;
  users: User[];
  onRegisterUser: (newUser: User) => void;
}

export default function AuthPage({ onLoginSuccess, users, onRegisterUser }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  // Registration fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [establishment, setEstablishment] = useState('Lycée Hedzranawoe - Lomé');
  
  // Student Specifics
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [birthDate, setBirthDate] = useState('2009-01-01');
  const [classLevel, setClassLevel] = useState(TOGO_LEVELS[4]); // default 2nde
  const [series, setSeries] = useState(TOGO_SERIES[0].code);

  // Teacher Specifics
  const [subjectTaught, setSubjectTaught] = useState(ACADEMIC_SUBJECTS[0]);
  const [diploma, setDiploma] = useState('');
  const [certificateFile, setCertificateFile] = useState<string | null>(null);
  
  // Two Factor / SMS Validation State
  const [show2FA, setShow2FA] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [expectedOtp] = useState('228228'); // Togo-themed default OTP
  const [pendingUser, setPendingUser] = useState<User | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!emailOrPhone || !password) {
      setError('Veuillez remplir l\'ensemble des champs de connexion.');
      return;
    }

    // Lookup user by email or phone
    const foundUser = users.find(
      u => (u.email.toLowerCase() === emailOrPhone.toLowerCase() || u.phone === emailOrPhone)
    );

    if (!foundUser) {
      setError('Identifiants incorrects ou compte introuvable.');
      return;
    }

    // Initiate Two-factor authenticating for secure validation
    setPendingUser(foundUser);
    setShow2FA(true);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!firstName || !lastName || !email || !phone || !password) {
      setError('Veuillez renseigner toutes les informations requises.');
      return;
    }

    if (role === 'TEACHER' && (!diploma || !certificateFile)) {
      setError('Les enseignants doivent soumettre une pièce justificative ou un diplôme académique.');
      return;
    }

    const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      setError('Cette adresse e-mail est déjà associée à un compte.');
      return;
    }

    const newUser: User = {
      id: `u_${Date.now()}`,
      role,
      email,
      firstName,
      lastName,
      phone,
      establishment,
      isVerifiedTeacher: role === 'TEACHER' ? false : undefined, // Teachers are unverified by default and await admin check
      gender: role === 'STUDENT' ? gender : undefined,
      birthDate: role === 'STUDENT' ? birthDate : undefined,
      classLevel: role === 'STUDENT' ? classLevel : undefined,
      series: role === 'STUDENT' ? series : undefined,
      profilePhoto: role === 'STUDENT' 
        ? (gender === 'M' ? 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150' : 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150')
        : undefined,
      subjectTaught: role === 'TEACHER' ? subjectTaught : undefined,
      diploma: role === 'TEACHER' ? diploma : undefined,
      certificateFile: role === 'TEACHER' ? certificateFile || 'diploma_proof.pdf' : undefined
    };

    setPendingUser(newUser);
    setShow2FA(true);
  };

  const verifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode !== expectedOtp) {
      setError('Code de validation incorrect. (Saisissez 228228 pour simuler la double-authentification au Togo)');
      return;
    }

    if (pendingUser) {
      if (!isLogin) {
        onRegisterUser(pendingUser);
      }
      onLoginSuccess(pendingUser);
    }
  };

  const simulateFileUpload = (fileName: string) => {
    setCertificateFile(fileName);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-4">
        {/* Flag decoration for Togolese institutional feel - sleek minimalist bars */}
        <div className="flex justify-center items-center space-x-1.5 mb-5">
          <div className="w-8 h-1.5 rounded-full bg-[#006a4e]"></div>
          <div className="w-8 h-1.5 rounded-full bg-[#ffc400]"></div>
          <div className="w-8 h-1.5 rounded-full bg-[#d21034]"></div>
          <div className="w-8 h-1.5 rounded-full bg-[#ffc400]"></div>
          <div className="w-8 h-1.5 rounded-full bg-[#006a4e]"></div>
        </div>

        <h2 className="text-4xl font-extrabold text-[#1e3a8a] tracking-tight font-display">
          EDUCONNECT
        </h2>
        <p className="mt-1 text-[11px] font-bold tracking-widest text-emerald-600 uppercase font-mono">
          Lycée Hedzranawoe — Lomé, Togo
        </p>
        <p className="mt-3 text-sm text-slate-550 max-w-sm mx-auto leading-relaxed">
          Espace numérique unifié pour les élèves, les enseignants et l&apos;administration scolaire.
        </p>
      </div>

      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-10 px-8 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.06)] rounded-3xl border border-slate-200/80 sm:px-12 bento-card">
          
          {/* Main 2FA OTP modal */}
          {show2FA ? (
            <form onSubmit={verifyOtp} className="space-y-6 text-center">
              <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-100">
                <ShieldCheck className="h-7 w-7 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 font-display">
                  Double Authentification Requise
                </h3>
                <p className="mt-2 text-xs text-slate-550 max-w-sm mx-auto leading-relaxed">
                  Pour sécuriser votre session, nous avons envoyé un code de vérification SMS / E-mail à destination de votre numéro de téléphone.
                </p>
                <div className="mt-3 px-4 py-2 bg-[#1e3a8a]/5 border border-[#1e3a8a]/10 rounded-xl inline-block">
                  <p className="text-xs font-bold text-[#1e3a8a]">
                    Saisissez <code className="font-mono bg-white px-1.5 py-0.5 rounded shadow-sm text-emerald-600">228228</code> pour valider la simulation.
                  </p>
                </div>
              </div>

              <div>
                <label className="sr-only">Code OTP</label>
                <div className="relative mt-1 rounded-2xl shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                    <KeyRound className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Saisir les 6 chiffres"
                    className="block w-full rounded-2xl border-slate-200 pl-11 text-center text-xl tracking-widest font-mono font-bold focus:border-[#1e3a8a] focus:ring-2 focus:ring-[#1e3a8a]/10 border p-3.5 transition-all outline-none bg-slate-50/50"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-100 bg-red-50 p-3.5 text-xs text-red-700 flex items-center justify-center gap-2 font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShow2FA(false)}
                  className="w-1/2 flex justify-center py-3 px-4 border border-slate-200 rounded-2xl shadow-xs text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 focus:outline-none transition-colors cursor-pointer"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  className="w-1/2 flex justify-center py-3 px-4 border border-transparent rounded-2xl shadow-sm text-xs font-bold text-white bg-[#1e3a8a] hover:bg-[#152960] focus:outline-none transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Confirmer</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          ) : (
            // Regular Login or Register forms
            <>
              {/* Tab selector */}
              <div className="flex border-b border-slate-100 pb-3 mb-6">
                <button
                  onClick={() => { setIsLogin(true); setError(''); }}
                  className={`w-1/2 py-2 text-center text-sm font-bold tracking-tight transition-colors duration-200 border-b-2 font-display ${
                    isLogin ? 'border-[#1e3a8a] text-[#1e3a8a]' : 'border-transparent text-slate-400 hover:text-slate-500'
                  }`}
                >
                  Connexion Portails
                </button>
                <button
                  onClick={() => { setIsLogin(false); setError(''); }}
                  className={`w-1/2 py-2 text-center text-sm font-bold tracking-tight transition-colors duration-200 border-b-2 font-display ${
                    !isLogin ? 'border-[#1e3a8a] text-[#1e3a8a]' : 'border-transparent text-slate-400 hover:text-slate-500'
                  }`}
                >
                  Créer un compte
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded-xl border border-red-150 bg-red-50 p-3.5 text-xs text-red-700 flex items-center gap-2 font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {isLogin ? (
                // L O G I N   F O R M
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 font-display">Adresse Email ou Téléphone Togolais</label>
                    <div className="mt-1.5 relative rounded-2xl shadow-sm">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                        <Mail className="h-4.5 w-4.5 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        required
                        value={emailOrPhone}
                        onChange={(e) => setEmailOrPhone(e.target.value)}
                        placeholder="yao.awovi@student.tg ou +228 92 88 44 22"
                        className="block w-full rounded-2xl border-slate-200 pl-11 focus:border-[#1e3a8a] focus:ring-2 focus:ring-[#1e3a8a]/15 border p-3 text-xs outline-none bg-slate-50/50"
                      />
                    </div>
                    <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 leading-normal space-y-1">
                      <p className="font-semibold text-[#1e3a8a]">Astuces de connexion directe :</p>
                      <ul className="list-disc pl-3.5 space-y-0.5">
                        <li>Élève : <code className="font-mono bg-white px-1 py-0.5 rounded shadow-xs text-slate-700 font-bold">yao.awovi@student.tg</code></li>
                        <li>Professeur : <code className="font-mono bg-white px-1 py-0.5 rounded shadow-xs text-slate-700 font-bold">k.amayi@lycee-hedzranawoe.tg</code></li>
                        <li>Direction : <code className="font-mono bg-white px-1 py-0.5 rounded shadow-xs text-slate-700 font-bold">direction@lycee-hedzranawoe.tg</code></li>
                      </ul>
                      <p className="mt-1 font-semibold text-emerald-600 italic">Tout mot de passe simulé est accepté.</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 font-display">Mot de passe</label>
                    <div className="mt-1.5 relative rounded-2xl shadow-sm">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                        <Lock className="h-4.5 w-4.5 text-slate-400" />
                      </div>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="block w-full rounded-2xl border-slate-200 pl-11 focus:border-[#1e3a8a] focus:ring-2 focus:ring-[#1e3a8a]/15 border p-3 text-xs outline-none bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        type="checkbox"
                        defaultChecked
                        className="h-4 w-4 text-[#1e3a8a] border-slate-300 rounded focus:ring-[#1e3a8a]"
                      />
                      <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-600 font-medium">
                        Se souvenir de moi
                      </label>
                    </div>

                    <div className="text-xs">
                      <button
                        type="button"
                        onClick={() => alert("Pour la démonstration, connectez-vous avec l'un des comptes répertoriés ci-dessus.")}
                        className="font-bold text-[#1e3a8a] hover:underline"
                      >
                        Mot de passe oublié ?
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-2xl shadow-xs text-xs font-bold text-white bg-[#1e3a8a] hover:bg-[#152960] focus:outline-none transition-colors cursor-pointer"
                  >
                    Se connecter à EduConnect
                  </button>
                </form>
              ) : (
                // R E G I S T E R   F O R M
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  {/* Select register role */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 font-display mb-2">Vous êtes ?</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRole('STUDENT')}
                        className={`py-3 px-3 border rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                          role === 'STUDENT'
                            ? 'bg-blue-50/70 border-[#1e3a8a] text-[#1e3a8a] shadow-xs'
                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <UserCheck className="h-4 w-4" />
                        Élève / Apprenant
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('TEACHER')}
                        className={`py-3 px-3 border rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                          role === 'TEACHER'
                            ? 'bg-blue-50/70 border-[#1e3a8a] text-[#1e3a8a] shadow-xs'
                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <GraduationCap className="h-4 w-4" />
                        Professeur / Formateur
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Nom de famille</label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="ex: KOFFI"
                        className="mt-1 block w-full rounded-xl border-slate-200 focus:border-[#1e3a8a] border p-2.5 text-xs outline-none bg-slate-50/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Prénom</label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="ex: Yao"
                        className="mt-1 block w-full rounded-xl border-slate-200 focus:border-[#1e3a8a] border p-2.5 text-xs outline-none bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Téléphone (+228)</label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+228 90 99 88 77"
                        className="mt-1 block w-full rounded-xl border-slate-200 focus:border-[#1e3a8a] border p-2.5 text-xs outline-none bg-slate-50/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Adresse Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nom@example.tg"
                        className="mt-1 block w-full rounded-xl border-slate-200 focus:border-[#1e3a8a] border p-2.5 text-xs outline-none bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600">Établissement scolaire</label>
                    <input
                      type="text"
                      required
                      value={establishment}
                      onChange={(e) => setEstablishment(e.target.value)}
                      className="mt-1 block w-full rounded-xl border-slate-200 focus:border-[#1e3a8a] border p-2.5 text-xs outline-none bg-slate-50/50"
                    />
                  </div>

                  {/* S T U D E N T    S P E C I F I C S */}
                  {role === 'STUDENT' && (
                    <div className="p-4 bg-slate-50 rounded-2xl space-y-3.5 border border-slate-100">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-display">
                        Informations de l&apos;élève
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-slate-500 font-medium">Genre</label>
                          <select
                            value={gender}
                            onChange={(e) => setGender(e.target.value as 'M' | 'F')}
                            className="mt-1 block w-full rounded-xl border-slate-200 bg-white border p-2 text-xs outline-none"
                          >
                            <option value="M">Masculin (M)</option>
                            <option value="F">Féminin (F)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 font-medium">Naissance</label>
                          <input
                            type="date"
                            required
                            value={birthDate}
                            onChange={(e) => setBirthDate(e.target.value)}
                            className="mt-1 block w-full rounded-xl border-slate-200 bg-white border p-1.5 text-xs outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-slate-500 font-medium">Niveau scolaire</label>
                          <select
                            value={classLevel}
                            onChange={(e) => setClassLevel(e.target.value)}
                            className="mt-1 block w-full rounded-xl border-slate-200 bg-white border p-2 text-xs outline-none"
                          >
                            {TOGO_LEVELS.map(lvl => (
                              <option key={lvl} value={lvl}>{lvl}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 font-medium">Série</label>
                          <select
                            value={series}
                            onChange={(e) => setSeries(e.target.value)}
                            className="mt-1 block w-full rounded-xl border-slate-200 bg-white border p-2 text-xs outline-none"
                          >
                            {TOGO_SERIES.map(se => (
                              <option key={se.code} value={se.code}>{se.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* T E A C H E R    S P E C I F I C S */}
                  {role === 'TEACHER' && (
                    <div className="p-4 bg-slate-50 rounded-2xl space-y-3.5 border border-slate-100">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-display">
                        Fiche Enseignante (A Validation Administrative)
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] text-slate-500 font-medium">Matière</label>
                          <select
                            value={subjectTaught}
                            onChange={(e) => setSubjectTaught(e.target.value)}
                            className="mt-1 block w-full rounded-xl border-slate-200 bg-white border p-2 text-xs outline-none"
                          >
                            {ACADEMIC_SUBJECTS.map(sub => (
                              <option key={sub} value={sub}>{sub}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 font-medium">Dernier Diplôme</label>
                          <input
                            type="text"
                            required
                            value={diploma}
                            onChange={(e) => setDiploma(e.target.value)}
                            placeholder="ex: Master II"
                            className="mt-1 block w-full rounded-xl border-slate-200 bg-white border p-1.5 text-xs outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-550 font-medium mb-1.5">
                          Justificatif (Attestation, Diplôme, etc.)
                        </label>
                        <div className="border border-dashed border-slate-300 rounded-2xl p-4 text-center hover:bg-slate-100/50 transition-colors cursor-pointer relative bg-white">
                          <input
                            type="file"
                            onChange={(e) => {
                              const files = e.target.files;
                              if (files && files[0]) {
                                simulateFileUpload(files[0].name);
                              }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <Upload className="mx-auto h-5 w-5 text-slate-400" />
                          <p className="mt-1 text-xs text-slate-505">
                            {certificateFile ? (
                              <span className="font-bold text-emerald-600">✓ {certificateFile}</span>
                            ) : (
                              'Glissez ou cliquez pour charger le PDF'
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-600">Mot de passe secret</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="mt-1 block w-full rounded-xl border-slate-200 focus:border-[#1e3a8a] border p-2.5 text-xs outline-none bg-slate-50/50"
                    />
                  </div>

                  <p className="text-[10px] text-slate-450 leading-relaxed font-normal">
                    * En vous inscrivant, vous reconnaissez que les informations fournies seront validées par la direction de l&apos;établissement scolaire togolais avant d&apos;activer l&apos;ensemble de vos droits scolaires.
                  </p>

                  <button
                    type="submit"
                    className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-2xl shadow-xs text-xs font-bold text-white bg-[#1e3a8a] hover:bg-[#152960] focus:outline-none transition-all cursor-pointer"
                  >
                    Demander l&apos;adhésion au lycée
                  </button>
                </form>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}

