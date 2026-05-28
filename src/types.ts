export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface User {
  id: string;
  role: UserRole;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  establishment: string;
  isVerifiedTeacher?: boolean; // Required for teachers to be approved by ADMIN.
  
  // Student specific
  gender?: 'M' | 'F';
  birthDate?: string;
  classLevel?: string; // e.g., '6ème', '3ème', 'Seconde', 'Première', 'Terminale'
  series?: string; // e.g., 'Général', 'A4', 'C', 'D', 'G2', 'TI', 'F'
  profilePhoto?: string;
  points?: number; // Gamification points
  badges?: string[]; // Gamification badges earned
  completedLessons?: string[]; // pedagogical resource IDs completed
  
  // Teacher specific
  subjectTaught?: string;
  diploma?: string;
  certificateFile?: string; // name/base64 of document uploaded
}

export type ResourceStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ARCHIVED';

export type ResourceType = 'PDF' | 'WORD' | 'EXCEL' | 'POWERPOINT' | 'VIDEO' | 'AUDIO' | 'LINK' | 'EXERCICE' | 'FICHE';

export interface PedagogicalResource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  classLevel: string;
  series: string; // Togo academic series
  subject: string;
  teacherId: string;
  teacherName: string;
  fileSize?: string;
  fileUrl?: string; // video, pdf or slide source
  status: ResourceStatus;
  downloadCount: number;
  viewCount: number;
  createdAt: string;
  feedback?: string; // Admin feedback if rejected
}

export type QuestionType = 'QCM' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'GAP_FILL' | 'ESSAY';

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[]; // for QCM
  correctAnswer: string; // For auto-grading (or keywords separated by comma)
  explanation: string;
  points: number;
}

export interface Assessment {
  id: string;
  title: string;
  description: string;
  subject: string;
  classLevel: string;
  series: string;
  durationMinutes: number; // Duration of exam
  questions: Question[];
  teacherId: string;
  teacherName: string;
  dueDate: string;
  isPublished: boolean; // Needs approval too!
  createdAt: string;
}

export interface StudentSubmission {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  studentId: string;
  studentName: string;
  answers: Record<string, string>; // questionId -> response
  score: number; // auto-computed or graded
  maxScore: number;
  gradedByTeacher: boolean;
  teacherFeedback?: string;
  timeSpentSeconds: number;
  submittedAt: string;
  aiDetailedCorrection?: string; // EduConnect AI assisted correction feedback
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorRole: string;
  targetClass: string; // Level or 'ALL'
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string; //Target user or 'ALL'
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'EXAM' | 'HOLIDAY' | 'MEETING' | 'EVENT';
  description: string;
}

export interface TutoringReply {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'TEACHER' | 'STUDENT';
  text: string;
  createdAt: string;
  helpfulVotes: number;
  helpfulUserIds: string[]; // users who voted this answer helpful
}

export interface TutoringQuestion {
  id: string;
  studentId: string;
  studentName: string;
  studentClassLevel?: string;
  title: string;
  text: string;
  subject: string;
  resourceId?: string; // Optional linked class resource
  resourceTitle?: string;
  assessmentId?: string; // Optional linked quiz/assignment
  assessmentTitle?: string;
  createdAt: string;
  isAnswered: boolean;
  replies: TutoringReply[];
  helpfulCount: number;
  helpfulUserIds: string[]; // users who found this question helpful
}
