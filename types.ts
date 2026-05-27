
export enum Role {
  ADMINISTRATOR = 'Administrator',
  GUIDANCE = 'Guidance Office',
  CHAIRPERSON = 'Curriculum Chairperson',
  TEACHER = 'Teacher',
  STUDENT = 'Learner',
  MONITOR = 'Monitor',
}

export interface User {
  id: string;
  username: string;
  lrn?: string;
  password?: string;
  role: Role;
  name: string;
  assignedGradeLevel?: number;
  assignedSections?: string[];
  firstLogin: boolean;
  firstLoginIdx?: number;
  sourceSheet?: string;
  sheetRowIndex?: number;
  totalAttendance?: number;
}

export enum AttendanceStatus {
  PRESENT = 'Present',
  ABSENT = 'Absent',
  LATE = 'Late',
  CUTTING = 'Cutting',
}

export enum UniformStatus {
  COMPLETE = 'Complete',
  INCOMPLETE = 'Incomplete',
}

export interface AttendanceRecord {
  id?: string;
  lrn: string;
  studentName: string;
  gradeLevel: number;
  section: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  uniformStatus?: UniformStatus;
  remarks?: string;
  reason?: string;
  loggedBy: string;
  timestamp: string;
}

export interface StudentProfile {
  lrn: string;
  name: string;
  parentName: string;
  parentContact: string;
  gradeLevel: number;
  section: string;
  address: string;
  sex?: string;
  birthdate?: string;
  schoolYear?: string;
  incidentDescription?: string;
}

export enum OffenseType {
  MINOR = 'Minor',
  LESS_GRAVE = 'Less Grave',
  GRAVE = 'Grave',
}

export interface Violation {
  code: string;
  name: string;
  category: OffenseType;
}

export enum CaseStatus {
  OPEN = 'Open',
  REVIEWED = 'Reviewed',
  RESOLVED = 'Resolved',
  ESCALATED = 'Escalated',
}

export interface CaseReport {
  caseCode: string;
  dateReported: string;
  reportedById: string;
  studentName: string;
  studentLRN: string;
  parentName?: string;
  parentContact?: string;
  studentAge?: number;
  studentSex?: string;
  studentBirthdate?: string;
  gradeLevel: number;
  section: string;
  violationCode: string;
  incidentDescription: string;
  evidenceNotes?: string;
  forwardedTo: Role.CHAIRPERSON | Role.GUIDANCE;
  status: CaseStatus;
  penalty?: string;
  studentResponse?: string;
  offenseType: OffenseType;
  schoolYear: string;
  intervention?: string[];
  suspensionStartDate?: string;
  suspensionEndDate?: string;
  incidentDate: string;
  studentAddress: string;
  interventionDocumentSubmitted?: boolean;
  fileUrl?: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  timestamp: string;
  read: boolean;
  caseCode?: string;
}

export interface CaseHistory {
  studentLRN: string;
  cases: CaseReport[];
  offenseCounts: {
    [OffenseType.MINOR]: number;
    [OffenseType.LESS_GRAVE]: number;
    [OffenseType.GRAVE]: number;
  }
}

export interface PerformanceRecord {
  userId: string;
  attendance: number;
  streak: number;
}

export interface StudentStewardship {
  lrn: string;
  attendance: number;
  tier: 'Gold' | 'Silver' | 'Bronze' | 'Novice' | 'Locked';
  safeDays: number;
}


