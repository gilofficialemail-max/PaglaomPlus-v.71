
import React, { useState, useEffect } from 'react';
import { User, Role, OffenseType, StudentProfile, CaseHistory } from '../../types';
import { api } from '../../services/api';
import { MOCK_VIOLATIONS, SCHOOL_SECTIONS, MOCK_INTERVENTIONS_LIST } from '../../constants';
import { PlusIcon, RefreshCwIcon, HistoryIcon, ChevronRightIcon, AlertTriangleIcon } from '../icons';
import Spinner from '../ui/Spinner';

interface QuickReportSectionProps {
  currentUser: User;
  onSuccess: () => void;
}

const QuickReportSection: React.FC<QuickReportSectionProps> = ({ currentUser, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [fetchingStudents, setFetchingStudents] = useState(false);
  const [studentsList, setStudentsList] = useState<StudentProfile[]>([]);
  const [selectedStudentProfile, setSelectedStudentProfile] = useState<StudentProfile | null>(null);
  const [studentHistory, setStudentHistory] = useState<CaseHistory | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  
  const [formData, setFormData] = useState({
    studentName: '',
    studentLRN: '',
    studentAge: undefined as number | undefined,
    studentAddress: '',
    studentBirthdate: '',
    studentSex: '',
    parentName: '',
    parentContact: '',
    schoolYear: '',
    gradeLevel: currentUser.assignedGradeLevel || 7,
    section: currentUser.assignedSections?.[0] || '',
    violationCode: '',
    offenseType: OffenseType.MINOR,
    incidentDate: new Date().toISOString().split('T')[0],
    incidentDescription: '',
    forwardedTo: Role.CHAIRPERSON, 
    intervention: [] as string[],
    penalty: ''
  });

  const availableSections = SCHOOL_SECTIONS[formData.gradeLevel] || [];

  const calculateAge = (birthdate: string) => {
    if (!birthdate) return undefined;
  
    const today = new Date();
    const birth = new Date(birthdate);
  
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
  
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
  
    return age;
  };

  useEffect(() => {
      if (formData.gradeLevel) {
          setFetchingStudents(true);
          api.getStudentsBySection(formData.gradeLevel, formData.section)
            .then(data => {
                setStudentsList(data);
                if (selectedStudentProfile && selectedStudentProfile.gradeLevel !== formData.gradeLevel) {
                    resetStudentData();
                }
            })
            .finally(() => setFetchingStudents(false));
      } else {
          setStudentsList([]);
      }
  }, [formData.gradeLevel, formData.section]);

  const resetStudentData = () => {
    setFormData(prev => ({ 
        ...prev, 
        studentName: '', 
        studentLRN: '', 
        studentAddress: '', 
        studentBirthdate: '', 
        studentSex: '', 
        studentAge: undefined,
        parentName: '',
        parentContact: '',
        schoolYear: ''
    }));
    setSelectedStudentProfile(null);
    setStudentHistory(null);
  };

  const handleStudentSelect = async (e: React.ChangeEvent<HTMLSelectElement>) => {
      const lrn = e.target.value;
      const student = studentsList.find(s => s.lrn === lrn);
      
      if (student) {
          const age = calculateAge(student.birthdate || '');
          setFormData(prev => ({
              ...prev,
              studentName: student.name,
              studentLRN: student.lrn,
              studentAddress: student.address || 'Address not on file',
              studentBirthdate: student.birthdate || '',
              studentSex: student.sex || '',
              parentName: student.parentName || '',
              parentContact: student.parentContact || '',
              schoolYear: student.schoolYear || '',
              section: student.section,
              studentAge: age
          }));
          setSelectedStudentProfile(student);
          const history = await api.getStudentHistory(student.lrn, student.name);
          setStudentHistory(history);
      } else {
          resetStudentData();
      }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'studentBirthdate') {
        const age = calculateAge(value);
        setFormData(prev => ({ ...prev, [name]: value, studentAge: age }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }

    if (name === 'gradeLevel') {
        setFormData(prev => ({ ...prev, section: '', studentName: '', studentLRN: '', studentAddress: '', studentBirthdate: '', studentSex: '', studentAge: undefined }));
        setSelectedStudentProfile(null);
    }

    if (name === 'violationCode') {
        const violation = MOCK_VIOLATIONS.find(v => v.code === value);
        if (violation) {
            setFormData(prev => ({ ...prev, violationCode: value, offenseType: violation.category }));
        }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentProfile) return;
    setLoading(true);
    
    try {
      await api.createCase({
          ...formData,
          reportedById: currentUser.name,
          status: 'OPEN'
      }, currentUser);
      
      // Reset form
      setFormData(prev => ({
          ...prev,
          violationCode: '',
          incidentDescription: '',
          intervention: [],
          penalty: ''
      }));
      resetStudentData();
      onSuccess(); 
    } catch (error) {
      console.error("Failed to report case", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white rounded-sm border border-slate-200 shadow-sm overflow-hidden border-l-4 border-l-brand-primary animate-fade-in">
      <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-brand-primary text-white flex items-center justify-center shadow-sm">
                <PlusIcon className="w-4 h-4" />
            </div>
            <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Add New Case Report</h3>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Authorized: Chairperson • Guidance • Teacher • Monitor</p>
            </div>
        </div>
        <div className="hidden sm:block">
            <span className="px-2 py-1 bg-blue-50 text-blue-600 text-[9px] font-black uppercase rounded-sm border border-blue-100">Official Report</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Grade Level</label>
                <select name="gradeLevel" value={formData.gradeLevel} onChange={handleInputChange} className="w-full border border-slate-200 rounded-sm p-2 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none bg-white">
                    {[7, 8, 9, 10, 11, 12].map(g => <option key={g} value={g}>Grade {g}</option>)}
                </select>
            </div>
            <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Section</label>
                <select name="section" value={formData.section} onChange={handleInputChange} className="w-full border border-slate-200 rounded-sm p-2 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none bg-white">
                    <option value="">-- All Sections --</option>
                    {availableSections.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Learner</label>
                <select required value={formData.studentLRN} onChange={handleStudentSelect} className="w-full border border-slate-200 rounded-sm p-2 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none bg-white" disabled={fetchingStudents}>
                    <option value="">{fetchingStudents ? "Syncing..." : "-- Select Learner --"}</option>
                    {studentsList.map(s => <option key={s.lrn} value={s.lrn}>{s.name}</option>)}
                </select>
            </div>
        </div>

        {selectedStudentProfile && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Violation</label>
                    <select required name="violationCode" value={formData.violationCode} onChange={handleInputChange} className="w-full border border-slate-200 rounded-sm p-2 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none bg-white">
                        <option value="">-- Select Violation --</option>
                        {MOCK_VIOLATIONS.map(v => <option key={v.code} value={v.code}>{v.code} - {v.name}</option>)}
                    </select>
                </div>
                <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Incident Date</label>
                    <input type="date" required name="incidentDate" value={formData.incidentDate} onChange={handleInputChange} className="w-full border border-slate-200 rounded-sm p-2 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none bg-white" />
                </div>
                <div className="md:col-span-2 space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Incident Description</label>
                    <textarea required name="incidentDescription" value={formData.incidentDescription} onChange={handleInputChange} placeholder="Briefly describe what happened..." rows={2} className="w-full border border-slate-200 rounded-sm p-2 text-xs font-medium focus:ring-1 focus:ring-brand-primary outline-none bg-white"></textarea>
                </div>
                <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Penalty / Suspension</label>
                    <input type="text" name="penalty" value={formData.penalty} onChange={handleInputChange} placeholder="e.g. 3 Days Suspension" className="w-full border border-slate-200 rounded-sm p-2 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none bg-white" />
                </div>
                <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Intervention (Comma separated)</label>
                    <input type="text" name="intervention" value={formData.intervention.join(', ')} onChange={(e) => setFormData(prev => ({ ...prev, intervention: e.target.value.split(',').map(i => i.trim()).filter(i => i) }))} placeholder="e.g. Counseling, Parent Conference" className="w-full border border-slate-200 rounded-sm p-2 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none bg-white" />
                </div>
            </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <div className="flex items-center gap-4">
                {studentHistory && studentHistory.cases.length > 0 && (
                    <button type="button" onClick={() => setShowHistory(!showHistory)} className="flex items-center gap-2 text-[9px] font-black uppercase text-amber-600 hover:text-amber-700 transition-colors">
                        <AlertTriangleIcon className="w-3 h-3" /> 
                        {studentHistory.cases.length} Previous Offenses
                    </button>
                )}
            </div>
            <button 
                type="submit" 
                disabled={loading || !selectedStudentProfile} 
                className="bg-brand-primary text-white px-6 py-2 rounded-sm font-black text-[10px] uppercase tracking-widest hover:bg-blue-800 transition-all shadow-md active:scale-95 disabled:opacity-50 flex items-center gap-2"
            >
                {loading ? <RefreshCwIcon className="w-3 h-3 animate-spin" /> : <PlusIcon className="w-3 h-3" />}
                Submit Report
            </button>
        </div>

        {showHistory && studentHistory && (
            <div className="mt-3 bg-amber-50 rounded-sm border border-amber-100 p-3 max-h-32 overflow-y-auto animate-fade-in">
                <p className="text-[8px] font-black text-amber-600 uppercase mb-2 tracking-tighter">Student History Summary</p>
                <div className="space-y-1.5">
                    {studentHistory.cases.slice(0, 3).map((c, cIdx) => (
                        <div key={`${c.caseCode}-${cIdx}`} className="text-[10px] flex justify-between items-center border-b border-amber-200/50 pb-1 last:border-0">
                            <span className="font-bold text-slate-700">{c.violationCode}</span>
                            <span className="text-slate-500 italic truncate ml-2">"{c.incidentDescription}"</span>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </form>
    </div>
  );
};

export default QuickReportSection;
