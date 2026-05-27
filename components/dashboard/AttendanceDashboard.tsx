
import React, { useState, useEffect, useCallback } from 'react';
import { User, StudentProfile, AttendanceStatus, AttendanceRecord, UniformStatus } from '../../types';
import { api } from '../../services/api';
import { RefreshCwIcon, CheckCircleIcon, UsersIcon, CalendarIcon, XIcon, UserIcon, EditIcon, ClockIcon, SealCheckIcon, TableIcon, AlertTriangleIcon, InfoIcon } from '../icons';
import Spinner from '../ui/Spinner';

interface AttendanceDashboardProps {
  user: User;
}

interface AttendanceState {
  status: AttendanceStatus;
  uniform: UniformStatus;
  remarks: string;
  detail?: string;
  isSynced?: boolean; // Individual sync tracking
}

// Memoized individual student row to prevent unnecessary re-renders and ensure strict scoping
const StudentRow = React.memo(({ 
  student, 
  idx, 
  state, 
  onUpdate 
}: { 
  student: StudentProfile, 
  idx: number, 
  state: AttendanceState, 
  onUpdate: (lrn: string, updates: Partial<AttendanceState>) => void
}) => {
  const { status, detail, uniform, remarks, isSynced } = state;
  const periods = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', 'Half', 'Whole'];

  const statusThemes = {
    [AttendanceStatus.PRESENT]: { bg: 'bg-white', text: 'text-slate-800', border: 'border-slate-100', btn: 'bg-slate-500' },
    [AttendanceStatus.ABSENT]: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', btn: 'bg-rose-600' },
    [AttendanceStatus.LATE]: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', btn: 'bg-amber-500' },
    [AttendanceStatus.CUTTING]: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', btn: 'bg-purple-500' },
  };

  const theme = statusThemes[status] || statusThemes[AttendanceStatus.PRESENT];

  const handleStatusToggle = (newStatus: AttendanceStatus) => {
    if (isSynced) return;
    if (status === newStatus) {
      onUpdate(student.lrn, { status: AttendanceStatus.PRESENT, detail: undefined });
    } else {
      onUpdate(student.lrn, { status: newStatus, detail: 'Whole' });
    }
  };

  return (
    <div className={`flex flex-col border-b border-slate-50 last:border-0 transition-all duration-300 ${status !== AttendanceStatus.PRESENT ? theme.bg : 'hover:bg-slate-50'} ${isSynced ? 'opacity-80 grayscale-[0.1]' : ''}`}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-4">
        {/* Identity & Basic Info */}
        <div className="flex items-center gap-4 min-w-[240px]">
          <div className="w-6 text-[11px] font-black text-slate-300 text-center select-none">{idx + 1}</div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
                <span className={`text-[14px] font-bold leading-none tracking-tight ${status === AttendanceStatus.PRESENT ? 'text-slate-800' : theme.text + ' italic'}`}>
                {student.name}
                </span>
                {isSynced && <SealCheckIcon className="w-3.5 h-3.5 text-emerald-500" title="Synchronized Record" />}
            </div>
            <span className="text-[10px] text-slate-400 font-mono mt-1.5 uppercase tracking-tighter">
              {student.lrn}
            </span>
          </div>
        </div>

        {/* Individual Controls Area */}
        <div className="flex flex-wrap items-center gap-5 flex-grow lg:justify-end">
          {/* Status Selectors (Individually Scoped to this Student LRN) */}
          <div className="flex items-center gap-1.5 bg-slate-200/40 p-1.5 rounded-lg border border-slate-200 shadow-inner">
            <button 
              disabled={isSynced}
              onClick={() => handleStatusToggle(AttendanceStatus.ABSENT)}
              className={`w-9 h-9 flex items-center justify-center rounded-md text-[11px] font-black border transition-all ${status === AttendanceStatus.ABSENT ? 'bg-rose-600 text-white border-rose-700 shadow-md scale-105' : 'bg-white text-rose-500 border-slate-300 hover:border-rose-400'}`}
              title="Mark as Absent"
            >A</button>
            <button 
              disabled={isSynced}
              onClick={() => handleStatusToggle(AttendanceStatus.LATE)}
              className={`w-9 h-9 flex items-center justify-center rounded-md text-[11px] font-black border transition-all ${status === AttendanceStatus.LATE ? 'bg-amber-500 text-white border-amber-600 shadow-md scale-105' : 'bg-white text-amber-500 border-slate-300 hover:border-amber-400'}`}
              title="Mark as Late"
            >L</button>
            <button 
              disabled={isSynced}
              onClick={() => handleStatusToggle(AttendanceStatus.CUTTING)}
              className={`w-9 h-9 flex items-center justify-center rounded-md text-[11px] font-black border transition-all ${status === AttendanceStatus.CUTTING ? 'bg-purple-500 text-white border-purple-600 shadow-md scale-105' : 'bg-white text-purple-500 border-slate-300 hover:border-purple-400'}`}
              title="Mark as Cutting"
            >C</button>
          </div>

          {/* Uniform Check (Individually Scoped) */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button 
              disabled={isSynced}
              onClick={() => onUpdate(student.lrn, { uniform: UniformStatus.COMPLETE })}
              className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-md border transition-all ${uniform === UniformStatus.COMPLETE ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm' : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'}`}
            >Uniform OK</button>
            <button 
              disabled={isSynced}
              onClick={() => onUpdate(student.lrn, { uniform: UniformStatus.INCOMPLETE })}
              className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-md border transition-all ${uniform === UniformStatus.INCOMPLETE ? 'bg-orange-600 text-white border-orange-700 shadow-sm' : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50'}`}
            >Inc. Uniform</button>
          </div>

          {/* Remarks (Individually Scoped) */}
          <div className="relative flex-grow max-w-[200px]">
            <EditIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input 
              type="text" 
              disabled={isSynced}
              placeholder="Row Remarks..."
              value={remarks}
              onChange={(e) => onUpdate(student.lrn, { remarks: e.target.value })}
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg text-[12px] font-medium outline-none focus:ring-2 focus:ring-brand-primary/20 disabled:bg-slate-100 disabled:text-slate-400 shadow-sm"
            />
          </div>
        </div>
      </div>
      
      {/* Expanded Period Selection - Strictly for non-present rows */}
      {status !== AttendanceStatus.PRESENT && (
        <div className={`px-14 pb-4 pt-2 flex flex-wrap gap-2 animate-slide-in-up border-t border-dashed ${theme.border} mx-4 rounded-b-xl`}>
          <div className="w-full text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <ClockIcon className={`w-3 h-3 ${theme.text}`} /> 
            <span>Select duration/period for {student.name.split(' ')[0]}:</span>
          </div>
          {periods.map(p => (
            <button
              key={p}
              disabled={isSynced}
              onClick={() => onUpdate(student.lrn, { detail: p })}
              className={`px-3 py-1.5 text-[9px] font-black uppercase rounded-md border transition-all ${detail === p ? `${theme.btn} text-white border-transparent ring-2 ring-offset-2 ring-slate-100 scale-105` : 'bg-white/70 text-slate-500 border-slate-200 hover:border-slate-400'}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

const AttendanceDashboard: React.FC<AttendanceDashboardProps> = ({ user }) => {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceState>>({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeSection, setActiveSection] = useState(user.assignedSections?.[0] || '');
  const [searchQuery, setSearchQuery] = useState('');

  const gradeLevel = user.assignedGradeLevel || 7;

  useEffect(() => {
    const fetchStudentsAndStatus = async () => {
      setLoading(true);
      try {
        const list = await api.getStudentsBySection(gradeLevel, activeSection);
        setStudents(list);
        
        const existing = await api.getAttendance(gradeLevel, activeSection, selectedDate);
        const initialMap: Record<string, AttendanceState> = {};
        
        // Populate initial map for all students to ensure defined values
        list.forEach(s => {
          initialMap[s.lrn] = { 
            status: AttendanceStatus.PRESENT,
            uniform: UniformStatus.COMPLETE,
            remarks: '',
            isSynced: false
          };
        });

        // Overwrite with existing data and mark as synced INDIVIDUALLY
        if (existing.length > 0) {
          existing.forEach(rec => {
            if (initialMap[rec.lrn]) {
              initialMap[rec.lrn] = {
                status: rec.status,
                uniform: rec.uniformStatus || UniformStatus.COMPLETE,
                remarks: rec.remarks || '',
                detail: rec.reason?.split(' ')[0],
                isSynced: true
              };
            }
          });
        }
        
        setAttendanceMap(initialMap);
      } catch (e) {
        console.error("Failed to load attendance records:", e);
      } finally {
        setLoading(false);
      }
    };
    if (activeSection) fetchStudentsAndStatus();
  }, [gradeLevel, activeSection, selectedDate]);

  const updateIndividualStudent = useCallback((lrn: string, updates: Partial<AttendanceState>) => {
    setAttendanceMap(prev => {
      const current = prev[lrn];
      if (!current || current.isSynced) return prev; // Do not update already synced rows
      return {
        ...prev,
        [lrn]: { ...current, ...updates }
      };
    });
  }, []);

  const handleSubmitBatch = async () => {
    // Collect ONLY unsynced rows to prevent redundant submissions
    const unsyncedStudents = students.filter(s => !attendanceMap[s.lrn]?.isSynced);
    
    if (unsyncedStudents.length === 0) {
      alert("All records are already synchronized.");
      return;
    }

    setSubmitting(true);
    const records: AttendanceRecord[] = unsyncedStudents.map(s => {
      const state = attendanceMap[s.lrn] || { status: AttendanceStatus.PRESENT, uniform: UniformStatus.COMPLETE, remarks: '' };
      return {
        lrn: s.lrn,
        studentName: s.name,
        gradeLevel: s.gradeLevel,
        section: s.section,
        date: selectedDate,
        status: state.status,
        uniformStatus: state.uniform,
        remarks: state.remarks,
        reason: state.detail ? `${state.detail} Day/Period` : 'Whole Day/Period',
        loggedBy: user.name,
        timestamp: new Date().toISOString()
      };
    });

    try {
      await api.submitAttendanceBatch(records);
      
      // Update local state to show rows as synced
      setAttendanceMap(prev => {
        const next = { ...prev };
        unsyncedStudents.forEach(s => {
          if (next[s.lrn]) next[s.lrn] = { ...next[s.lrn], isSynced: true };
        });
        return next;
      });
      
      alert('Records successfully synchronized.');
    } catch (e) {
      alert('Synchronization failed. Please check your connectivity.');
    } finally {
      setSubmitting(false);
    }
  };

  const counts = React.useMemo(() => {
    const c = { Present: 0, Absent: 0, Late: 0, Cutting: 0, IncompleteUniform: 0 };
    (Object.values(attendanceMap) as AttendanceState[]).forEach(v => {
      if (v.status === AttendanceStatus.PRESENT) c.Present++;
      else if (v.status === AttendanceStatus.ABSENT) c.Absent++;
      else if (v.status === AttendanceStatus.LATE) c.Late++;
      else if (v.status === AttendanceStatus.CUTTING) c.Cutting++;
      
      if (v.uniform === UniformStatus.INCOMPLETE) c.IncompleteUniform++;
    });
    return c;
  }, [attendanceMap]);

  const filteredData = React.useMemo(() => {
    const q = searchQuery.toLowerCase();
    const matches = students.filter(s => s.name.toLowerCase().includes(q) || s.lrn.includes(q));
    
    return {
      males: matches.filter(s => String(s.sex).toLowerCase() === 'male').sort((a, b) => a.name.localeCompare(b.name)),
      females: matches.filter(s => String(s.sex).toLowerCase() === 'female').sort((a, b) => a.name.localeCompare(b.name))
    };
  }, [students, searchQuery]);

  const unsyncedCount = React.useMemo(() => students.filter(s => !attendanceMap[s.lrn]?.isSynced).length, [students, attendanceMap]);

  if (loading) return <div className="p-20 text-center"><Spinner /><p className="mt-4 text-xs font-black uppercase text-slate-400 tracking-widest">Constructing Session List...</p></div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 animate-fade-in flex flex-col h-full pb-40">
      <header className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
        {unsyncedCount === 0 && students.length > 0 && <div className="absolute top-0 right-0 p-1 px-5 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-bl-xl flex items-center gap-2 shadow-lg"><SealCheckIcon className="w-3.5 h-3.5" /> All Logs Synchronized</div>}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
              <TableIcon className="w-6 h-6 text-brand-primary" /> Daily Attendance Terminal
            </h2>
            <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-brand-primary/10 text-brand-primary text-[10px] font-black rounded-full uppercase border border-brand-primary/20 tracking-widest">G{gradeLevel}</span>
                <span className="px-3 py-1 bg-brand-accent/10 text-brand-accent text-[10px] font-black rounded-full uppercase border border-brand-accent/20 tracking-widest">{activeSection}</span>
                <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-black rounded-full uppercase border border-slate-200 tracking-widest flex items-center gap-1.5">
                    <UsersIcon className="w-3 h-3" /> {students.length} Learners
                </span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:w-auto">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="date" 
                value={selectedDate} 
                onChange={(e) => setSelectedDate(e.target.value)}
                className="pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-[13px] font-bold bg-slate-50 w-full focus:ring-2 focus:ring-brand-primary/20 outline-none shadow-inner"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Stats Board */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Present', val: counts.Present, color: 'bg-emerald-500', text: 'text-emerald-700' },
          { label: 'Absent', val: counts.Absent, color: 'bg-rose-500', text: 'text-rose-700' },
          { label: 'Late', val: counts.Late, color: 'bg-amber-500', text: 'text-amber-700' },
          { label: 'Cutting', val: counts.Cutting, color: 'bg-purple-500', text: 'text-purple-700' },
          { label: 'Incomplete', val: counts.IncompleteUniform, color: 'bg-orange-500', text: 'text-orange-700' }
        ].map(item => (
          <div key={item.label} className="bg-white p-4 rounded-xl border border-slate-200 text-center shadow-sm relative overflow-hidden transition-all">
            <div className={`absolute top-0 left-0 w-full h-1 ${item.color}`}></div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{item.label}</p>
            <p className={`text-2xl font-black ${item.text} leading-none`}>{item.val}</p>
          </div>
        ))}
      </div>

      <div className="relative">
        <UsersIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input 
          type="text" 
          placeholder="Filter learners by name or LRN..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-10 py-3.5 bg-white border border-slate-300 rounded-xl text-[14px] focus:ring-2 focus:ring-brand-primary/30 outline-none shadow-sm placeholder-slate-400 font-medium"
        />
      </div>

      <div className="space-y-8">
        {filteredData.males.length > 0 && (
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <header className="bg-blue-600 px-5 py-3 flex items-center justify-between border-b border-white/10">
              <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                <UserIcon className="w-4 h-4" /> 1. Male Learners ({filteredData.males.length})
              </h3>
            </header>
            <div className="divide-y divide-slate-100">
              {filteredData.males.map((student, idx) => (
                <StudentRow 
                  key={student.lrn} 
                  student={student} 
                  idx={idx} 
                  state={attendanceMap[student.lrn] || { status: AttendanceStatus.PRESENT, uniform: UniformStatus.COMPLETE, remarks: '' }} 
                  onUpdate={updateIndividualStudent}
                />
              ))}
            </div>
          </section>
        )}

        {filteredData.females.length > 0 && (
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <header className="bg-pink-600 px-5 py-3 flex items-center justify-between border-b border-white/10">
              <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                <UserIcon className="w-4 h-4" /> 2. Female Learners ({filteredData.females.length})
              </h3>
            </header>
            <div className="divide-y divide-slate-100">
              {filteredData.females.map((student, idx) => (
                <StudentRow 
                  key={student.lrn} 
                  student={student} 
                  idx={idx} 
                  state={attendanceMap[student.lrn] || { status: AttendanceStatus.PRESENT, uniform: UniformStatus.COMPLETE, remarks: '' }} 
                  onUpdate={updateIndividualStudent}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {unsyncedCount > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-6 z-50">
            <button
              onClick={handleSubmitBatch}
              disabled={submitting}
              className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black shadow-2xl hover:bg-black hover:translate-y-[-4px] active:translate-y-[2px] transition-all flex items-center justify-center gap-4 disabled:opacity-50 border border-white/10 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/20 to-brand-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              {submitting ? <RefreshCwIcon className="w-6 h-6 animate-spin" /> : <CheckCircleIcon className="w-6 h-6 text-emerald-400 group-hover:scale-125 transition-transform" strokeWidth="3" />}
              <span className="relative uppercase tracking-[0.2em] text-[12px]">Sync {unsyncedCount} Records for {selectedDate}</span>
            </button>
        </div>
      )}

      <footer className="text-center mt-10 mb-32 space-y-6 opacity-80">
        <div className="flex flex-wrap items-center justify-center gap-8">
            <div className="flex items-center gap-2 text-[9px] font-black uppercase text-rose-600"><div className="w-3 h-3 rounded-full bg-rose-600"></div> Individual Absentee</div>
            <div className="flex items-center gap-2 text-[9px] font-black uppercase text-amber-600"><div className="w-3 h-3 rounded-full bg-amber-600"></div> Individual Tardy</div>
        </div>
        <div className="max-w-md mx-auto p-4 bg-blue-50/50 rounded-xl border border-blue-100">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
              <InfoIcon className="w-3 h-3 inline mr-1 text-brand-primary" /> 
              Authorized Recording Terminal. All entries are individually recorded and synchronized per session to ensure accurate restoration logs.
            </p>
        </div>
      </footer>
    </div>
  );
};

export default AttendanceDashboard;
