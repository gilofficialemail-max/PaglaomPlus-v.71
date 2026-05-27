
import React, { useState, useEffect } from 'react';
import { User, Role, OffenseType, CaseReport, CaseStatus, Violation, StudentProfile, CaseHistory } from '../../types';
import { api } from '../../services/api';
import Modal from '../ui/Modal';
import { MOCK_VIOLATIONS, SCHOOL_SECTIONS, MOCK_INTERVENTIONS_LIST } from '../../constants';
import { AlertTriangleIcon, CheckCircleIcon, BookIcon, RefreshCwIcon, UploadIcon, CalendarIcon, UsersIcon, HistoryIcon, ChevronRightIcon } from '../icons';
import Spinner from '../ui/Spinner';

interface ReportCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onSuccess: () => void;
}

const ReportCaseModal: React.FC<ReportCaseModalProps> = ({ isOpen, onClose, currentUser, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [fetchingStudents, setFetchingStudents] = useState(false);
  const [studentsList, setStudentsList] = useState<StudentProfile[]>([]);
  const [selectedStudentProfile, setSelectedStudentProfile] = useState<StudentProfile | null>(null);
  const [studentHistory, setStudentHistory] = useState<CaseHistory | null>(null);
  const [reportMode, setReportMode] = useState<'create' | 'forward'>('create');
  const [agreementFile, setAgreementFile] = useState<{ name: string; type: string; data: string } | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [promoteMode, setPromoteMode] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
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
    suspensionStartDate: '',
    suspensionEndDate: '',
    suspensionDays: 0,
    penalty: ''
  });

  const availableSections = SCHOOL_SECTIONS[formData.gradeLevel] || [];
  const isChairperson = currentUser.role === Role.CHAIRPERSON;

  useEffect(() => {
      if (isOpen) {
          setReportMode('create');
          setAgreementFile(null);
          setShowHistory(false);
          setPromoteMode(false);
          setSubmitted(false);
      }
  }, [isOpen]);

  useEffect(() => {
      if (reportMode === 'forward') {
          setFormData(prev => ({ ...prev, forwardedTo: Role.GUIDANCE }));
      } else {
          setFormData(prev => ({ ...prev, forwardedTo: Role.CHAIRPERSON }));
      }
  }, [reportMode]);

  useEffect(() => {
      if (formData.gradeLevel) {
          setFetchingStudents(true);
          api.getStudentsBySection(formData.gradeLevel, formData.section)
            .then(data => {
                setStudentsList(data);
                if (selectedStudentProfile && Number(selectedStudentProfile.gradeLevel) !== Number(formData.gradeLevel)) {
                    resetStudentData();
                }
            })
            .finally(() => setFetchingStudents(false));
      } else {
          setStudentsList([]);
      }
  }, [formData.gradeLevel, formData.section]);

  const resetStudentData = () => {
    setFormData(prev => ({ ...prev, studentName: '', studentLRN: '', studentAddress: '', studentBirthdate: '', studentSex: '', parentName: '', parentContact: '', schoolYear: '', studentAge: undefined }));
    setSelectedStudentProfile(null);
    setStudentHistory(null);
  };

  const calculateAge = (birthdate: string) => {
    if (!birthdate) return undefined;
    const today = new Date();
    const birthDate = new Date(birthdate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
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
        setFormData(prev => ({ ...prev, section: '', studentName: '', studentLRN: '', studentAddress: '', studentBirthdate: '', studentSex: '' }));
        setSelectedStudentProfile(null);
    }

    if (name === 'violationCode') {
        const violation = MOCK_VIOLATIONS.find(v => v.code === value);
        if (violation) {
            setFormData(prev => ({ ...prev, violationCode: value }));
        }
    }
  };

  const handleSetSuspensionDays = (days: number) => {
    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + days);
    const formatDate = (d: Date) => d.toISOString().split('T')[0];
    setFormData(prev => ({
      ...prev,
      suspensionStartDate: formatDate(start),
      suspensionEndDate: formatDate(end),
      suspensionDays: days,
      penalty: `${days} Day(s) Suspension`
    }));
  };

  const handleInterventionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value, checked } = e.target;
      setFormData(prev => {
          const current = prev.intervention || [];
          if (checked) return { ...prev, intervention: [...current, value] };
          return { ...prev, intervention: current.filter(i => i !== value) };
      });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = () => {
              const result = reader.result as string;
              const base64 = result.split(',')[1];
              setAgreementFile({
                  name: `File_${Date.now()}_${file.name}`,
                  type: file.type,
                  data: base64
              });
          };
          reader.readAsDataURL(file);
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await api.createCase({
          ...formData,
          reportedById: currentUser.name,
          agreementFile: agreementFile,
          autoPromoteNextYear: promoteMode
      }, currentUser);
      
      setSubmitted(true);
      setTimeout(() => {
          onSuccess(); 
          onClose();
          setSubmitted(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to report case", error);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Success" size="sm">
        <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
            <CheckCircleIcon className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Case Reported</h3>
          <p className="text-sm text-slate-600">New case added successfully. Thank you for reporting.</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={reportMode === 'forward' ? "Forward Case to Guidance" : "Report New Case"} size="lg" scrollable>
      
      {isChairperson && (
          <div className="flex p-1 bg-gray-100 rounded-lg mb-6">
              <button type="button" onClick={() => setReportMode('create')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${reportMode === 'create' ? 'bg-white shadow text-brand-secondary' : 'text-gray-500'}`}>Report Violation</button>
              <button type="button" onClick={() => setReportMode('forward')} className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${reportMode === 'forward' ? 'bg-brand-accent text-white shadow' : 'text-gray-500'}`}>Forward to Guidance</button>
          </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="p-4 rounded-lg border bg-blue-50 border-blue-100">
            <h4 className="text-sm font-bold uppercase mb-3 text-brand-primary">1. Class Scope</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select name="gradeLevel" value={formData.gradeLevel} onChange={handleInputChange} className="w-full border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white">
                    {[7, 8, 9, 10, 11, 12].map(g => <option key={g} value={g}>Grade {g}</option>)}
                </select>
                <select name="section" value={formData.section} onChange={handleInputChange} className="w-full border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white">
                    <option value="">-- All Sections --</option>
                    {availableSections.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
        </div>

        <div className="p-4 rounded-lg border bg-blue-50 border-blue-100 animate-fade-in relative">
              <h4 className="text-sm font-bold uppercase mb-3 text-brand-primary">2. Learner Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select required value={formData.studentLRN} onChange={handleStudentSelect} className="w-full md:col-span-2 border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white" disabled={fetchingStudents}>
                    <option value="">{fetchingStudents ? "Syncing..." : "-- Select Learner --"}</option>
                    {studentsList.map(s => <option key={s.lrn} value={s.lrn}>{s.name} ({s.section})</option>)}
                </select>
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Birthdate</label>
                    <input type="date" name="studentBirthdate" value={formData.studentBirthdate} onChange={handleInputChange} className="w-full border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white" />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Sex</label>
                    <select required name="studentSex" value={formData.studentSex} onChange={handleInputChange} className="w-full border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white">
                        <option value="">-- Sex --</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                </div>
                <div className="flex flex-col gap-1 md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Address</label>
                    <input type="text" name="studentAddress" value={formData.studentAddress} onChange={handleInputChange} placeholder="Home Address" className="w-full border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white" />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Parent/Guardian Name</label>
                    <input type="text" name="parentName" value={formData.parentName} onChange={handleInputChange} placeholder="Full Name" className="w-full border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white" />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Parent Contact</label>
                    <input type="text" name="parentContact" value={formData.parentContact} onChange={handleInputChange} placeholder="Mobile/Phone Number" className="w-full border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white" />
                </div>
                <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">School Year</label>
                    <input type="text" name="schoolYear" value={formData.schoolYear} onChange={handleInputChange} placeholder="e.g. 2024-2025" className="w-full border border-blue-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white" />
                </div>
              </div>

              {selectedStudentProfile && (
                <div className="mt-4 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                        <input type="checkbox" id="promote" checked={promoteMode} onChange={(e) => setPromoteMode(e.target.checked)} className="w-4 h-4 text-brand-secondary" />
                        <label htmlFor="promote">Auto-populate profile for Next School Year (Promote)</label>
                    </div>
                    {studentHistory && studentHistory.cases.length > 0 && (
                        <button type="button" onClick={() => setShowHistory(!showHistory)} className="flex items-center gap-2 text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-3 py-1.5 rounded border border-amber-200 w-fit">
                            <HistoryIcon className="w-3 h-3" /> 
                            {studentHistory.cases.length} Previous Offense(s) Recorded
                            <ChevronRightIcon className={`w-3 h-3 transition-transform ${showHistory ? 'rotate-90' : ''}`} />
                        </button>
                    )}
                </div>
              )}

              {showHistory && studentHistory && (
                  <div className="mt-3 bg-white rounded border border-amber-200 p-3 max-h-40 overflow-y-auto animate-fade-in shadow-inner">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Offense History (Across all SY)</p>
                      <div className="space-y-2">
                          {studentHistory.cases.map((c, cIdx) => (
                              <div key={`${c.caseCode}-${cIdx}`} className="text-[11px] border-b border-slate-100 last:border-0 pb-1.5">
                                  <div className="flex justify-between items-center">
                                      <span className="font-bold text-slate-800">{c.violationCode}</span>
                                      <span className="text-[9px] text-slate-400 font-mono">{c.schoolYear}</span>
                                  </div>
                                  <p className="text-slate-500 italic truncate">"{c.incidentDescription}"</p>
                              </div>
                          ))}
                      </div>
                  </div>
              )}
        </div>

        {selectedStudentProfile && (
            <div className="p-4 rounded-lg border bg-amber-50 border-amber-100 animate-fade-in">
                <h4 className="text-sm font-bold uppercase mb-3 text-amber-700 flex items-center gap-2">
                    <AlertTriangleIcon className="w-4 h-4" /> 3. Incident & Violation Details
                </h4>
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Offense Type</label>
                            <select name="offenseType" value={formData.offenseType} onChange={handleInputChange} className="w-full border border-amber-200 rounded p-2 text-sm font-bold focus:ring-2 focus:ring-brand-secondary bg-white">
                                {Object.values(OffenseType).map(type => <option key={type} value={type}>{type}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Select Violation</label>
                            <select required name="violationCode" value={formData.violationCode} onChange={handleInputChange} className="w-full border border-amber-200 rounded p-2 text-sm font-bold focus:ring-2 focus:ring-brand-secondary bg-white">
                                <option value="">-- Select Violation --</option>
                                {MOCK_VIOLATIONS.filter(v => v.category === formData.offenseType).map(v => <option key={v.code} value={v.code}>{v.code} - {v.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Incident Date</label>
                            <input type="date" required name="incidentDate" value={formData.incidentDate} onChange={handleInputChange} className="w-full border border-amber-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Detailed Behavior Description</label>
                        <textarea required name="incidentDescription" value={formData.incidentDescription} onChange={handleInputChange} placeholder="Describe the behavior and incident in detail..." rows={3} className="w-full border border-amber-200 rounded p-2 text-sm focus:ring-2 focus:ring-brand-secondary bg-white"></textarea>
                    </div>
                </div>
            </div>
        )}

        {selectedStudentProfile && (
            <div className="p-4 rounded-lg border bg-blue-50 border-blue-100 animate-fade-in">
                <h4 className="text-sm font-bold uppercase mb-3 text-brand-primary">4. Corrective Action</h4>
                
                <div className="mb-4">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-2 text-brand-primary">Suspension Days (Presets):</p>
                    <div className="flex flex-wrap gap-2">
                        {[1, 2, 3, 4, 5, 6, 7].map(day => (
                            <button
                                key={day}
                                type="button"
                                onClick={() => handleSetSuspensionDays(day)}
                                className={`h-8 w-8 flex items-center justify-center rounded-full text-xs font-bold transition-all border shadow-sm ${formData.penalty.includes(`${day} Day`) ? 'bg-brand-secondary text-white border-brand-secondary' : 'bg-white text-gray-600 border-gray-200 hover:border-brand-secondary'}`}
                            >
                                {day}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1"><CalendarIcon className="w-3 h-3"/> Start Date</label>
                        <input type="date" name="suspensionStartDate" value={formData.suspensionStartDate} onChange={handleInputChange} className="w-full border border-blue-200 rounded p-2 text-sm bg-white" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 flex items-center gap-1"><CalendarIcon className="w-3 h-3"/> End Date</label>
                        <input type="date" name="suspensionEndDate" value={formData.suspensionEndDate} onChange={handleInputChange} className="w-full border border-blue-200 rounded p-2 text-sm bg-white" />
                    </div>
                </div>

                <div className="mb-4">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 text-brand-primary">Penalty Notes</label>
                    <input type="text" name="penalty" value={formData.penalty} onChange={handleInputChange} placeholder="Type specific penalty details..." className="w-full border border-blue-200 rounded p-2 text-sm bg-white" />
                </div>

                <div className="space-y-2 pt-3 border-t border-blue-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase text-brand-primary">Interventions Applied:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
                        {MOCK_INTERVENTIONS_LIST.map((int) => (
                            <label key={int.name} className="flex items-start space-x-2 text-[11px] text-gray-700 py-1 hover:bg-white rounded cursor-pointer">
                                <input type="checkbox" value={int.name} checked={formData.intervention.includes(int.name)} onChange={handleInterventionChange} className="mt-0.5" />
                                <span>{int.name}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="mt-4 pt-3 border-t border-blue-100 flex items-center gap-3">
                    <label className="flex items-center px-4 py-2 bg-white border border-dashed border-brand-secondary rounded-lg cursor-pointer hover:bg-blue-50">
                        <UploadIcon className="mr-2 text-brand-secondary w-4 h-4" />
                        <span className="text-[10px] text-gray-600 font-bold uppercase">Evidence/Docs</span>
                        <input type="file" onChange={handleFileChange} className="hidden" />
                    </label>
                    {agreementFile && <span className="text-[10px] text-green-600 font-bold italic truncate max-w-[150px]">{agreementFile.name}</span>}
                </div>
            </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium">Cancel</button>
          <button type="submit" disabled={loading || !selectedStudentProfile} className={`px-6 py-2 text-white font-bold rounded-lg shadow-md transition-all flex items-center gap-2 ${reportMode === 'forward' ? 'bg-brand-accent hover:bg-amber-600' : 'bg-brand-secondary hover:bg-blue-800'}`}>
            {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : "Process Case"}
          </button>
        </div>

      </form>
    </Modal>
  );
};

export default ReportCaseModal;
