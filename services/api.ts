import { User, Role, CaseReport, CaseStatus, Notification, StudentProfile, CaseHistory, OffenseType, PerformanceRecord, Violation, StudentStewardship, AttendanceRecord, AttendanceStatus, UniformStatus } from '../types';
import { MOCK_USERS, MOCK_VIOLATIONS, MOCK_NOTIFICATIONS, MOCK_STUDENT_PROFILES, MOCK_PERFORMANCE_RECORDS, SCHOOL_SECTIONS, MOCK_STUDENT_STEWARDSHIP, MOCK_CASES } from '../constants';

// --- CONFIGURATION ---
const SHEET_ID = '1lm45qNEYgy2a9Q_0f62FR1nCgAh9ud97fmZ_5lG-Qjo';
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzK7zmx4xSaGWeacnbmCOQS6RVx2tpZE7ZxtcsxuX-89buV8vJ_PI4EMs6BvvCrCQPr/exec"; 

/** 
 * PNHS School Year Logic
 * Transitions to new year in June (Month 5)
 */
const getCurrentSY = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); 
    if (month >= 5) return `${year}-${year + 1}`;
    return `${year - 1}-${year}`;
};

const cleanCell = (cell: string) => {
    if (!cell) return '';
    return cell.replace(/^\ufeff/, '').replace(/^["']|["']$/g, '').trim();
};

const normalizeGradeLevel = (val: any): number => {
    if (typeof val === 'number') return val;
    const s = String(val || '').replace(/[^0-9]/g, '');
    return parseInt(s, 10) || 0;
};

const fetchCSVData = async (sheetName: string, retries = 1, useGid0 = false): Promise<string | null> => {
    const timestamp = Date.now();
    const urls = useGid0 
        ? [`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0&t=${timestamp}`]
        : [
            `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}&t=${timestamp}`,
            `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&sheet=${encodeURIComponent(sheetName)}&t=${timestamp}`
        ];

    for (const url of urls) {
        try {
            const response = await fetch(url, { redirect: 'follow', cache: 'no-store' });
            if (response.ok) {
                const text = await response.text();
                // Check if it's valid CSV and not HTML (which usually means login/access error)
                if (text && !text.includes('<!DOCTYPE html>') && (text.includes(',') || text.includes('\n'))) {
                    return text;
                }
            }
        } catch (e) {
            console.warn(`Failed to fetch from ${url}`, e);
        }
    }

    // Fallback to gid=0 if not already using it and it's a critical fetch like Staff or Grade
    if (!useGid0 && (sheetName === 'Staff' || sheetName.startsWith('Grade'))) {
        return fetchCSVData(sheetName, 0, true);
    }

    return null;
};

/**
 * FETCH CURRENT PROMOTIONS
 * Header: A:LRN, B:Name, C:SY, D:Grade, E:Section
 */
const fetchCurrentPromotions = async (): Promise<Record<string, { grade: number; section: string }>> => {
    const csv = await fetchCSVData('Promotions');
    if (!csv) return {};
    const rows = csv.split(/\r?\n/).filter(row => row.trim() !== '').slice(1);
    const currentSY = getCurrentSY();
    const promotions: Record<string, { grade: number; section: string }> = {};

    rows.forEach(row => {
        const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
        if (cols.length >= 5) {
            const lrn = cols[0].replace(/'/g, '');
            const sy = cols[2];
            if (sy === currentSY) {
                promotions[lrn] = {
                    grade: normalizeGradeLevel(cols[3]),
                    section: cols[4]
                };
            }
        }
    });
    return promotions;
};

const mapSheetRoleToEnum = (roleStr: string, defaultRole: Role = Role.STUDENT): Role => {
    if (!roleStr) return defaultRole;
    const normalized = roleStr.trim().toLowerCase();
    if (normalized.includes('admin')) return Role.ADMINISTRATOR;
    if (normalized.includes('guidance')) return Role.GUIDANCE;
    if (normalized.includes('teacher')) return Role.TEACHER;
    if (normalized.includes('monitor')) return Role.MONITOR;
    return Role.STUDENT;
};

const normalizeDateForInput = (dateStr: string): string => {
    if (!dateStr) return '';
    // If already YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
    
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
        return d.toISOString().split('T')[0];
    }
    return dateStr;
};

const fetchStudentsFromStaffSheet = async (targetGradeInput?: number | string, targetSection?: string): Promise<StudentProfile[]> => {
    const targetGrade = targetGradeInput !== undefined ? normalizeGradeLevel(targetGradeInput) : undefined;
    const promotions = await fetchCurrentPromotions();
    
    // 1. Try fetching from Staff sheet first
    const csvText = await fetchCSVData('Staff'); 
    let students: StudentProfile[] = [];

    if (csvText) {
        const rows = csvText.split(/\r?\n/).filter(row => row.trim() !== '');
        if (rows.length < 1) return [];
        const headers = rows[0].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(h => cleanCell(h).toLowerCase());
        
        const findIdx = (keys: string | string[]) => {
            const kArray = Array.isArray(keys) ? keys : [keys];
            const exact = headers.findIndex(h => kArray.some(k => h === k));
            if (exact !== -1) return exact;
            return headers.findIndex(h => kArray.some(k => h.includes(k)));
        };
        
        const lrnIdx = findIdx(['lrn', 'learner reference', 'id']);
        const roleIdx = findIdx(['role', 'position', 'type']);
        const gradeIdx = findIdx(['grade', 'level']);
        const sectionIdx = findIdx(['section', 'class']);
        const firstNameIdx = findIdx(['first name', 'given name']);
        const lastNameIdx = findIdx(['last name', 'surname', 'family name']);
        const middleNameIdx = findIdx(['middle name', 'middle initial', 'middle']);
        const fullNameIdx = headers.findIndex(h => 
            (['full name', 'student name', 'learner name', 'name'].some(k => h === k)) ||
            (['full name', 'student name', 'learner name', 'name'].some(k => h.includes(k)) && !h.includes('first') && !h.includes('last') && !h.includes('middle'))
        );
        const sexIdx = findIdx(['sex', 'gender']);
        const birthdateIdx = headers.findIndex(h => h.includes('birth') || h.includes('birthday'));
        const syIdx = findIdx(['school year', 'sy']);
        const addressIdx = findIdx(['address', 'home']);
        const parentNameIdx = findIdx(['parent name', 'guardian name', 'parent']);
        const parentContactIdx = findIdx(['parent contact', 'guardian contact', 'contact']);

        rows.slice(1).forEach(row => {
            const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
            if (cols.length < 3) return; 
            
            const lrn = lrnIdx !== -1 ? cols[lrnIdx].replace(/'/g, '') : (cols[2] || cols[0]);
            const role = mapSheetRoleToEnum(roleIdx !== -1 ? cols[roleIdx] : cols[6]);
            if (role !== Role.STUDENT) return;

            const promo = promotions[lrn];
            const currentGrade = promo ? promo.grade : normalizeGradeLevel(gradeIdx !== -1 ? cols[gradeIdx] : cols[10]);
            const currentSection = promo ? promo.section : (sectionIdx !== -1 ? cols[sectionIdx] : cols[11]);

            let matches = true;
            if (targetGrade !== undefined && currentGrade !== targetGrade) matches = false;
            if (targetSection && currentSection !== targetSection) matches = false;

            if (matches) {
                const firstName = firstNameIdx !== -1 ? cols[firstNameIdx] : '';
                const lastName = lastNameIdx !== -1 ? cols[lastNameIdx] : '';
                const middleName = middleNameIdx !== -1 ? cols[middleNameIdx] : '';
                const fullName = fullNameIdx !== -1 ? cols[fullNameIdx] : '';

                let finalName = fullName;
                if (!finalName && (firstName || lastName)) {
                    finalName = `${firstName} ${middleName} ${lastName}`.replace(/\s+/g, ' ').trim();
                }
                
                if (!finalName) {
                    // Last resort fallback
                    finalName = cols[1] || cols[0];
                }

                students.push({
                    lrn,
                    name: finalName,
                    gradeLevel: currentGrade,
                    section: currentSection,
                    parentName: parentNameIdx !== -1 ? cols[parentNameIdx] : cols[14] || '',
                    parentContact: parentContactIdx !== -1 ? cols[parentContactIdx] : cols[13] || '',
                    address: addressIdx !== -1 ? cols[addressIdx] : cols[12] || '',
                    sex: sexIdx !== -1 ? cols[sexIdx] : cols[7],
                    birthdate: normalizeDateForInput(birthdateIdx !== -1 ? cols[birthdateIdx] : cols[8]),
                    schoolYear: syIdx !== -1 ? cols[syIdx] : cols[9]
                });
            }
        });
    }

    // 2. If no students found or if specifically requested, check grade-level specific sheets
    if (students.length === 0 && targetGrade !== undefined) {
        const gradeSheetName = `Grade ${targetGrade}`;
        const gradeCsv = await fetchCSVData(gradeSheetName);
        if (gradeCsv) {
            const gradeRows = gradeCsv.split(/\r?\n/).filter(row => row.trim() !== '');
            if (gradeRows.length < 1) return students;
            const gHeaders = gradeRows[0].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(h => cleanCell(h).toLowerCase());
            
            const gFindIdx = (keys: string | string[]) => {
                const kArray = Array.isArray(keys) ? keys : [keys];
                const exact = gHeaders.findIndex(h => kArray.some(k => h === k));
                if (exact !== -1) return exact;
                return gHeaders.findIndex(h => kArray.some(k => h.includes(k)));
            };
            
            const gLrnIdx = gFindIdx(['lrn', 'learner reference', 'id']);
            const gFirstNameIdx = gFindIdx(['first name', 'given name']);
            const gLastNameIdx = gFindIdx(['last name', 'surname', 'family name']);
            const gMiddleNameIdx = gFindIdx(['middle name', 'middle initial', 'middle']);
            const gFullNameIdx = gHeaders.findIndex(h => 
                (['full name', 'student name', 'learner name', 'name'].some(k => h === k)) ||
                (['full name', 'student name', 'learner name', 'name'].some(k => h.includes(k)) && !h.includes('first') && !h.includes('last') && !h.includes('middle'))
            );
            
            const gSexIdx = gFindIdx(['sex', 'gender']);
            const gBirthIdx = gHeaders.findIndex(h => h.includes('birth') || h.includes('birthday'));
            const gSectionIdx = gFindIdx(['section', 'class']);
            const gAddressIdx = gFindIdx(['address', 'home']);
            const gParentIdx = gFindIdx(['parent name', 'guardian name', 'parent']);
            const gContactIdx = gFindIdx(['parent contact', 'guardian contact', 'contact']);

            gradeRows.slice(1).forEach(row => {
                const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
                if (cols.length < 3) return;

                const lrn = gLrnIdx !== -1 ? cols[gLrnIdx].replace(/'/g, '') : cols[0].replace(/'/g, '');
                const section = gSectionIdx !== -1 ? cols[gSectionIdx] : cols[4];

                if (targetSection && section !== targetSection) return;

                const firstName = gFirstNameIdx !== -1 ? cols[gFirstNameIdx] : '';
                const lastName = gLastNameIdx !== -1 ? cols[gLastNameIdx] : '';
                const middleName = gMiddleNameIdx !== -1 ? cols[gMiddleNameIdx] : '';
                const fullNameFromSheet = gFullNameIdx !== -1 ? cols[gFullNameIdx] : '';

                let finalName = fullNameFromSheet;
                if (!finalName && (firstName || lastName)) {
                    finalName = `${firstName} ${middleName} ${lastName}`.replace(/\s+/g, ' ').trim();
                }

                if (!finalName) {
                    finalName = cols[1];
                }

                students.push({
                    lrn,
                    name: finalName,
                    gradeLevel: targetGrade,
                    section: section,
                    sex: gSexIdx !== -1 ? cols[gSexIdx] : cols[2] || '',
                    birthdate: normalizeDateForInput(gBirthIdx !== -1 ? cols[gBirthIdx] : cols[3] || ''),
                    address: gAddressIdx !== -1 ? cols[gAddressIdx] : cols[5] || '',
                    parentName: gParentIdx !== -1 ? cols[gParentIdx] : cols[6] || '',
                    parentContact: gContactIdx !== -1 ? cols[gContactIdx] : cols[7] || '',
                    schoolYear: getCurrentSY()
                });
            });
        }
    }

    return students;
};

export const api = {
  login: async (username: string, password?: string): Promise<User | null> => {
    const safeU = username.toLowerCase().trim();
    const safeP = password?.trim();
    const promotions = await fetchCurrentPromotions();

    // 1. Try Staff sheet
    const staffCsv = await fetchCSVData('Staff');
    if (staffCsv) {
        const rows = staffCsv.split(/\r?\n/).filter(row => row.trim() !== '');
        if (rows.length < 2) return null;

        const headers = rows[0].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(h => cleanCell(h).toLowerCase());
        const findIdx = (keys: string | string[]) => {
            const kArray = Array.isArray(keys) ? keys : [keys];
            const exact = headers.findIndex(h => kArray.some(k => h === k));
            if (exact !== -1) return exact;
            return headers.findIndex(h => kArray.some(k => h.includes(k)));
        };
        
        const usernameColIdx = findIdx(['username', 'user', 'id', 'email']);
        const passwordColIdx = findIdx(['password', 'pass', 'pw']);

        // Use detected columns or fallback to 0 and 1
        const uIdx = usernameColIdx !== -1 ? usernameColIdx : 0;
        const pIdx = passwordColIdx !== -1 ? passwordColIdx : 1;

        // Skip header row (index 0) when searching for user
        const userRowIdx = rows.slice(1).findIndex(r => {
            const c = r.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
            if (c.length <= Math.max(uIdx, pIdx)) return false;
            return c[uIdx].toLowerCase() === safeU && c[pIdx] === safeP;
        });

        if (userRowIdx !== -1) {
            const actualRowIdx = userRowIdx + 1; // Adjust for slice(1)
            const userRow = rows[actualRowIdx];
            const cols = userRow.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
            const firstLoginIdx = findIdx(['first login', 'agreement', 'accepted', 'login status']);
            const attendanceIdx = findIdx(['attendance', 'total attendance']);
            const lrnIdx = findIdx(['lrn', 'learner reference', 'id']);
            const roleIdx = findIdx(['role', 'position', 'user type']);
            const gradeIdx = findIdx(['grade', 'level']);
            const sectionIdx = findIdx(['section', 'class']);
            const firstNameIdx = findIdx(['first name', 'given name']);
            const lastNameIdx = findIdx(['last name', 'surname', 'family name']);
            const middleNameIdx = findIdx(['middle name', 'middle initial', 'middle']);
            const fullNameIdx = headers.findIndex(h => 
                (['full name', 'student name', 'learner name', 'name'].some(k => h === k)) ||
                (['full name', 'student name', 'learner name', 'name'].some(k => h.includes(k)) && !h.includes('first') && !h.includes('last') && !h.includes('middle'))
            );

            const lrn = lrnIdx !== -1 ? cols[lrnIdx] : (cols[2] || cols[0]);
            const promo = promotions[lrn];
            
            let rawFirstLogin = '';
            if (firstLoginIdx !== -1 && firstLoginIdx < cols.length) {
                rawFirstLogin = cols[firstLoginIdx];
            } else if (cols.length > 15) {
                rawFirstLogin = cols[15];
            }
            
            const firstLoginVal = String(rawFirstLogin || '').trim().toUpperCase();
            
            const firstName = firstNameIdx !== -1 ? cols[firstNameIdx] : '';
            const lastName = lastNameIdx !== -1 ? cols[lastNameIdx] : '';
            const middleName = middleNameIdx !== -1 ? cols[middleNameIdx] : '';
            const fullNameFromSheet = fullNameIdx !== -1 ? cols[fullNameIdx] : '';
            
            let fullName = fullNameFromSheet;
            if (!fullName && (firstName || lastName)) {
                fullName = `${firstName} ${middleName} ${lastName}`.replace(/\s+/g, ' ').trim();
            }
            
            if (!fullName) {
                fullName = cols[0];
            }

            return {
                id: `s_${cols[uIdx]}`,
                username: cols[uIdx],
                lrn: lrn,
                name: fullName,
                role: mapSheetRoleToEnum(roleIdx !== -1 ? cols[roleIdx] : cols[6], Role.TEACHER),
                assignedGradeLevel: promo ? promo.grade : normalizeGradeLevel(gradeIdx !== -1 ? cols[gradeIdx] : cols[10]),
                assignedSections: [promo ? promo.section : (sectionIdx !== -1 ? cols[sectionIdx] : cols[11])],
                firstLogin: firstLoginVal !== 'TRUE' && firstLoginVal !== 'YES' && firstLoginVal !== '1' && firstLoginVal !== 'X',
                firstLoginIdx: firstLoginIdx !== -1 ? firstLoginIdx : 15,
                sourceSheet: 'Staff',
                sheetRowIndex: actualRowIdx + 1, // 1-based index for Google Sheets
                totalAttendance: attendanceIdx !== -1 ? parseInt(cols[attendanceIdx]) || 0 : 0
            };
        }
    }

    // 2. Try Grade-level sheets for Students if not found in Staff
    const grades = [7, 8, 9, 10, 11, 12];
    for (const g of grades) {
        const gradeCsv = await fetchCSVData(`Grade ${g}`);
        if (gradeCsv) {
            const rows = gradeCsv.split(/\r?\n/).filter(row => row.trim() !== '');
            if (rows.length < 2) continue;

            const headers = rows[0].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(h => cleanCell(h).toLowerCase());
            const findIdx = (keys: string | string[]) => {
                const kArray = Array.isArray(keys) ? keys : [keys];
                const exact = headers.findIndex(h => kArray.some(k => h === k));
                if (exact !== -1) return exact;
                return headers.findIndex(h => kArray.some(k => h.includes(k)));
            };
            
            const lrnIdx = findIdx(['lrn', 'learner reference', 'id', 'username']);
            const passwordIdx = findIdx(['password', 'pass', 'pw']); 
            
            const uIdx = lrnIdx !== -1 ? lrnIdx : 0;
            const pIdx = passwordIdx !== -1 ? passwordIdx : 1;

            const userRowIdx = rows.slice(1).findIndex(r => {
                const c = r.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
                if (c.length <= Math.max(uIdx, pIdx)) return false;
                
                const rowLrn = c[uIdx];
                const rowPass = passwordIdx !== -1 ? c[pIdx] : 'password'; 
                return rowLrn.toLowerCase() === safeU && rowPass === safeP;
            });

            if (userRowIdx !== -1) {
                const actualRowIdx = userRowIdx + 1; // Adjust for slice(1)
                const userRow = rows[actualRowIdx];
                const cols = userRow.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
                const firstLoginIdx = findIdx(['first login', 'agreement', 'accepted', 'login status']);
                const firstNameIdx = findIdx(['first name', 'given name']);
                const lastNameIdx = findIdx(['last name', 'surname']);
                const middleNameIdx = findIdx(['middle name', 'middle']);
                const fullNameIdx = findIdx(['full name', 'name']);
                const sectionIdx = findIdx(['section', 'class']);
                
                const lrn = cols[uIdx];
                const promo = promotions[lrn];

                let rawFirstLogin = '';
                if (firstLoginIdx !== -1 && firstLoginIdx < cols.length) {
                    rawFirstLogin = cols[firstLoginIdx];
                }

                const firstLoginVal = String(rawFirstLogin || '').trim().toUpperCase();
                
                const firstName = firstNameIdx !== -1 ? cols[firstNameIdx] : '';
                const lastName = lastNameIdx !== -1 ? cols[lastNameIdx] : '';
                const middleName = middleNameIdx !== -1 ? cols[middleNameIdx] : '';
                const fullNameFromSheet = fullNameIdx !== -1 ? cols[fullNameIdx] : '';
                
                let fullName = fullNameFromSheet;
                if (!fullName && (firstName || lastName)) {
                    fullName = `${firstName} ${middleName} ${lastName}`.replace(/\s+/g, ' ').trim();
                }
                
                if (!fullName) {
                    fullName = cols[1] || lrn;
                }

                return {
                    id: `st_${lrn}`,
                    username: lrn,
                    lrn: lrn,
                    name: fullName,
                    role: Role.STUDENT,
                    assignedGradeLevel: g,
                    assignedSections: [promo ? promo.section : (sectionIdx !== -1 ? cols[sectionIdx] : cols[11])],
                    firstLogin: firstLoginVal !== 'TRUE' && firstLoginVal !== 'YES' && firstLoginVal !== '1' && firstLoginVal !== 'X',
                    firstLoginIdx: firstLoginIdx !== -1 ? firstLoginIdx : -1,
                    sourceSheet: `Grade ${g}`,
                    sheetRowIndex: actualRowIdx + 1,
                    totalAttendance: 0
                };
            }
        }
    }

    // 3. Final fallback: Try the first sheet (gid=0) as it might be a combined sheet
    const fallbackCsv = await fetchCSVData('Staff', 1, true);
    if (fallbackCsv) {
        const rows = fallbackCsv.split(/\r?\n/).filter(row => row.trim() !== '');
        if (rows.length >= 2) {
            const headers = rows[0].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(h => cleanCell(h).toLowerCase());
            const findIdx = (keys: string | string[]) => {
                const kArray = Array.isArray(keys) ? keys : [keys];
                const exact = headers.findIndex(h => kArray.some(k => h === k));
                if (exact !== -1) return exact;
                return headers.findIndex(h => kArray.some(k => h.includes(k)));
            };
            
            const uIdx = findIdx(['username', 'lrn', 'id', 'user', 'email']);
            const pIdx = findIdx(['password', 'pass', 'pw']);
            
            const finalUIdx = uIdx !== -1 ? uIdx : 0;
            const finalPIdx = pIdx !== -1 ? pIdx : 1;

            const userRowIdx = rows.slice(1).findIndex(r => {
                const c = r.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
                if (c.length <= Math.max(finalUIdx, finalPIdx)) return false;
                return c[finalUIdx].toLowerCase() === safeU && c[finalPIdx] === safeP;
            });

            if (userRowIdx !== -1) {
                const actualRowIdx = userRowIdx + 1;
                const cols = rows[actualRowIdx].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
                const roleIdx = findIdx(['role', 'position', 'user type']);
                const firstNameIdx = findIdx(['first name', 'given name']);
                const lastNameIdx = findIdx(['last name', 'surname']);
                const middleNameIdx = findIdx(['middle name', 'middle']);
                const fullNameIdx = findIdx(['full name', 'name']);
                const lrnIdx = findIdx(['lrn', 'learner reference']);

                const role = mapSheetRoleToEnum(roleIdx !== -1 ? cols[roleIdx] : '', Role.TEACHER);
                const lrn = lrnIdx !== -1 ? cols[lrnIdx] : cols[finalUIdx];

                const firstName = firstNameIdx !== -1 ? cols[firstNameIdx] : '';
                const lastName = lastNameIdx !== -1 ? cols[lastNameIdx] : '';
                const middleName = middleNameIdx !== -1 ? cols[middleNameIdx] : '';
                const fullNameFromSheet = fullNameIdx !== -1 ? cols[fullNameIdx] : '';

                let fullName = fullNameFromSheet;
                if (!fullName && (firstName || lastName)) {
                    fullName = `${firstName} ${middleName} ${lastName}`.replace(/\s+/g, ' ').trim();
                }

                if (!fullName) {
                    fullName = cols[1] || cols[0];
                }

                return {
                    id: `f_${cols[finalUIdx]}`,
                    username: cols[finalUIdx],
                    lrn: lrn,
                    name: fullName,
                    role: role,
                    assignedGradeLevel: 0,
                    assignedSections: [],
                    firstLogin: false,
                    sourceSheet: 'First Sheet',
                    sheetRowIndex: actualRowIdx + 1,
                    totalAttendance: 0
                };
            }
        }
    }

    return null;
  },

  getStudentsBySection: async (grade: number | string, section: string) => fetchStudentsFromStaffSheet(grade, section),
  getAllStudents: async () => fetchStudentsFromStaffSheet(),
  
  getCases: async (): Promise<CaseReport[]> => {
    const csv = await fetchCSVData('Cases');
    if (!csv) return [...MOCK_CASES];
    const rows = csv.split(/\r?\n/).filter(row => row.trim() !== '').slice(1);
    return rows.map(r => {
        const c = r.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
        return {
            caseCode: c[0],
            dateReported: c[1],
            studentLRN: c[2] || '',
            studentName: c[3],
            studentAge: parseInt(c[4]) || 0,
            gradeLevel: normalizeGradeLevel(c[5]),
            section: c[6],
            violationCode: c[7],
            offenseType: c[8] as any,
            incidentDate: c[9],
            incidentDescription: c[10],
            intervention: c[11] ? c[11].split(',').map(i => i.trim()) : [],
            penalty: c[12],
            status: c[13] as any,
            reportedById: c[14],
            studentSex: c[15],
            studentBirthdate: c[16],
            studentAddress: c[17],
            parentName: c[18],
            parentContact: c[19],
            forwardedTo: c[20] as any,
            schoolYear: c[21]
        } as CaseReport;
    }).filter(c => c.caseCode);
  },

  getAttendance: async (grade?: number, section?: string, date?: string) => {
    const csv = await fetchCSVData('Attendance');
    if (!csv) return [];
    const rows = csv.split(/\r?\n/).filter(row => row.trim() !== '').slice(1);
    return rows.map(r => {
        const c = r.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(cleanCell);
        return {
            lrn: c[0],
            studentName: c[1],
            gradeLevel: normalizeGradeLevel(c[2]),
            section: c[3],
            date: c[4],
            status: c[5] as any,
            remarks: c[10]
        } as AttendanceRecord;
    }).filter(r => (!grade || r.gradeLevel === grade) && (!section || r.section === section) && (!date || r.date === date));
  },

  submitAttendanceBatch: async (records: AttendanceRecord[]) => {
    if (APPS_SCRIPT_URL) {
        try {
            const payload = { action: 'submitAttendanceBatch', records };
            console.log("Submitting attendance batch:", payload);
            
            await fetch(APPS_SCRIPT_URL, { 
                method: 'POST', 
                mode: 'no-cors', 
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload) 
            });
        } catch (e) {
            console.error("Failed to send attendance to Apps Script", e);
        }
    }
  },

  createCase: async (caseData: any, creator: User) => {
    // Ensure age is calculated if not present
    let age = caseData.studentAge;
    if (!age && caseData.studentBirthdate) {
        const today = new Date();
        const birthDate = new Date(caseData.studentBirthdate);
        age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    }

    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const prefix = `RN${year}${month}`;
    
    // Fetch existing cases to determine next sequence number
    const existingCases = await api.getCases();
    const monthCases = existingCases.filter(c => c.caseCode.startsWith(prefix));
    
    // Find the max sequence number for the current month
    let maxSeq = 0;
    monthCases.forEach(c => {
        const seqStr = c.caseCode.substring(prefix.length);
        const seq = parseInt(seqStr);
        if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
    });
    
    const nextSeq = maxSeq + 1;
    const caseCode = `${prefix}${nextSeq.toString().padStart(3, '0')}`;

    const newCase = { 
        caseCode: caseCode, 
        dateReported: new Date().toISOString(),
        studentLRN: caseData.studentLRN || '',
        studentName: caseData.studentName || '',
        studentAge: age || 0,
        gradeLevel: normalizeGradeLevel(caseData.gradeLevel),
        section: caseData.section || '',
        violationCode: caseData.violationCode || '',
        offenseType: caseData.offenseType || OffenseType.MINOR,
        incidentDate: caseData.incidentDate || new Date().toISOString().split('T')[0],
        incidentDescription: caseData.incidentDescription || '',
        intervention: caseData.intervention || [],
        penalty: caseData.penalty || '',
        status: CaseStatus.OPEN,
        reportedById: creator.name,
        studentSex: caseData.studentSex || '',
        studentBirthdate: caseData.studentBirthdate || '',
        studentAddress: caseData.studentAddress || '',
        parentName: caseData.parentName || '',
        parentContact: caseData.parentContact || '',
        forwardedTo: caseData.forwardedTo || Role.CHAIRPERSON,
        schoolYear: caseData.schoolYear || getCurrentSY(),
        interventionDocumentSubmitted: !!caseData.agreementFile
    };

    if (APPS_SCRIPT_URL) {
        try {
            const payload = { action: 'createCase', ...newCase };
            console.log("Creating case with payload:", payload);
            
            await fetch(APPS_SCRIPT_URL, { 
                method: 'POST', 
                mode: 'no-cors', 
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload) 
            });
        } catch (e) {
            console.error("Failed to send case to Apps Script", e);
        }
    }
    return newCase;
  },

  getViolations: async () => MOCK_VIOLATIONS,
  getPerformanceRecord: async (user: User) => MOCK_PERFORMANCE_RECORDS[0],
  getStudentHistory: async (lrn: string, name?: string) => {
    const cases = (await api.getCases()).filter(c => c.studentLRN === lrn || c.studentName === name);
    return { 
        studentLRN: lrn, 
        cases, 
        offenseCounts: { [OffenseType.MINOR]: 0, [OffenseType.LESS_GRAVE]: 0, [OffenseType.GRAVE]: 0 } 
    };
  },
  getNotifications: async () => [],
  markNotificationsAsRead: async () => {},
  confirmFirstLogin: async (username: string, lrn?: string, name?: string, role?: Role, explicitIdx?: number, sourceSheet?: string, sheetRowIndex?: number) => {
    if (APPS_SCRIPT_URL) {
        try {
            const isStudent = role === Role.STUDENT;
            const sheetName = sourceSheet || (isStudent ? 'Learners' : 'Staff');
            const action = isStudent ? 'updateLearner' : 'updateStaff';

            // Universal payload to cover various Apps Script implementations
            const payload = { 
                action: action,
                method: action,
                sheet: sheetName,
                sheetName: sheetName,
                spreadsheetId: SHEET_ID,
                sheetId: sheetName,
                // Identification keys
                username: username.trim(), 
                lrn: (lrn || '').trim(),
                id: (lrn || username).trim(),
                name: (name || '').trim(),
                row: sheetRowIndex,
                rowNumber: sheetRowIndex,
                rowIndex: sheetRowIndex !== undefined ? sheetRowIndex - 1 : undefined,
                // Update data
                firstLogin: 'TRUE',
                'First Login': 'TRUE',
                'first login': 'TRUE',
                column: 'First Login',
                columnName: 'First Login',
                columnHeader: 'First Login',
                columnLetter: String.fromCharCode(65 + (explicitIdx !== undefined && explicitIdx !== -1 ? explicitIdx : 15)),
                columnIndex: explicitIdx !== undefined && explicitIdx !== -1 ? explicitIdx : 15,
                columnNumber: (explicitIdx !== undefined && explicitIdx !== -1 ? explicitIdx : 15) + 1,
                value: 'TRUE',
                data: 'TRUE',
                // Extra fields for generic scripts
                key: username.trim(),
                field: 'First Login',
                newValue: 'TRUE',
                timestamp: new Date().toISOString(),
                t: Date.now().toString()
            };
            
            console.log(`[PaglaomPlus] Sending First Login Update for ${username}...`, {
                sheet: sheetName,
                row: sheetRowIndex,
                column: 'First Login',
                idx: explicitIdx
            });
            
            // Strategy 1: POST request with JSON body
            const postPromise = fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload),
                keepalive: true
            }).then(() => console.log(`[PaglaomPlus] POST update sent`))
              .catch(err => console.error(`[PaglaomPlus] POST update failed`, err));
            
            // Strategy 2: GET request with query parameters
            const queryParams = new URLSearchParams();
            Object.entries(payload).forEach(([key, val]) => {
                if (val !== undefined) queryParams.append(key, String(val));
            });
            
            const getUrl = `${APPS_SCRIPT_URL}${APPS_SCRIPT_URL.includes('?') ? '&' : '?'}${queryParams.toString()}`;
            const getPromise = fetch(getUrl, {
                method: 'GET',
                mode: 'no-cors',
                keepalive: true
            }).then(() => console.log(`[PaglaomPlus] GET update sent`))
              .catch(err => console.error(`[PaglaomPlus] GET update failed`, err));

            // Strategy 3: POST with form-urlencoded
            const formPromise = fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: queryParams.toString(),
                keepalive: true
            }).then(() => console.log(`[PaglaomPlus] Form-urlencoded update sent`))
              .catch(err => console.error(`[PaglaomPlus] Form-urlencoded update failed`, err));

            // Strategy 4: Navigator Beacon (Very reliable for fire-and-forget)
            if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
                try {
                    const blob = new Blob([JSON.stringify(payload)], { type: 'text/plain' });
                    navigator.sendBeacon(APPS_SCRIPT_URL, blob);
                    console.log(`[PaglaomPlus] Beacon update sent`);
                } catch (e) {
                    console.error("[PaglaomPlus] Beacon failed", e);
                }
            }

            await Promise.allSettled([postPromise, getPromise, formPromise]);
            console.log(`[PaglaomPlus] All update strategies attempted for ${username}.`);
        } catch (e) {
            console.error("[PaglaomPlus] Error in confirmFirstLogin:", e);
        }
    }
  },
  verifyPassword: async () => true
};