import { PedagogicalResource, Assessment, User, Announcement, StudentSubmission, CalendarEvent } from './types';

export const TOGO_LEVELS = [
  '6ème', '5ème', '4ème', '3ème', 
  '2nde S (Scientifique)', '2nde LE (Littéraire)',
  '1ère A4', '1ère C', '1ère D', '1ère G2', '1ère TI', '1ère F',
  'Tle A4', 'Tle C', 'Tle D', 'Tle G2', 'Tle TI', 'Tle F'
];

export const TOGO_SERIES = [
  { code: 'Général', name: 'Enseignement Général' },
  { code: 'A4', name: 'Série A4 (Littérature et Sciences Humaines)' },
  { code: 'C', name: 'Série C (Mathématiques et Physiques)' },
  { code: 'D', name: 'Série D (Sciences de la Vie et de la Terre)' },
  { code: 'G2', name: 'Série G2 (Techniques Quantitatives de Gestion / Comptabilité)' },
  { code: 'TI', name: 'Série TI (Technologies de l\'Information)' },
  { code: 'F', name: 'Série F (Sciences et Technologies Industrielles)' }
];

export const ACADEMIC_SUBJECTS = [
  'Mathématiques',
  'Physique-Chimie',
  'Sciences de la Vie et de la Terre (SVT)',
  'Français & Littérature',
  'Histoire-Géographie',
  'Philosophie',
  'Anglais',
  'Informatique & Programmation',
  'Comptabilité générale',
  'Économe & Droit',
  'Éducation Civique & Morale'
];

export const DEFAULT_USERS: User[] = [
  {
    id: 'admin_1',
    role: 'ADMIN',
    email: 'direction@lycee-hedzranawoe.tg',
    firstName: 'Koffi',
    lastName: 'ADJAMAGBO',
    phone: '+228 90 12 34 56',
    establishment: 'Lycée Hedzranawoe - Lomé'
  },
  {
    id: 'teacher_1',
    role: 'TEACHER',
    email: 'k.amayi@lycee-hedzranawoe.tg',
    firstName: 'Komi',
    lastName: 'AMAYI',
    phone: '+228 92 88 44 22',
    establishment: 'Lycée Hedzranawoe',
    isVerifiedTeacher: true,
    subjectTaught: 'Mathématiques',
    diploma: 'Master en Mathématiques Pures (Université de Lomé)',
    certificateFile: 'Diplome_Master_Amayi.pdf'
  },
  {
    id: 'teacher_2',
    role: 'TEACHER',
    email: 'a.lawson@lycee-hedzranawoe.tg',
    firstName: 'Abla',
    lastName: 'LAWSON',
    phone: '+228 99 33 55 77',
    establishment: 'Lycée Hedzranawoe',
    isVerifiedTeacher: true,
    subjectTaught: 'Comptabilité générale',
    diploma: 'Maîtrise en Gestion (Institut National des Sciences de Gestion - Togo)',
    certificateFile: 'Maitrise_Gestion_Lawson.pdf'
  },
  {
    id: 'teacher_unverified',
    role: 'TEACHER',
    email: 'm.kodjo@gmail.com',
    firstName: 'Messan',
    lastName: 'KODJO',
    phone: '+228 91 22 33 44',
    establishment: 'Lycée Technique de Lomé',
    isVerifiedTeacher: false, // In pending validation
    subjectTaught: 'Informatique & Programmation',
    diploma: 'Licence Professionnelle en Génie Logiciel',
    certificateFile: 'Projet_Insertion_Licence.pdf'
  },
  {
    id: 'student_1',
    role: 'STUDENT',
    email: 'yao.awovi@student.tg',
    firstName: 'Yao',
    lastName: 'AWOBI',
    phone: '+228 93 44 11 00',
    establishment: 'Lycée Hedzranawoe',
    gender: 'M',
    birthDate: '2008-04-12',
    classLevel: 'Tle D',
    series: 'D',
    profilePhoto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
    points: 340,
    badges: ['first_steps', 'speed_learner'],
    completedLessons: ['res_1']
  },
  {
    id: 'student_2',
    role: 'STUDENT',
    email: 'esther.foli@gmail.com',
    firstName: 'Esther',
    lastName: 'FOLI',
    phone: '+228 96 15 24 33',
    establishment: 'Lycée Hedzranawoe',
    gender: 'F',
    birthDate: '2009-11-23',
    classLevel: '1ère G2',
    series: 'G2',
    profilePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    points: 120,
    badges: ['first_steps'],
    completedLessons: []
  }
];

export const DEFAULT_RESOURCES: PedagogicalResource[] = [
  {
    id: 'res_1',
    title: 'Cours Complet: Limites et Continuité des Fonctions',
    description: 'Ce document contient le chapitrage officiel sur l\'étude des limites, le théorème des valeurs intermédiaires et de nombreux exercices corrigés de préparation au BAC II mathématiques.',
    type: 'PDF',
    classLevel: 'Tle D',
    series: 'D',
    subject: 'Mathématiques',
    teacherId: 'teacher_1',
    teacherName: 'M. Komi AMAYI',
    fileSize: '2.4 MB',
    fileUrl: 'https://images.unsplash.com/photo-1453733190148-c44698c265a8?q=80&w=500', // Simulator URL
    status: 'APPROVED',
    downloadCount: 142,
    viewCount: 310,
    createdAt: '2026-05-15T10:00:00Z'
  },
  {
    id: 'res_2',
    title: 'Système d\'Enregistrement Comptable: Journal et Balance',
    description: 'Modèle pratique pour comprendre l\'enregistrement des écritures d\'achats et de ventes selon le Plan Comptable SYSCOHADA révisé applicable au Togo.',
    type: 'EXCEL',
    classLevel: '1ère G2',
    series: 'G2',
    subject: 'Comptabilité générale',
    teacherId: 'teacher_2',
    teacherName: 'Mme Abla LAWSON',
    fileSize: '450 KB',
    status: 'APPROVED',
    downloadCount: 89,
    viewCount: 180,
    createdAt: '2026-05-18T14:30:00Z'
  },
  {
    id: 'res_3',
    title: 'Vidéos explicatives: Les Équations Différentielles de Premier Ordre',
    description: 'Une explication interactive pas à pas des techniques de résolution des équations différentielles homogènes avec conditions initiales.',
    type: 'VIDEO',
    classLevel: 'Tle C',
    series: 'C',
    subject: 'Mathématiques',
    teacherId: 'teacher_1',
    teacherName: 'M. Komi AMAYI',
    fileSize: '18.2 MB',
    fileUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    status: 'APPROVED',
    downloadCount: 65,
    viewCount: 154,
    createdAt: '2026-05-20T08:15:00Z'
  },
  {
    id: 'res_4',
    title: 'Introduction aux Algorithmes de Tri et structures Python',
    description: 'Document d\'initiation sur les structures de données (listes, dictionnaires) et les algorithmes de tri (tri à bulles, tri fusion) prévus au programme technique.',
    type: 'PDF',
    classLevel: 'Tle TI',
    series: 'TI',
    subject: 'Informatique & Programmation',
    teacherId: 'teacher_unverified',
    teacherName: 'M. Messan KODJO',
    fileSize: '1.8 MB',
    status: 'PENDING', // Awaiting admin approval
    downloadCount: 0,
    viewCount: 0,
    createdAt: '2026-05-27T17:00:00Z'
  },
  {
    id: 'res_5',
    title: 'Fiche Synthèse de Philosophie: L\'État, la Démocratie et la Liberté',
    description: 'Une fiche de synthèse claire confrontant les thèses de Hobbes, Rousseau et Machiavel sur le pouvoir politique et la justice sociale.',
    type: 'FICHE',
    classLevel: 'Tle A4',
    series: 'A4',
    subject: 'Philosophie',
    teacherId: 'teacher_2',
    teacherName: 'Mme Abla LAWSON',
    fileSize: '120 KB',
    status: 'PENDING', // Awaiting admin approval
    downloadCount: 0,
    viewCount: 4,
    createdAt: '2026-05-28T05:30:00Z'
  }
];

export const DEFAULT_ASSESSMENTS: Assessment[] = [
  {
    id: 'exam_1',
    title: 'Évaluation 1: Limites, Continuité & Asymptotes',
    description: 'Ce test valide vos connaissances sur le calcul des limites, la recherche des asymptotes verticales, horizontales et obliques d\'une fonction rationnelle.',
    subject: 'Mathématiques',
    classLevel: 'Tle D',
    series: 'D',
    durationMinutes: 20,
    teacherId: 'teacher_1',
    teacherName: 'M. Komi AMAYI',
    dueDate: '2026-06-12T23:59:59Z',
    isPublished: true,
    createdAt: '2026-05-22T09:00:00Z',
    questions: [
      {
        id: 'q1',
        type: 'QCM',
        prompt: 'Soit la fonction f(x) = (2x - 1) / (x - 3). Quelle est la valeur de la limite de f(x) lorsque x tend vers l\'infini (+∞) ?',
        options: ['0', '1', '2', '3'],
        correctAnswer: '2',
        explanation: 'En divisant le numérateur et le dénominateur par x, on obtient que la limite est le rapport des coefficients des termes de plus haut degré, soit 2/1 = 2.',
        points: 4
      },
      {
        id: 'q2',
        type: 'TRUE_FALSE',
        prompt: 'La fonction f(x) = |x| est-elle dérivable en x = 0 ?',
        options: ['Vrai (la fonction est dérivable en 0)', 'Faux (la fonction n\'est pas dérivable en 0)'],
        correctAnswer: 'Faux (la fonction n\'est pas dérivable en 0)',
        explanation: 'Bien que continue en 0, la fonction valeur absolue présente un "point anguleux" en x=0, les limites à gauche et à droite du taux de variation diffèrent (-1 et +1 respectivement).',
        points: 4
      },
      {
        id: 'q3',
        type: 'SHORT_ANSWER',
        prompt: 'Si x tend vers 3 par valeurs supérieures (x > 3), vers quoi tend le dénominateur de la fonction f(x) = 5 / (x - 3) ? (Écrire "zéro plus" ou "zéro moins")',
        correctAnswer: 'zéro plus',
        explanation: 'Puisque x > 3, x - 3 est strictement supérieur à 0 et se rapproche de 0, donc il tend vers 0 par valeurs positives (noté 0+).',
        points: 4
      },
      {
        id: 'q4',
        type: 'GAP_FILL',
        prompt: 'Une droite d\'équation x = x0 est appelée une asymptote _______ à la courbe représentative de f si la limite de f en x0 est infinie.',
        correctAnswer: 'verticale',
        explanation: 'L\'asymptote x = constante est parallèle à l\'axe des ordonnées, elle est donc verticale.',
        points: 4
      },
      {
        id: 'q5',
        type: 'ESSAY',
        prompt: 'Expliquez brièvement comment le théorème des valeurs intermédiaires permet de prouver qu\'une équation f(x) = 0 admet au moins une solution sur un intervalle donné [a, b].',
        correctAnswer: 'Si f est continue sur [a, b] et si f(a) et f(b) sont de signes contraires, alors f(a) * f(b) < 0. Le nombre 0 est compris entre f(a) et f(b), donc l\'équation f(x)=0 admet au moins une solution.',
        explanation: 'Le TVI garantit le passage de la fonction continue par toutes les valeurs de l\'intervalle image.',
        points: 4
      }
    ]
  },
  {
    id: 'exam_2',
    title: 'Quiz Rapide de Comptabilité: Principes Comptables OHADA',
    description: 'Un quiz portant sur les 9 principes fondamentaux du SYSCOHADA révisé.',
    subject: 'Comptabilité générale',
    classLevel: '1ère G2',
    series: 'G2',
    durationMinutes: 10,
    teacherId: 'teacher_2',
    teacherName: 'Mme Abla LAWSON',
    dueDate: '2026-06-15T18:00:00Z',
    isPublished: true,
    createdAt: '2026-05-24T11:00:00Z',
    questions: [
      {
        id: 'qc1',
        type: 'QCM',
        prompt: 'Quel principe oblige à comptabiliser un bien à sa valeur d\'acquisition historique sans tenir compte de l\'inflation ?',
        options: ['Principe de prudence', 'Principe du coût historique', 'Principe d\'indépendance des exercices', 'Principe de continuité de l\'exploitation'],
        correctAnswer: 'Principe du coût historique',
        explanation: 'Le principe du coût historique postule que les biens sont enregistrés au jour de l\'entrée dans le patrimoine à leur coût d\'achat ou de production.',
        points: 5
      },
      {
        id: 'qc2',
        type: 'TRUE_FALSE',
        prompt: 'Le principe de prudence dit qu\'on doit anticiper les pertes latentes mais ne pas comptabiliser les gains avant leur réalisation effective.',
        options: ['Vrai', 'Faux'],
        correctAnswer: 'Vrai',
        explanation: 'La prudence est l\'appréciation raisonnable des faits afin d\'éviter le risque de transfert sur l\'avenir d\'incertitudes présentes.',
        points: 5
      }
    ]
  }
];

export const DEFAULT_SUBMISSIONS: StudentSubmission[] = [
  {
    id: 'sub_1',
    assessmentId: 'exam_1',
    assessmentTitle: 'Évaluation 1: Limites, Continuité & Asymptotes',
    studentId: 'student_1',
    studentName: 'Yao AWOBI',
    answers: {
      'q1': '2',
      'q2': 'Faux (la fonction n\'est pas dérivable en 0)',
      'q3': 'zéro plus',
      'q4': 'verticale',
      'q5': 'Une fonction continue qui change de signe sur [a,b] traverse nécessairement l\'axe des abscisses, il y a donc une valeur c pour laquelle f(c)=0.'
    },
    score: 18,
    maxScore: 20,
    gradedByTeacher: true,
    teacherFeedback: 'Excellente performance, Yao ! Les explications pour la question de dissertation sont correctes et le calcul des limites est parfaitement acquis.',
    timeSpentSeconds: 610,
    submittedAt: '2026-05-26T16:20:00Z',
    aiDetailedCorrection: 'L\'élève démontre une solide compréhension du TVI et de la notion de continuité. Les QCM ont un taux de réussite de 100%. Recommandation: continuer à s\'entraîner sur la dérivabilité pour maintenir un niveau parfait.'
  }
];

export const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann_1',
    title: 'Lancement Officiel de la Plateforme EduConnect Togo',
    content: 'Le Proviseur a le plaisir de vous annoncer la mise en service de « EduConnect Togo », la plateforme numérique d\'études pour notre lycée Hedzranawoe. Les élèves peuvent dès aujourd\'hui se connecter, télécharger l\'ensemble des cours validés et prendre part aux devoirs d\'entraînement en ligne. Bon travail de fin d\'année à tous !',
    authorName: 'M. Koffi ADJAMAGBO (Proviseur)',
    authorRole: 'ADMIN',
    targetClass: 'ALL',
    createdAt: '2026-05-20T08:00:00Z'
  },
  {
    id: 'ann_2',
    title: 'Devoir d\'Entraînement Obligatoire en Mathématiques - Terminale D',
    content: 'Chers élèves de Terminale D, j\'ai publié une évaluation chronométrée de 20 minutes portant sur l\'étude des limites et la continuité. Vous avez jusqu\'au 12 juin pour le soumettre en ligne. La correction automatique détaillée et une note indicative vous seront partagées instantanément.',
    authorName: 'M. Komi AMAYI',
    authorRole: 'TEACHER',
    targetClass: 'Tle D',
    createdAt: '2026-05-25T11:45:00Z'
  }
];

export const ACADEMIC_EVENTS: CalendarEvent[] = [
  {
    id: 'evt_1',
    title: 'Début des Examens Blancs Régionaux',
    date: '2026-06-08',
    type: 'EXAM',
    description: 'Une semaine d\'examens blancs écrits types BAC II pour toutes les classes de Terminale.'
  },
  {
    id: 'evt_2',
    title: 'Fête nationale de la Pentecôte (Férié officiel au Togo)',
    date: '2026-06-01',
    type: 'HOLIDAY',
    description: 'Aucune classe en présentiel ni devoir en ligne obligatoire prévu ce jour.'
  },
  {
    id: 'evt_3',
    title: 'Conseil de classe du 3ème Trimestre',
    date: '2026-06-18',
    type: 'MEETING',
    description: 'Bilan de fin d\'année et validation des propositions d\'orientation avec l\'équipe administrative.'
  }
];
