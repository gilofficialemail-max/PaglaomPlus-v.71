
import { Role, User, Violation, OffenseType, CaseReport, CaseStatus, Notification, StudentProfile, PerformanceRecord, StudentStewardship } from './types';

// Mock data for 'User' spreadsheet
export const MOCK_USERS: User[] = [
  { id: 'u001', username: 'admin', password: 'password', role: Role.ADMINISTRATOR, name: 'Dr. Evelyn Reyes', firstLogin: true },
  { id: 'u002', username: 'guidance', password: 'password', role: Role.GUIDANCE, name: 'Mr. John Dela Cruz', firstLogin: true },
  { id: 'u003', username: 'chair_g10', password: 'password', role: Role.CHAIRPERSON, name: 'Ms. Maria Santos', assignedGradeLevel: 10, firstLogin: true },
  { id: 'u004', username: 'teacher_g10a', password: 'password', role: Role.TEACHER, name: 'Mr. Robert Garcia', assignedSections: ['10- MAKABANSA'], firstLogin: true },
  { id: 'u005', username: '123456789', password: 'password', role: Role.STUDENT, name: 'John Smith', firstLogin: true },
  { id: 'u006', username: 'teacher_g9b', password: 'password', role: Role.TEACHER, name: 'Mrs. Emily Tan', assignedSections: ['9- MAAASAHAN', '9- MAPITAGAN'], firstLogin: true },
];

export const MOCK_PERFORMANCE_RECORDS: PerformanceRecord[] = [
  { userId: 'u003', attendance: 125, streak: 3 }, // Ms. Maria Santos (Chairperson)
  { userId: 'u004', attendance: 210, streak: 5 }, // Mr. Robert Garcia (Teacher)
  { userId: 'u006', attendance: 155, streak: 2 }, // Mrs. Emily Tan (Teacher)
];

export const MOCK_STUDENT_PROFILES: StudentProfile[] = [
    { lrn: '123456789', name: 'John Smith', parentName: 'Michael Smith', parentContact: '0917-123-4567', gradeLevel: 10, section: '10- MAKABANSA', address: '123 Maple Street, Quezon City', sex: 'Male', birthdate: '2009-05-15' },
    { lrn: '987654321', name: 'Alice Johnson', parentName: 'Sarah Johnson', parentContact: '0928-765-4321', gradeLevel: 9, section: '9- MAAASAHAN', address: '456 Oak Avenue, Manila', sex: 'Female', birthdate: '2010-08-20' },
    { lrn: '101010101', name: 'Emily Davis', parentName: 'James Davis', parentContact: '0912-345-6789', gradeLevel: 10, section: '10- MAKABANSA', address: '789 Pine Lane, Makati City', sex: 'Female', birthdate: '2009-11-12' },
    { lrn: '202020202', name: 'Michael Wilson', parentName: 'Mary Wilson', parentContact: '0913-456-7890', gradeLevel: 10, section: '10- MASUNURIN', address: '101 Elm Road, Pasig City', sex: 'Male', birthdate: '2009-03-25' },
    { lrn: '303030303', name: 'Jessica Brown', parentName: 'Robert Brown', parentContact: '0914-567-8901', gradeLevel: 9, section: '9- MAAASAHAN', address: '212 Birch Boulevard, Taguig City', sex: 'Female', birthdate: '2010-01-10' },
    { lrn: '404040404', name: 'Daniel Miller', parentName: 'Patricia Miller', parentContact: '0915-678-9012', gradeLevel: 7, section: '7- MAKA-DIYOS', address: '333 Cedar Drive, Mandaluyong City', sex: 'Male', birthdate: '2012-07-04' },
];

export const MOCK_CASES: CaseReport[] = [
    // Alice Johnson (Female) - Grade 9 Case
    {
        caseCode: 'RN202402005',
        dateReported: new Date('2024-02-10').toISOString(),
        reportedById: 'u006',
        studentName: 'Alice Johnson',
        studentLRN: '987654321',
        studentAge: 15,
        gradeLevel: 9,
        section: '9- MAAASAHAN',
        violationCode: 'M02',
        offenseType: OffenseType.MINOR,
        incidentDate: '2024-02-10',
        incidentDescription: 'Non-wearing of current School ID card during campus entry.',
        intervention: ['Verbal Reprimand'],
        forwardedTo: Role.CHAIRPERSON,
        status: CaseStatus.RESOLVED,
        schoolYear: '2024-2025',
        studentAddress: '456 Oak Avenue, Manila',
        studentSex: 'Female'
    },
    // John Smith (Male) - Cases
    {
        caseCode: 'RN202401001',
        dateReported: new Date('2024-01-15').toISOString(),
        reportedById: 'u004',
        studentName: 'John Smith',
        studentLRN: '123456789',
        studentAge: 16,
        gradeLevel: 10,
        section: '10- MAKABANSA',
        violationCode: 'M01',
        offenseType: OffenseType.MINOR,
        incidentDate: '2024-01-15',
        incidentDescription: 'Repeatedly tardy for flag ceremony without valid excuse.',
        intervention: ['Verbal Reprimand'],
        forwardedTo: Role.CHAIRPERSON,
        status: CaseStatus.RESOLVED,
        schoolYear: '2024-2025',
        studentAddress: '123 Maple Street, Quezon City',
        studentSex: 'Male'
    },
    {
        caseCode: 'RN202508001',
        dateReported: new Date('2025-08-10').toISOString(),
        reportedById: 'u004',
        studentName: 'John Smith',
        studentLRN: '123456789',
        studentAge: 16,
        gradeLevel: 11,
        section: '11- STEM (MAPANURI)',
        violationCode: 'M09',
        offenseType: OffenseType.MINOR,
        incidentDate: '2025-08-10',
        incidentDescription: 'Eating inside the classroom during class hours.',
        intervention: ['Behavior Improvement Task'],
        forwardedTo: Role.CHAIRPERSON,
        status: CaseStatus.RESOLVED,
        schoolYear: '2025-2026',
        studentAddress: '123 Maple Street, Quezon City',
        studentSex: 'Male'
    },
    {
        caseCode: 'RN202609005',
        dateReported: new Date('2026-09-05').toISOString(),
        reportedById: 'u006',
        studentName: 'John Smith',
        studentLRN: '123456789',
        studentAge: 17,
        gradeLevel: 12,
        section: '12- STEM (MALIKHAIN)',
        violationCode: 'LG01',
        offenseType: OffenseType.LESS_GRAVE,
        incidentDate: '2026-09-05',
        incidentDescription: 'Habitual absences observed over two weeks.',
        intervention: ['Parent Call-up'],
        forwardedTo: Role.GUIDANCE,
        status: CaseStatus.OPEN,
        schoolYear: '2026-2027',
        studentAddress: '123 Maple Street, Quezon City',
        studentSex: 'Male'
    }
];

export const MOCK_INTERVENTIONS_LIST: { name: string; description: string; roles?: Role[] }[] = [
    { name: 'Written Agreement', description: 'Student signs a commitment to change behavior.' },
    { name: 'Reflection Activity', description: 'Student answers guide questions about the incident.' },
    { name: 'Behavior Improvement Task', description: 'Student completes a written or documented improvement task.' },
    { name: 'Apology Letter', description: 'Student writes an apology to the affected party.' },
    { name: 'Reflection Writing', description: 'Student writes insights about what happened and how to improve.' },
    { name: 'Conduct Improvement Plan', description: 'Student drafts steps or goals to improve behavior.' },
    { name: 'Verbal Reprimand', description: 'Student is corrected or reminded verbally by a teacher or administrator.' },
    { name: 'Reminder of School Rules', description: 'Student listens to a review or explanation of rules.' },
    { name: 'Guidance Reminder Session', description: 'Student attends a brief talk emphasizing expected conduct.' },
    { name: 'Conduct Review', description: 'Student listens to a discussion or evaluation of their behavior.' },
    { name: 'Parent Call-up', description: 'Student listens during a meeting with parents and teachers.' },
    { name: 'Restorative Talk', description: 'Student participates in a conversation to restore relationships.' },
    { 
        name: 'Guidance Conference', 
        description: 'Student with his/her parent or guardian attends a formal meeting with the guidance office.', 
        roles: [Role.GUIDANCE, Role.CHAIRPERSON, Role.ADMINISTRATOR] 
    },
];

export const MOCK_STUDENT_STEWARDSHIP: StudentStewardship[] = [
  { lrn: '123456789', attendance: 160, tier: 'Gold', safeDays: 165 },
];


export const SCHOOL_SECTIONS: { [grade: number]: string[] } = {
  7: ['7- MAKA-DIYOS', '7- MAHABAGIN', '7- MAPAGLINGKOD', '7- MALUWALHATI', '7- MAPAGPURI', '7- MAPANALIG'],
  8: ['8- MAKATAO', '8- MAKATWIRAN', '8- MAPAGPALAYA', '8- MAKATARUNGAN', '8- MAKATOTOHANAN'],
  9: ['9- MAKAKALIKasan', '9- MAAASAHAN', '9- MAPITAGAN', '9- MAINGAT', '9- MAPAGMATYAG'],
  10: ['10- MAKABANSA', '10- MASUNURIN', '10- MATATAG', '10- MASIGASIG', '10- MATAPAT'],
  11: ['11- STEM (MAPANURI)', '11- GAS (MAPAGMALASAKIT)', '11- HUMSS (MAPAGKALINGA)', '11- TVL (MAABILIDAD)'],
  12: ['12- STEM (MALIKHAIN)', '12- GAS (MATULUNGIN)', '12- HUMSS (MAUNAWAIN)', '12- TVL (MAPAGBIGAY)'],
};

// Mock data for 'Violation_List' spreadsheet
export const MOCK_VIOLATIONS: Violation[] = [
  // Minor Offenses
  { code: 'M01', name: 'Non-submission of Letter of Excuse for absence/s or for tardiness', category: OffenseType.MINOR },
  { code: 'M02', name: 'Non-wearing of current School ID card with authorized ID lace and picture', category: OffenseType.MINOR },
  { code: 'M03', name: 'Lending and tampering of School ID', category: OffenseType.MINOR },
  { code: 'M04', name: 'Littering bottles, cans, pieces of paper and other disposable materials; eating or spitting in classrooms, lobbies, corridors, and other places in the school campus', category: OffenseType.MINOR },
  { code: 'M05', name: 'Chewing Gum within the campus or in the immediate vicinity of the school', category: OffenseType.MINOR },
  { code: 'M06', name: 'Loitering in corridors', category: OffenseType.MINOR },
  { code: 'M07', name: 'Not giving letter to parents', category: OffenseType.MINOR },
  { code: 'M08', name: 'Name-calling resulting to irritation/embarrassment and excessive teasing', category: OffenseType.MINOR },
  { code: 'M09', name: 'Eating inside the classroom during class hours', category: OffenseType.MINOR },
  { code: 'M10', name: 'Going out of the school campus without permit or out-slip signed by the class adviser', category: OffenseType.MINOR },
  { code: 'M11', name: 'Unauthorized posting, distributing, or disseminating of announcements, posters, leaflets, questionnaires, surveys, streamers or similar materials in the school premises', category: OffenseType.MINOR },
  { code: 'M12', name: 'Disturbances like running, shouting, loud talking and laughing excessively along the corridors; obstruction or interference with the normal functioning of classes, school offices, and recognized school activities', category: OffenseType.MINOR },
  { code: 'M13', name: 'Bringing pets or endangered species except when authorized', category: OffenseType.MINOR },
  { code: 'M14', name: 'Use of make-up and loud colored accessories; using hair dye and sporting off-heat styles such as “devil’s cut”, under cut, skin cut, etc.', category: OffenseType.MINOR },
  { code: 'M15', name: 'Failure to return report cards/confirmation/return slips and other correspondence', category: OffenseType.MINOR },
  { code: 'M16', name: 'Wearing of Earrings: For female who wears more than 1 pair of earrings; for male who wears earrings', category: OffenseType.MINOR },
  { code: 'M17', name: 'Use and charging of cellphones and other electronic gadgets inside the school premises', category: OffenseType.MINOR },
  { code: 'M18', name: 'Any other cause analogous to the foregoing as may be appropriated by the school', category: OffenseType.MINOR },

  // Less Grave Offenses
  { code: 'LG01', name: 'Habitual tardiness and absences', category: OffenseType.LESS_GRAVE },
  { code: 'LG02', name: 'Cutting classes (missing 1 or more classes without permission though the student is in the school premises)', category: OffenseType.LESS_GRAVE },
  { code: 'LG03', name: 'Involvement in trouble or fight not causing any injury to other person', category: OffenseType.LESS_GRAVE },
  { code: 'LG04', name: 'Trespassing or passing through fences or unauthorized places', category: OffenseType.LESS_GRAVE },
  { code: 'LG05', name: 'Long or improper haircut for boys', category: OffenseType.LESS_GRAVE },
  { code: 'LG06', name: 'Vandalism which is willful destruction of school property; tearing off or defacing any library book or magazine, writing, drawing, sticking or posting any materials on walls, tables, chairs, or other furniture; breaking glass windows, showcases, doors, laboratory equipment, or any electrical, mechanical, or electronic gadgets; removing or tampering with official notices, announcements, and posters', category: OffenseType.LESS_GRAVE },
  { code: 'LG07', name: 'Bringing, possessing, exhibiting, and/or displaying obscene or pornographic magazines, pictures, videos, DVDs, or similar materials within the school premises', category: OffenseType.LESS_GRAVE },
  { code: 'LG08', name: 'Abusive use of school facilities, space, building, apparatus, equipment, books, tools, materials, etc.', category: OffenseType.LESS_GRAVE },
  { code: 'LG09', name: 'Public display of affection (PDA) inside and outside the school premises', category: OffenseType.LESS_GRAVE },
  { code: 'LG10', name: 'Any other cause analogous to the foregoing as may be appropriated by the school', category: OffenseType.LESS_GRAVE },
  
  // Grave Offenses
  { code: 'G01', name: 'Stealing', category: OffenseType.GRAVE },
  { code: 'G02', name: 'Cheating in any examination, test, quiz, project, report, or assignment', category: OffenseType.GRAVE },
  { code: 'G03', name: 'Assaulting a teacher, school authority, or other learners', category: OffenseType.GRAVE },
  { code: 'G04', name: 'Smoking inside the school premises; bringing tobacco products, vapes, etc.', category: OffenseType.GRAVE },
  { code: 'G05', name: 'Vandalism – writing on or destroying school property like chairs, tables, windows, books, laboratory equipment, and others', category: OffenseType.GRAVE },
  { code: 'G06', name: 'Gambling of any sort', category: OffenseType.GRAVE },
  { code: 'G07', name: 'Drinking intoxicants and liquor, entering school under influence, or bringing alcoholic beverages', category: OffenseType.GRAVE },
  { code: 'G08', name: 'Carrying and concealing deadly weapons or instruments', category: OffenseType.GRAVE },
  { code: 'G09', name: 'Extortion or asking money or in kind from others', category: OffenseType.GRAVE },
  { code: 'G10', name: 'Fighting causing injury to others', category: OffenseType.GRAVE },
  { code: 'G11', name: 'Hazing in any form or manner inside or outside the school premises', category: OffenseType.GRAVE },
  { code: 'G12', name: 'Sexual abuse, immorality, illicit relationships', category: OffenseType.GRAVE },
  { code: 'G13', name: 'Instigating, leading, or participating in activities leading to stoppage of classes', category: OffenseType.GRAVE },
  { code: 'G14', name: 'Preventing or threatening learners, faculty, or school authorities from performing duties or entering premises', category: OffenseType.GRAVE },
  { code: 'G15', name: 'Forging or tampering with school records or transfer forms', category: OffenseType.GRAVE },
  { code: 'G16', name: 'Patronizing suspected prostitution dens, gambling, or pornographic places', category: OffenseType.GRAVE },
  { code: 'G17', name: 'Bringing, using, and selling pornographic materials', category: OffenseType.GRAVE },
  { code: 'G18', name: 'Selling stolen goods in school', category: OffenseType.GRAVE },
  { code: 'G19', name: 'Uttering plastic cups, bottles, candy wrappers, or waste inside classroom or corridors', category: OffenseType.GRAVE },
  { code: 'G20', name: 'Loitering and staying inside or outside the campus during class hours', category: OffenseType.GRAVE },
  { code: 'G21', name: 'Bringing and using gadgets like cellphones, iPads, PSP, etc., inside school (R.M. No. 207 s. 2018)', category: OffenseType.GRAVE },
  { code: 'G22', name: 'Unruly behavior in classroom, assemblies, or school activities', category: OffenseType.GRAVE },
  { code: 'G23', name: 'Uttering profanities/swearwords inside the school campus', category: OffenseType.GRAVE },
  { code: 'G24', name: 'Going to restricted places', category: OffenseType.GRAVE },
  { code: 'G25', name: 'Drug dependency, use, possession, and sale of prohibited drugs (marijuana, ecstasy, shabu, etc.; per DO 40 s.2012, RA 9165 and IRR)', category: OffenseType.GRAVE },
  { code: 'G26', name: 'Joining fraternities, sororities, or gangs', category: OffenseType.GRAVE },
  { code: 'G27', name: 'Bullying acts – physical, emotional, mental, and cyber-bullying (per RA 10627 and DepEd Order No. 55 s. 2013)', category: OffenseType.GRAVE },
  { code: 'G28', name: 'Other analogous acts that may endanger or threaten learners, school personnel, or the school', category: OffenseType.GRAVE },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
    { id: 'n1', userId: 'u002', message: 'New case reported: RN202402005 (Cutting Classes)', timestamp: new Date().toISOString(), read: false, caseCode: 'RN202402005' },
    { id: 'n2', userId: 'u003', message: 'Case RN202401001 has been resolved.', timestamp: new Date(Date.now() - 86400000).toISOString(), read: true, caseCode: 'RN202401001' },
];
