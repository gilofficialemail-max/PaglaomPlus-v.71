
import React, { useState, useEffect, useRef } from 'react';
import { User, Role, CaseReport, Violation, OffenseType, CaseStatus, CaseHistory, StudentProfile, PerformanceRecord, StudentStewardship, AttendanceStatus, AttendanceRecord } from '../../types';
import { api } from '../../services/api';
import { SCHOOL_SECTIONS, MOCK_INTERVENTIONS_LIST, MOCK_VIOLATIONS } from '../../constants';
import { DashboardIcon, CaseIcon, AnalyticsIcon, UsersIcon, UserIcon, LogoutIcon, PlusIcon, BookIcon, EditIcon, EyeIcon, EyeOffIcon, AlertTriangleIcon, ChevronRightIcon, CheckCircleIcon, CalendarIcon, InfoIcon, MenuIcon, XIcon, DownloadIcon, AwardIcon, FlameIcon, SealCheckIcon, GoldMedalIcon, SilverMedalIcon, BronzeMedalIcon, GiftIcon, XCircleIcon, CompassIcon, LockIcon, QrCodeIcon, RefreshCwIcon, LeafIcon, ClockIcon, TableIcon, GridIcon, PaperclipIcon, HistoryIcon } from '../icons';
import NotificationBell from '../ui/NotificationBell';
import Spinner from '../ui/Spinner';
import Modal from '../ui/Modal';
import ReportCaseModal from './ReportCaseModal';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import StudentHandbookView from './StudentHandbookView';
import AttendanceDashboard from './AttendanceDashboard';
import * as docx from 'docx';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import FileSaver from 'file-saver';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface DashboardProps {
  user: User;
  onLogout: () => void;
  logoSrc: string;
  onSetLogo: (src: string) => void;
}

const NavLink: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick: () => void; }> = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded transition-all duration-300 ${active ? 'bg-white/20 text-white shadow-md ring-1 ring-white/30 backdrop-blur-md' : 'text-blue-50/70 hover:bg-white/10 hover:text-white'}`}>
    <div className={`${active ? 'text-blue-300' : 'text-blue-200/50'}`}>
      {icon}
    </div>
    <span className="font-semibold text-sm">{label}</span>
  </button>
);

const StewardshipIDCard: React.FC<{ user: User; record: PerformanceRecord | null }> = ({ user, record }) => {
    const [isFlipped, setIsFlipped] = React.useState(false);
    const cardTitle = React.useMemo(() => {
        if (user.assignedGradeLevel !== undefined) return `Grade ${user.assignedGradeLevel}`;
        if (user.role === Role.TEACHER && user.assignedSections?.length) {
            const grade = parseInt(user.assignedSections[0].split('-')[0], 10);
            if (!isNaN(grade)) return `Grade ${grade}`;
        }
        return user.role;
    }, [user]);

    const getTier = (attendance: number) => {
        if (attendance >= 187) return { name: 'Gold Steward', icon: <GoldMedalIcon className="w-12 h-12" />, background: 'bg-gradient-to-br from-amber-200 via-yellow-300 to-amber-400', textColor: 'text-amber-900', backBackground: 'bg-amber-900' };
        if (attendance >= 150) return { name: 'Silver Steward', icon: <SilverMedalIcon className="w-12 h-12" />, background: 'bg-gradient-to-br from-slate-200 via-slate-300 to-slate-400', textColor: 'text-slate-800', backBackground: 'bg-slate-800' };
        if (attendance >= 100) return { name: 'Bronze Steward', icon: <BronzeMedalIcon className="w-12 h-12" />, background: 'bg-gradient-to-br from-orange-200 via-amber-300 to-orange-400', textColor: 'text-orange-900', backBackground: 'bg-orange-900' };
        return { name: 'Novice Steward', icon: <AwardIcon className="w-12 h-12 text-brand-secondary" />, background: 'bg-white', textColor: 'text-slate-800', backBackground: 'bg-slate-900' };
    };
    
    const attendance = record?.attendance || 0;
    const tier = getTier(attendance);

    return (
        <div className="w-full max-w-sm aspect-[1.6/1] cursor-pointer transform hover:translate-y-[-2px] transition-all duration-500 mx-auto" style={{ perspective: '1000px' }} onClick={() => setIsFlipped(!isFlipped)}>
            <div className="relative w-full h-full" style={{ transformStyle: 'preserve-3d', transition: 'transform 0.8s', transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                <div className="absolute w-full h-full" style={{ backfaceVisibility: 'hidden' }}>
                    <div className={`rounded-lg shadow-lg p-6 sm:p-8 flex flex-col justify-between h-full border ${tier.background} ${tier.textColor}`}>
                        <div className="flex justify-between items-start">
                            <div><h3 className="font-bold text-sm tracking-tight">PNHS</h3><p className="text-[10px] opacity-60 uppercase">Official Identity</p></div>
                            <SealCheckIcon className="w-6 h-6 opacity-40" />
                        </div>
                        <div className="flex flex-col items-center">
                            {tier.icon}
                            <h2 className="text-base font-black mt-2 uppercase tracking-wide">{cardTitle}</h2>
                            <p className="text-xs font-bold opacity-60 uppercase">{tier.name}</p>
                        </div>
                        <div className="flex justify-between items-end border-t border-black/5 pt-4">
                            <div><p className="text-2xl font-black">{attendance}</p><p className="text-xs font-bold uppercase opacity-60">Attendance</p></div>
                            <div className="text-right"><p className="text-base font-bold flex items-center justify-end gap-1">{record?.streak || 0} <FlameIcon className="w-4 h-4 text-orange-500" /></p><p className="text-xs font-bold uppercase opacity-60">Streak</p></div>
                        </div>
                    </div>
                </div>
                <div className={`absolute w-full h-full rounded-lg shadow-lg p-8 flex flex-col justify-between ${tier.backBackground} text-white`} style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                     <div className="text-center">
                        <QrCodeIcon className="w-16 h-16 mx-auto mb-6 opacity-70" />
                        <h3 className="font-bold text-base mb-4">Guidance Verification</h3>
                        <p className="text-sm opacity-60 italic">Scan to verify credentials</p>
                     </div>
                </div>
            </div>
        </div>
    );
};

const CasesTable = ({ cases, onViewDetails, showNumbering = false, tableId, compact = false }: { cases: CaseReport[], onViewDetails: (c: CaseReport) => void, showNumbering?: boolean, tableId?: string, compact?: boolean }) => (
    <div id={tableId} className="bg-white rounded-sm border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
            <table className={`w-full text-left ${compact ? 'min-w-[500px]' : 'min-w-[2400px]'}`}>
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        {showNumbering && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest w-12 text-center">No.</th>}
                        <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">{compact ? 'Case ID' : 'CaseNo'}</th>
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Date Reported</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Reported By (ID)</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">LRN</th>}
                        <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">{compact ? 'Learner' : 'Student Name'}</th>
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">studentAge</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Grade Level</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Section</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Violation Code</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Offense Type</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Incident Date</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Incident Description</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Interventions</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Forwarded To</th>}
                        <th className={`px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest ${compact ? 'text-center' : ''}`}>Status</th>
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">School Year</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Suspension Start</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Suspension End</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Penalty</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Doc Submitted</th>}
                        {!compact && <th className="px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">fileUrl</th>}
                        <th className={`px-3 py-2.5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right ${!compact ? 'sticky right-0 bg-slate-50 shadow-[-4px_0_10px_rgba(0,0,0,0.05)]' : ''}`}>Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {cases.length > 0 ? cases.map((c, index) => (
                        <tr key={`${c.caseCode}-${index}`} className="hover:bg-slate-50 transition-colors group">
                            {showNumbering && <td className="px-3 py-2.5 text-xs font-bold text-slate-400 text-center">{index + 1}</td>}
                            <td className="px-3 py-2.5 font-mono text-[11px] text-brand-primary font-bold">{c.caseCode}</td>
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{new Date(c.dateReported).toLocaleDateString()}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.reportedById}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs font-mono text-slate-600">{c.studentLRN}</td>}
                            <td className="px-3 py-2.5">
                                {compact ? (
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-slate-800">{c.studentName}</span>
                                        <span className="text-[10px] text-slate-400 font-medium truncate max-w-[150px]">{c.violationCode}</span>
                                    </div>
                                ) : (
                                    <span className="text-xs font-bold text-slate-800">{c.studentName}</span>
                                )}
                            </td>
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.studentAge || '-'}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">Grade {c.gradeLevel}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.section}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs font-bold text-slate-700">{c.violationCode}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.offenseType}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{new Date(c.incidentDate).toLocaleDateString()}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600 max-w-[200px] truncate" title={c.incidentDescription}>{c.incidentDescription}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600 max-w-[150px] truncate" title={c.intervention?.join(', ')}>{c.intervention?.join(', ') || '-'}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.forwardedTo}</td>}
                            <td className={`px-3 py-2.5 ${compact ? 'text-center' : ''}`}>
                                <span className={`px-2 py-0.5 rounded-sm text-[9px] font-black uppercase tracking-widest border ${
                                    c.status === CaseStatus.OPEN ? 'bg-red-50 text-red-600 border-red-100' :
                                    c.status === CaseStatus.RESOLVED ? 'bg-green-50 text-green-600 border-green-100' : 'bg-slate-50 text-slate-500 border-slate-200'
                                }`}>
                                    {c.status}
                                </span>
                            </td>
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.schoolYear}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.suspensionStartDate || '-'}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.suspensionEndDate || '-'}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.penalty || '-'}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-slate-600">{c.interventionDocumentSubmitted ? 'Yes' : 'No'}</td>}
                            {!compact && <td className="px-3 py-2.5 text-xs text-blue-500 truncate max-w-[100px]">{c.fileUrl || '-'}</td>}
                            <td className={`px-3 py-2.5 text-right no-print ${!compact ? 'sticky right-0 bg-white group-hover:bg-slate-50 shadow-[-4px_0_10px_rgba(0,0,0,0.05)]' : ''}`}>
                                <button onClick={() => onViewDetails(c)} className="p-1.5 text-slate-400 hover:text-brand-primary transition-all">
                                    <EyeIcon className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    )) : (
                        <tr><td colSpan={compact ? 5 : 22} className="px-6 py-12 text-center text-slate-400 italic text-xs">No records available.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
);

const GuidanceTip = () => {
    const tips = [
        "Small improvements in behavior often lead to significant growth.",
        "A kind word can shift a student's entire perspective.",
        "Positive connections are the foundation of effective guidance.",
        "Consistent documentation is a vital part of student care.",
        "Presence and active listening are powerful guidance tools.",
        "Guidance is not just correcting mistakes, but restoring hope.",
        "Every learner carries a unique story; listen with your heart.",
        "The goal of discipline is restoration, not just retribution.",
        "Empathy is the most effective bridge to a learner's growth.",
        "Documentation today is the evidence of growth tomorrow.",
    ];
    
    const dailyTip = React.useMemo(() => {
        const today = new Date();
        const seed = Math.floor(today.getTime() / 86400000);
        return tips[seed % tips.length];
    }, [tips]);

    return (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-5 rounded-sm flex items-start gap-4 shadow-inner mt-4 lg:mt-0">
            <div className="p-2 bg-white/10 rounded-sm text-white">
                <LeafIcon className="w-4 h-4" />
            </div>
            <div>
                <p className="text-[11px] text-white/90 font-medium italic leading-relaxed">"{dailyTip}"</p>
            </div>
        </div>
    );
};

type ActiveTab = 'overview' | 'cases' | 'analytics' | 'handbook' | 'stewardship' | 'attendance';

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, logoSrc, onSetLogo }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>(user.role === Role.MONITOR ? 'attendance' : 'overview');
  const [cases, setCases] = useState<CaseReport[]>([]);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<CaseReport | null>(null);
  const [selectedCaseHistory, setSelectedCaseHistory] = useState<CaseReport[]>([]);
  const [performance, setPerformance] = useState<PerformanceRecord | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingSingle, setIsDownloadingSingle] = useState(false);

  // Filters for Archive
  const [gradeFilter, setGradeFilter] = useState<number | 'all'>('all');
  const [sectionFilter, setSectionFilter] = useState<string | 'all'>('all');
  const [syFilter, setSyFilter] = useState<string>('all');

  const archiveTableRef = useRef<HTMLDivElement>(null);
  const singleCaseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [allCases, perf, allStudents] = await Promise.all([
        api.getCases(), 
        api.getPerformanceRecord(user),
        api.getAllStudents()
      ]);
      setCases(allCases);
      setPerformance(perf);
      setStudents(allStudents);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchDashboardData(); }, [user]);

  const baseFilteredCases = React.useMemo(() => {
    const sortFn = (a: CaseReport, b: CaseReport) => {
        const dateA = new Date(a.dateReported).getTime();
        const dateB = new Date(b.dateReported).getTime();
        if (dateB !== dateA) return dateB - dateA;
        
        const incA = new Date(a.incidentDate).getTime();
        const incB = new Date(b.incidentDate).getTime();
        if (incB !== incA) return incB - incA;
        
        return b.caseCode.localeCompare(a.caseCode);
    };

    if (user.role === Role.ADMINISTRATOR || user.role === Role.GUIDANCE) {
        return [...cases].sort(sortFn);
    }
    
    let userGrade = user.assignedGradeLevel;
    if (user.role === Role.TEACHER && !userGrade && user.assignedSections?.length) {
        userGrade = parseInt(user.assignedSections[0].split('-')[0], 10);
    }

    if (userGrade) {
        return cases
            .filter(c => Number(c.gradeLevel) === userGrade)
            .sort(sortFn);
    }
    
    return cases
        .filter(c => String(c.studentLRN) === String(user.username))
        .sort(sortFn);
  }, [cases, user]);

  const threadedIncidents = React.useMemo(() => {
    // Group recent incidents by student to create a "thread" appearance
    const recentCases = baseFilteredCases.slice(0, 15);
    const groups: Record<string, CaseReport[]> = {};
    
    recentCases.forEach(c => {
      if (!groups[c.studentLRN]) groups[c.studentLRN] = [];
      groups[c.studentLRN].push(c);
    });
    
    return Object.values(groups)
      .sort((a, b) => new Date(b[0].dateReported).getTime() - new Date(a[0].dateReported).getTime())
      .slice(0, 5);
  }, [baseFilteredCases]);

  const archiveFilteredCases = React.useMemo(() => {
    let list = [...baseFilteredCases];
    if (syFilter !== 'all') {
      list = list.filter(c => c.schoolYear === syFilter);
    }
    if (gradeFilter !== 'all') {
      list = list.filter(c => Number(c.gradeLevel) === gradeFilter);
    }
    if (sectionFilter !== 'all') {
      list = list.filter(c => c.section === sectionFilter);
    }
    return list;
  }, [baseFilteredCases, gradeFilter, sectionFilter, syFilter]);

  const availableSchoolYears = React.useMemo(() => {
    const years = new Set<string>();
    cases.forEach(c => {
      if (c.schoolYear) years.add(c.schoolYear);
    });
    // Ensure current year is always an option even if no cases exist yet
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const currentSY = month >= 5 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
    years.add(currentSY);
    
    return Array.from(years).sort().reverse();
  }, [cases]);

  const recentFilteredCases = React.useMemo(() => baseFilteredCases.slice(0, 3), [baseFilteredCases]);

  const timeTheme = React.useMemo(() => {
    const hours = currentTime.getHours();
    if (hours < 12) return { greeting: 'Good Morning', bg: 'bg-[#002147]', accent: 'text-blue-200' };
    if (hours < 17) return { greeting: 'Good Afternoon', bg: 'bg-[#002147]', accent: 'text-blue-100' };
    return { greeting: 'Good Evening', bg: 'bg-[#000814]', accent: 'text-slate-400' };
  }, [currentTime]);

  const availableSectionsForFilter = React.useMemo(() => {
    if (gradeFilter === 'all') return [];
    return SCHOOL_SECTIONS[gradeFilter] || [];
  }, [gradeFilter]);

  const handleGradeFilterChange = (val: string) => {
    setGradeFilter(val === 'all' ? 'all' : parseInt(val, 10));
    setSectionFilter('all');
  };

  const isDownloadAuthorized = React.useMemo(() => {
    return [Role.ADMINISTRATOR, Role.GUIDANCE, Role.CHAIRPERSON].includes(user.role);
  }, [user.role]);

  const handleDownloadArchive = async () => {
    if (!isDownloadAuthorized) return;
    setIsDownloading(true);
    try {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = 210;
        const pageHeight = 297;
        const margin = 15;
        const contentWidth = pageWidth - (margin * 2); // 180mm
        
        let currentPage = 1;
        
        const drawHeader = (pageNum: number) => {
            // Draw top headboard strip
            pdf.setFillColor(30, 64, 175); // Brand primary blue
            pdf.rect(0, 0, pageWidth, 8, 'F');
            
            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(14);
            pdf.setTextColor(30, 64, 175);
            pdf.text("PAULBA NATIONAL HIGH SCHOOL", margin, 20);
            
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(10);
            pdf.setTextColor(100, 116, 139);
            pdf.text("Conduct Records & Case History Report", margin, 26);
            pdf.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, margin, 31);
            
            const filtersText = `Filters Applied | School Year: ${syFilter === 'all' ? 'All' : syFilter}  |  Grade: ${gradeFilter === 'all' ? 'All' : `Grade ${gradeFilter}`}  |  Section: ${sectionFilter === 'all' ? 'All' : sectionFilter}`;
            pdf.setFontSize(9);
            pdf.setFont("helvetica", "italic");
            pdf.text(filtersText, margin, 36);
            
            pdf.setDrawColor(226, 232, 240);
            pdf.setLineWidth(0.5);
            pdf.line(margin, 40, pageWidth - margin, 40);
            
            // Footer
            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);
            pdf.setTextColor(148, 163, 184);
            pdf.text(`Page ${pageNum}`, pageWidth - margin - 15, pageHeight - 8);
            pdf.text("Confidential School Conduct Record - PaglaomPlus Guidance System", margin, pageHeight - 8);
        };
        
        drawHeader(currentPage);
        
        let y = 46; // Initial Y
        const casesToPrint = archiveFilteredCases;
        
        if (casesToPrint.length === 0) {
            pdf.setFont("helvetica", "italic");
            pdf.setFontSize(11);
            pdf.setTextColor(148, 163, 184);
            pdf.text("No records matching the current filters were found.", margin, y + 10);
        } else {
            for (let index = 0; index < casesToPrint.length; index++) {
                const c = casesToPrint[index];
                
                const descText = c.incidentDescription || 'No description provided.';
                const descLines = pdf.splitTextToSize(descText, contentWidth - 10);
                const descHeight = descLines.length * 5; 
                
                const intervText = c.intervention && c.intervention.length > 0 
                    ? c.intervention.join(', ') 
                    : 'None recorded';
                const intervLines = pdf.splitTextToSize(intervText, contentWidth - 10);
                const intervHeight = intervLines.length * 5;
                
                const penaltyText = c.penalty ? `Penalty: ${c.penalty}` : 'Penalty: None';
                const suspensionText = c.suspensionStartDate 
                    ? `Suspension: ${c.suspensionStartDate} to ${c.suspensionEndDate || 'Ongoing'}` 
                    : '';
                
                const baseInfoHeight = 55;
                const totalRequiredHeight = baseInfoHeight + descHeight + intervHeight + (suspensionText ? 10 : 5);
                
                // Page break check
                if (y + totalRequiredHeight > 275) {
                    pdf.addPage();
                    currentPage++;
                    drawHeader(currentPage);
                    y = 46;
                }
                
                // Draw rounded-like box
                pdf.setDrawColor(203, 213, 225);
                pdf.setFillColor(248, 250, 252);
                pdf.rect(margin, y, contentWidth, totalRequiredHeight - 5, 'FD');
                
                // Card header strip
                pdf.setFillColor(226, 232, 240);
                pdf.rect(margin, y, contentWidth, 7, 'F');
                
                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(10);
                pdf.setTextColor(30, 64, 175);
                pdf.text(`#${index + 1} - CASE REPORT: ${c.caseCode}`, margin + 4, y + 5);
                
                // Status Badge
                const isResolved = c.status === CaseStatus.RESOLVED;
                pdf.setFillColor(isResolved ? 220 : 254, isResolved ? 252 : 242, isResolved ? 231 : 242); 
                pdf.setDrawColor(isResolved ? 187 : 252, isResolved ? 247 : 165, isResolved ? 208 : 165); 
                pdf.rect(pageWidth - margin - 35, y + 1.5, 30, 4, 'FD');
                
                pdf.setFontSize(8);
                pdf.setFont("helvetica", "bold");
                pdf.setTextColor(isResolved ? 21 : 220, isResolved ? 128 : 38, isResolved ? 61 : 38); 
                pdf.text(c.status, pageWidth - margin - 20, y + 4.5, { align: 'center' });
                
                // Inner Grid details
                pdf.setTextColor(30, 41, 59);
                let topY = y + 12;
                
                // Column 1: Student Profile
                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(9);
                pdf.text("STUDENT PROFILE", margin + 4, topY);
                pdf.setFont("helvetica", "normal");
                pdf.text(`Name: ${c.studentName}`, margin + 4, topY + 5);
                pdf.text(`LRN: ${c.studentLRN}`, margin + 4, topY + 10);
                pdf.text(`Grade/Section: Grade ${c.gradeLevel} - ${c.section}`, margin + 4, topY + 15);
                pdf.text(`Age: ${c.studentAge || 'N/A'}`, margin + 4, topY + 20);
                
                // Column 2: Incident Metadata
                pdf.setFont("helvetica", "bold");
                pdf.text("INCIDENT METADATA", margin + (contentWidth / 2) + 2, topY);
                pdf.setFont("helvetica", "normal");
                pdf.text(`Violation: ${c.violationCode}`, margin + (contentWidth / 2) + 2, topY + 5);
                pdf.text(`Offense Type: ${c.offenseType}`, margin + (contentWidth / 2) + 2, topY + 10);
                pdf.text(`Incident Date: ${new Date(c.incidentDate).toLocaleDateString()}`, margin + (contentWidth / 2) + 2, topY + 15);
                pdf.text(`School Year: ${c.schoolYear || 'N/A'}`, margin + (contentWidth / 2) + 2, topY + 20);
                
                // Line separator
                pdf.setDrawColor(226, 232, 240);
                pdf.line(margin + 4, topY + 24, pageWidth - margin - 4, topY + 24);
                
                // Incident description text
                let textY = topY + 29;
                pdf.setFont("helvetica", "bold");
                pdf.text("INCIDENT DESCRIPTION:", margin + 4, textY);
                pdf.setFont("helvetica", "italic");
                pdf.setFontSize(8.5);
                pdf.setTextColor(71, 85, 105);
                
                descLines.forEach((line: string, lIdx: number) => {
                    pdf.text(line, margin + 4, textY + 4 + (lIdx * 4.5));
                });
                
                // Interventions text
                textY = textY + 4 + descHeight + 2;
                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(9);
                pdf.setTextColor(30, 41, 59);
                pdf.text("INTERVENTIONS & ACTION TAKEN:", margin + 4, textY);
                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(8.5);
                pdf.setTextColor(71, 85, 105);
                
                intervLines.forEach((line: string, lIdx: number) => {
                    pdf.text(line, margin + 4, textY + 4 + (lIdx * 4.5));
                });
                
                // Resolution detail summary 
                textY = textY + 4 + intervHeight + 2;
                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(9);
                pdf.setTextColor(30, 41, 59);
                pdf.text("RESOLUTION DETAILS:", margin + 4, textY);
                
                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(8.5);
                pdf.setTextColor(71, 85, 105);
                
                let resText = penaltyText;
                if (suspensionText) {
                    resText += `  |  ${suspensionText}`;
                }
                resText += `  |  Forwarded To: ${c.forwardedTo || 'N/A'}`;
                resText += `  |  Docs Submitted: ${c.interventionDocumentSubmitted ? 'Yes' : 'No'}`;
                pdf.text(resText, margin + 4, textY + 4);
                
                y += totalRequiredHeight;
            }
        }
        
        pdf.save(`PNHS-Conduct-Archive-Complete-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
        console.error("Archive PDF download failed", error);
    } finally {
        setIsDownloading(false);
    }
  };

  const handleViewCaseDetails = async (c: CaseReport) => {
    setSelectedCase(c);
    try {
        const history = await api.getStudentHistory(c.studentLRN, c.studentName);
        setSelectedCaseHistory(history.cases.sort((a, b) => new Date(b.incidentDate).getTime() - new Date(a.incidentDate).getTime()));
    } catch (e) {
        console.error("Error fetching history", e);
        setSelectedCaseHistory([]);
    }
  };

  const handleDownloadSingleDOCX = async () => {
    if (!selectedCase || !isDownloadAuthorized) return;
    setIsDownloadingSingle(true);

    try {
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        text: "Paulba National High School",
                        heading: HeadingLevel.HEADING_1,
                        alignment: AlignmentType.CENTER,
                    }),
                    new Paragraph({
                        text: "Guidance and Counseling Office",
                        heading: HeadingLevel.HEADING_3,
                        alignment: AlignmentType.CENTER,
                    }),
                    new Paragraph({
                        text: "OFFICIAL STUDENT CONDUCT RECORD",
                        heading: HeadingLevel.HEADING_2,
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 400, after: 400 },
                    }),

                    new Paragraph({
                        children: [
                            new TextRun({ text: `Student Name: `, bold: true }),
                            new TextRun(selectedCase.studentName),
                        ],
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: `Student LRN: `, bold: true }),
                            new TextRun(selectedCase.studentLRN),
                        ],
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: `Level & Section: `, bold: true }),
                            new TextRun(`Grade ${selectedCase.gradeLevel} - ${selectedCase.section}`),
                        ],
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: `Audit Code: `, bold: true }),
                            new TextRun(selectedCase.caseCode),
                        ],
                        spacing: { after: 300 }
                    }),

                    new Paragraph({
                        text: "INCIDENT DETAILS",
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 200, after: 100 }
                    }),

                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Violation Code", bold: true })] })] }),
                                    new TableCell({ children: [new Paragraph(selectedCase.violationCode)] }),
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Incident Date", bold: true })] })] }),
                                    new TableCell({ children: [new Paragraph(selectedCase.incidentDate)] }),
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Offense Type", bold: true })] })] }),
                                    new TableCell({ children: [new Paragraph(selectedCase.offenseType)] }),
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Status", bold: true })] })] }),
                                    new TableCell({ children: [new Paragraph(selectedCase.status)] }),
                                ]
                            }),
                        ]
                    }),

                    new Paragraph({
                        children: [
                            new TextRun({ text: "Incident Description:", bold: true }),
                        ],
                        spacing: { before: 200, after: 100 }
                    }),
                    new Paragraph({
                        text: selectedCase.incidentDescription,
                        spacing: { after: 200 }
                    }),

                    new Paragraph({
                        children: [
                            new TextRun({ text: "Interventions/Actions Taken:", bold: true }),
                        ],
                    }),
                    new Paragraph({
                        text: (selectedCase.intervention || []).join(", ") || "None recorded",
                        spacing: { after: 200 }
                    }),

                    new Paragraph({
                        children: [
                            new TextRun({ text: "Penalty:", bold: true }),
                        ],
                    }),
                    new Paragraph({
                        text: selectedCase.penalty || "N/A",
                        spacing: { after: 400 }
                    }),

                    new Paragraph({
                        text: "STUDENT OFFENSE HISTORY",
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 400, after: 100 }
                    }),

                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Date", bold: true })] })] }),
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Violation", bold: true })] })] }),
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Type", bold: true })] })] }),
                                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Description", bold: true })] })] }),
                                ]
                            }),
                            ...(selectedCaseHistory.length > 0 ? selectedCaseHistory.map(h => new TableRow({
                                children: [
                                    new TableCell({ children: [new Paragraph(h.incidentDate)] }),
                                    new TableCell({ children: [new Paragraph(h.violationCode)] }),
                                    new TableCell({ children: [new Paragraph(h.offenseType)] }),
                                    new TableCell({ children: [new Paragraph(h.incidentDescription)] }),
                                ]
                            })) : [new TableRow({
                                children: [
                                    new TableCell({ columnSpan: 4, children: [new Paragraph({ text: "No other records found.", alignment: AlignmentType.CENTER })] })
                                ]
                            })])
                        ]
                    }),

                    new Paragraph({
                        text: `\nGenerated by PaglaomPlus on ${new Date().toLocaleString()}`,
                        alignment: AlignmentType.RIGHT,
                        spacing: { before: 800 }
                    })
                ]
            }]
        });

        const blob = await Packer.toBlob(doc);
        FileSaver.saveAs(blob, `Record_${selectedCase.studentLRN}_${selectedCase.caseCode}.docx`);
    } catch (error) {
        console.error("DOCX generation failed", error);
    } finally {
        setIsDownloadingSingle(false);
    }
  };

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-slate-50"><Spinner /></div>;

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {isSidebarOpen && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-[#002147] via-[#1E3A8A] to-[#60A5FA] transform transition-transform duration-500 lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-8 text-center border-b border-white/10">
            <div className="flex flex-col items-center gap-2">
              <div className="p-1 bg-white rounded shadow-sm ring-2 ring-white/30">
                <img src={logoSrc} alt="Logo" className="w-12 h-12 rounded-sm object-cover" />
              </div>
              <div className="mt-2">
                <h2 className="text-lg font-bold text-white tracking-tight">PaglaomPlus</h2>
                <p className="text-[10px] font-black text-blue-100/80 uppercase tracking-widest">Guidance Ecosystem</p>
              </div>
            </div>
          </div>
          <nav className="flex-grow px-4 space-y-1 mt-6">
            {user.role !== Role.MONITOR && (
              <>
                <NavLink icon={<DashboardIcon className="w-5 h-5" />} label="Overview" active={activeTab === 'overview'} onClick={() => { setActiveTab('overview'); setIsSidebarOpen(false); }} />
                <NavLink icon={<CaseIcon className="w-5 h-5" />} label="Case Records" active={activeTab === 'cases'} onClick={() => { setActiveTab('cases'); setIsSidebarOpen(false); }} />
                <NavLink icon={<AnalyticsIcon className="w-5 h-5" />} label="Analytics" active={activeTab === 'analytics'} onClick={() => { setActiveTab('analytics'); setIsSidebarOpen(false); }} />
                <NavLink icon={<AwardIcon className="w-5 h-5" />} label="Stewardship" active={activeTab === 'stewardship'} onClick={() => { setActiveTab('stewardship'); setIsSidebarOpen(false); }} />
                <NavLink icon={<ClockIcon className="w-5 h-5" />} label="Absences Log" active={activeTab === 'attendance'} onClick={() => { setActiveTab('attendance'); setIsSidebarOpen(false); }} />
              </>
            )}
            {user.role === Role.MONITOR && (
                <NavLink icon={<ClockIcon className="w-5 h-5" />} label="Daily Monitor" active={activeTab === 'attendance'} onClick={() => { setActiveTab('attendance'); setIsSidebarOpen(false); }} />
            )}
            <NavLink icon={<BookIcon className="w-5 h-5" />} label="Handbook" active={activeTab === 'handbook'} onClick={() => { setActiveTab('handbook'); setIsSidebarOpen(false); }} />
          </nav>
          <div className="p-6 mt-auto">
            <button onClick={onLogout} className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded text-blue-100/60 hover:bg-white/10 hover:text-white font-bold transition-all text-xs border border-white/5">
              <LogoutIcon className="w-5 h-5" /><span>Log Out</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-grow flex flex-col min-w-0">
        <header className="h-16 bg-gradient-to-r from-[#002147] via-[#1E3A8A] to-[#60A5FA] border-b border-white/10 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-30 shadow-xl">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 hover:bg-white/20 rounded text-white transition-colors">
              <MenuIcon className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-blue-200 animate-pulse hidden sm:block"></div>
                <h1 className="text-[10px] sm:text-[11px] font-black text-blue-50/90 uppercase tracking-[0.2em]">{activeTab}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-6">
             <div className="hidden md:flex flex-col items-end border-r border-white/20 pr-6 mr-1">
                <span className="text-[10px] font-black text-blue-100/60 uppercase tracking-widest leading-none mb-1">Local Time</span>
                <span className="text-[16px] font-bold text-white">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
             </div>
             <div className="flex items-center">
                <NotificationBell user={user} />
             </div>
             <div className="flex items-center gap-3 border-l border-white/20 pl-4 sm:pl-6">
                <div className="text-right hidden sm:block">
                    <p className="text-[14px] font-bold text-white leading-none">{user.name}</p>
                    <p className="text-[10px] font-medium text-brand-accent uppercase tracking-tight">{user.role}</p>
                </div>
                <div className="h-9 w-9 sm:h-11 sm:w-11 rounded bg-white/20 flex items-center justify-center font-bold shadow-sm ring-2 ring-white/30 backdrop-blur-md">
                    <UserIcon className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
                </div>
             </div>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-[1400px] mx-auto w-full flex-grow">
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in flex flex-col items-center">
              <div className={`rounded-sm p-6 sm:p-10 text-white shadow-md ${timeTheme.bg} relative overflow-hidden transition-all duration-500 w-full max-w-4xl border border-slate-700/30`}>
                <div className="absolute top-0 right-0 -mr-24 -mt-24 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl opacity-10"></div>
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center">
                    <div className="lg:col-span-7 space-y-4 sm:space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 rounded-sm text-[9px] font-black uppercase tracking-[0.2em] border border-blue-400/20">
                           <RefreshCwIcon className="w-3.5 h-3.5 text-blue-400" /><span>System Active</span>
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-3xl font-bold tracking-tight mb-2">{timeTheme.greeting}, {user.name.split(' ')[0]}</h2>
                            <p className={`text-[12px] sm:text-[13px] ${timeTheme.accent} font-medium max-w-lg opacity-90`}>Access guidance logs and behavioral records below.</p>
                        </div>
                    </div>
                    <div className="lg:col-span-5 flex flex-col justify-center"><GuidanceTip /></div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 w-full max-w-4xl">
                {[
                  { label: 'Cumulative Logs', value: baseFilteredCases.length, color: 'blue', icon: <CaseIcon className="w-4 h-4"/> },
                  { label: 'Open Incidents', value: baseFilteredCases.filter(c => c.status === CaseStatus.OPEN).length, color: 'rose', icon: <AlertTriangleIcon className="w-4 h-4"/> },
                  { label: 'Resolved Concerns', value: baseFilteredCases.filter(c => c.status === CaseStatus.RESOLVED).length, color: 'emerald', icon: <CheckCircleIcon className="w-4 h-4"/> }
                ].map((stat) => (
                  <div key={stat.label} className="bg-white p-4 sm:p-5 rounded-sm border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-sm bg-${stat.color}-50 text-${stat.color}-600 flex items-center justify-center flex-shrink-0`}>{stat.icon}</div>
                    <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                        <p className="text-lg sm:text-xl font-black text-slate-800 leading-tight">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <section className="space-y-4 pt-2 w-full max-w-4xl">
                <div className="flex items-center justify-between px-1">
                  <div className="space-y-1">
                    <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                      <RefreshCwIcon className="w-3 h-3 text-brand-primary" /> Incident Stream
                    </h3>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Recent behavioral activity threaded by learner</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setActiveTab('cases')} className="text-[10px] font-bold text-slate-400 uppercase hover:underline">View Full Archive &rarr;</button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {threadedIncidents.length > 0 ? (
                    threadedIncidents.map(thread => (
                      <div key={thread[0].studentLRN} className="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-sm hover:shadow-md transition-all">
                        <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary">
                              <UsersIcon className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <p className="text-[11px] font-black text-slate-800">{thread[0].studentName}</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase">Grade {thread[0].gradeLevel} - {thread[0].section}</p>
                            </div>
                          </div>
                          <span className="text-[9px] font-black text-brand-secondary bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                            {thread.length} Incident{thread.length > 1 ? 's' : ''}
                          </span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {thread.map((c, cIdx) => (
                            <div 
                              key={`${c.caseCode}-${cIdx}`} 
                              onClick={() => handleViewCaseDetails(c)}
                              className="p-3 hover:bg-slate-50 transition-colors cursor-pointer group"
                            >
                              <div className="flex justify-between items-start mb-1">
                                <div className="flex items-center gap-2">
                                  <span className={`w-1.5 h-1.5 rounded-full ${c.offenseType === OffenseType.GRAVE ? 'bg-rose-500' : c.offenseType === OffenseType.LESS_GRAVE ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                                  <span className="text-[10px] font-black text-slate-700 uppercase">{c.violationCode}</span>
                                </div>
                                <span className="text-[9px] font-mono text-slate-400">{new Date(c.dateReported).toLocaleDateString()}</span>
                              </div>
                              <p className="text-[11px] text-slate-600 line-clamp-1 italic group-hover:text-slate-900 transition-colors">"{c.incidentDescription}"</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-white border border-dashed border-slate-200 rounded-sm p-8 text-center">
                      <p className="text-xs text-slate-400 font-bold italic">No recent incidents to display</p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'attendance' && <AttendanceDashboard user={user} />}

          {activeTab === 'stewardship' && (
            <div className="space-y-6 sm:space-y-10 animate-fade-in max-w-4xl mx-auto py-2 sm:py-4">
              <div className="text-center space-y-3 sm:space-y-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Stewardship Identity Profile</h2>
                <p className="text-slate-500 text-sm max-w-xl mx-auto leading-relaxed">Your official digital card representing personal behavioral standing.</p>
              </div>
              <StewardshipIDCard user={user} record={performance} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mt-8 sm:mt-12">
                  <div className="bg-white p-6 sm:p-8 rounded-sm border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-6 border-b pb-4">Stewardship Tiers</h3>
                    <div className="space-y-4 sm:space-y-5">
                        {[{ name: 'Gold Steward', attendance: '187+', color: 'amber' }, { name: 'Silver Steward', attendance: '150+', color: 'slate' }, { name: 'Bronze Steward', attendance: '100+', color: 'orange' }].map(t => (
                            <div key={t.name} className="flex items-center justify-between text-sm font-bold"><span className="text-slate-700">{t.name}</span><span className={`px-4 py-1 bg-${t.color}-50 text-${t.color}-700 rounded text-xs`}>{t.attendance} Attendance</span></div>
                        ))}
                    </div>
                  </div>
                  <div className="bg-white p-6 sm:p-8 rounded-sm border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-6 border-b pb-4">Growth Factors</h3>
                    <div className="space-y-4 text-sm text-slate-600 font-medium leading-relaxed">
                        <div className="flex gap-4"><span className="text-brand-primary font-black">+10</span><p>For consistent 100% weekly attendance streaks.</p></div>
                        <div className="flex gap-4"><span className="text-emerald-500 font-black">+25</span><p>For completion of designated restoration tasks.</p></div>
                    </div>
                  </div>
              </div>
            </div>
          )}

          {activeTab === 'cases' && (
            <div className="space-y-6 sm:space-y-10 animate-fade-in py-2 sm:py-4 max-w-5xl mx-auto">
               <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6 border-slate-200">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Conduct Records Archive</h2>
                    <p className="text-[10px] sm:text-xs text-slate-400 font-black uppercase mt-1 tracking-widest">Paulba NHS Guidance Office Violation Log</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex flex-col gap-1 min-w-[120px] flex-grow sm:flex-grow-0">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">School Year</label>
                    <select 
                      value={syFilter} 
                      onChange={(e) => setSyFilter(e.target.value)}
                      className="bg-white border border-slate-300 rounded-sm px-3 py-1.5 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none transition-all w-full"
                    >
                      <option value="all">All Years</option>
                      {availableSchoolYears.map(sy => <option key={sy} value={sy}>S.Y. {sy}</option>)}
                    </select>
                  </div>
                  {(user.role === Role.ADMINISTRATOR || user.role === Role.GUIDANCE) && (
                    <>
                      <div className="flex flex-col gap-1 min-w-[100px] flex-grow sm:flex-grow-0">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Grade</label>
                        <select 
                          value={gradeFilter} 
                          onChange={(e) => handleGradeFilterChange(e.target.value)}
                          className="bg-white border border-slate-300 rounded-sm px-3 py-1.5 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none transition-all w-full"
                        >
                          <option value="all">All Grades</option>
                          {[7, 8, 9, 10, 11, 12].map(g => <option key={g} value={g}>Grade {g}</option>)}
                        </select>
                      </div>
                      <div className="flex flex-col gap-1 min-w-[120px] flex-grow sm:flex-grow-0">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Section</label>
                        <select 
                          value={sectionFilter} 
                          onChange={(e) => setSectionFilter(e.target.value)}
                          disabled={gradeFilter === 'all'}
                          className="bg-white border border-slate-300 rounded-sm px-3 py-1.5 text-xs font-bold focus:ring-1 focus:ring-brand-primary outline-none transition-all disabled:opacity-50 disabled:bg-slate-50 w-full"
                        >
                          <option value="all">All Sections</option>
                          {availableSectionsForFilter.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </>
                  )}
                  <div className="flex gap-2 w-full sm:w-auto items-end">
                    {isDownloadAuthorized && (
                        <button 
                            onClick={handleDownloadArchive}
                            disabled={isDownloading}
                            className="flex-1 sm:flex-none bg-slate-100 text-slate-700 px-4 py-2 rounded-sm font-black shadow-sm hover:bg-slate-200 transition-all text-[11px] sm:text-sm flex items-center justify-center gap-2 border border-slate-300 disabled:opacity-50"
                        >
                            {isDownloading ? <RefreshCwIcon className="w-4 h-4 animate-spin" /> : <DownloadIcon className="w-4 h-4" />}
                            <span className="hidden sm:inline">DOWNLOAD ARCHIVE PDF</span>
                            <span className="sm:hidden">ARCHIVE</span>
                        </button>
                    )}
                  </div>
                </div>
              </div>

              <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-brand-accent rounded-full"></div>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                      {gradeFilter !== 'all' ? `Records for Grade ${gradeFilter}` : 'Recent Case Records'}
                    </h3>
                </div>
                <div ref={archiveTableRef} className="overflow-hidden">
                  <CasesTable cases={archiveFilteredCases} onViewDetails={(c) => handleViewCaseDetails(c)} showNumbering={true} />
                </div>
              </section>
            </div>
          )}

          {activeTab === 'analytics' && <AnalyticsView cases={cases} students={students} user={user} isAuthorized={isDownloadAuthorized} />}
          {activeTab === 'handbook' && <StudentHandbookView isAuthorized={isDownloadAuthorized} />}
        </main>
      </div>

      <ReportCaseModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} currentUser={user} onSuccess={fetchDashboardData} />
      
      {user.role !== Role.STUDENT && (
        <button 
          onClick={() => setIsReportModalOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center justify-center bg-brand-primary text-white w-12 h-12 sm:w-14 sm:h-14 rounded-full font-black shadow-2xl hover:bg-blue-800 transition-all active:scale-95 group"
          title="Add New Case Report"
        >
          <PlusIcon className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
        </button>
      )}
      
      <Modal isOpen={!!selectedCase} onClose={() => { setSelectedCase(null); setSelectedCaseHistory([]); }} title="Detailed Record Audit" size="xl">
        {selectedCase && (
          <div className="space-y-6 sm:space-y-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 sm:pb-6 gap-3 sm:gap-0">
               <div>
                 <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Audit Code</p>
                 <h4 className="text-xl sm:text-2xl font-black text-brand-primary tracking-tighter">{selectedCase.caseCode}</h4>
               </div>
               <span className={`px-4 py-1.5 rounded text-[9px] sm:text-[10px] font-black uppercase tracking-widest border-2 ${selectedCase.status === CaseStatus.OPEN ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-600 border-green-100'}`}>
                 {selectedCase.status}
               </span>
            </div>
            
            <div className="p-0 sm:p-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 text-sm font-medium mb-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1 sm:mb-2">Subject Learner</p>
                      <p className="font-black text-slate-800 text-sm sm:text-base">{selectedCase.studentName}</p>
                      <p className="text-[11px] text-slate-500 font-mono tracking-tight">{selectedCase.studentLRN}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1 sm:mb-2">Incident Reference</p>
                      <p className="font-black text-slate-800 text-sm sm:text-base">{selectedCase.incidentReference}</p>
                      <p className="text-[11px] text-slate-500 uppercase tracking-tighter font-bold">Logged: {new Date(selectedCase.dateReported).toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="bg-slate-50 p-4 sm:p-6 rounded-sm border border-slate-200 shadow-inner mb-6">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Violation Context</p>
                    <p className="text-xs sm:text-sm font-black text-slate-900 mb-3 leading-snug">{selectedCase.violationCode}</p>
                    <div className="border-l-4 border-brand-primary pl-4">
                      <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">"{selectedCase.incidentDescription}"</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div className="p-3 border border-slate-100 rounded-sm bg-slate-50/30">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Offense Level</p>
                            <p className="text-xs font-bold text-slate-700">{selectedCase.offenseType}</p>
                        </div>
                        <div className="p-3 border border-slate-100 rounded-sm bg-slate-50/30">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Classroom Origin</p>
                            <p className="text-xs font-bold text-slate-700">G{selectedCase.gradeLevel} - {selectedCase.section}</p>
                        </div>
                    </div>
                    {selectedCase.intervention && selectedCase.intervention.length > 0 && (
                        <div className="p-3 border border-slate-100 rounded-sm">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Interventions Implemented</p>
                            <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                {selectedCase.intervention.map((int, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-brand-primary/5 text-brand-primary text-[10px] font-bold rounded-sm border border-brand-primary/10">{int}</span>
                                ))}
                            </div>
                        </div>
                    )}
                    {selectedCase.penalty && (
                        <div className="p-3 border border-orange-100 bg-orange-50/50 rounded-sm">
                            <p className="text-[10px] font-black text-orange-400 uppercase mb-1">Assigned Penalty</p>
                            <p className="text-xs font-black text-orange-700">{selectedCase.penalty}</p>
                        </div>
                    )}

                    <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-3 flex items-center gap-2">
                           <HistoryIcon className="w-3.5 h-3.5 text-brand-secondary" /> Behavioral Track Record ({selectedCaseHistory.length})
                        </p>
                        <div className="max-h-[180px] overflow-y-auto space-y-2.5 pr-2 custom-scrollbar">
                            {selectedCaseHistory.length > 0 ? selectedCaseHistory.map((h, hIdx) => (
                                <div key={`${h.caseCode}-${hIdx}`} className={`p-3 rounded-sm border-l-2 text-[11px] sm:text-xs transition-colors ${h.caseCode === selectedCase.caseCode ? 'bg-blue-50/80 border-brand-primary' : 'bg-slate-50 border-slate-200'}`}>
                                    <div className="flex justify-between font-bold text-slate-700 mb-1">
                                        <span className="truncate pr-4">{h.violationCode}</span>
                                        <span className="text-[9px] opacity-60 flex-shrink-0">{h.incidentDate}</span>
                                    </div>
                                    <p className="line-clamp-2 text-slate-500 italic opacity-80 leading-snug">"{h.incidentDescription}"</p>
                                </div>
                            )) : (
                                <p className="text-[11px] text-slate-400 italic py-4 text-center">No previous entries found in global records.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center pt-2 border-t border-slate-100 gap-3">
                {isDownloadAuthorized ? (
                    <button 
                        onClick={handleDownloadSingleDOCX} 
                        disabled={isDownloadingSingle}
                        className="w-full sm:flex-1 px-4 py-3 bg-white border border-slate-300 text-slate-700 rounded-sm font-black hover:bg-slate-50 transition-all text-[11px] uppercase tracking-widest shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isDownloadingSingle ? <RefreshCwIcon className="w-4 h-4 animate-spin" /> : <DownloadIcon className="w-4 h-4" />}
                        {isDownloadingSingle ? "Preparing DOCX..." : "Download Record DOCX"}
                    </button>
                ) : <div className="hidden sm:block sm:flex-1"></div>}
                <button onClick={() => { setSelectedCase(null); setSelectedCaseHistory([]); }} className="w-full sm:w-auto px-10 py-3 bg-slate-900 text-white rounded-sm font-black hover:bg-black transition-all text-[11px] uppercase tracking-widest shadow-md">Close Audit</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

const AnalyticsView = ({ cases, students, user, isAuthorized }: { cases: CaseReport[], students: StudentProfile[], user: User, isAuthorized: boolean }) => {
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [attendanceStats, setAttendanceStats] = useState<any[]>([]);
  const analyticsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAttendanceData = async () => {
        const data = await api.getAttendance();
        const counts = data.reduce((acc, r) => {
            acc[r.status] = (acc[r.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        setAttendanceStats(Object.entries(counts).map(([name, value]) => ({ name, value })));
    };
    fetchAttendanceData();
  }, []);

  const targetGrade = React.useMemo(() => {
    if (user.role === Role.ADMINISTRATOR || user.role === Role.GUIDANCE) return null;
    if (user.assignedGradeLevel) return user.assignedGradeLevel;
    if (user.role === Role.TEACHER && user.assignedSections?.length) {
        const inferredGrade = parseInt(user.assignedSections[0].split('-')[0], 10);
        return isNaN(inferredGrade) ? null : inferredGrade;
    }
    return null;
  }, [user]);

  const casesToAnalyze = React.useMemo(() => {
    if (targetGrade === null) return cases;
    return cases.filter(c => Number(c.gradeLevel) === targetGrade);
  }, [cases, targetGrade]);

  const statusData = React.useMemo(() => {
    const counts = casesToAnalyze.reduce((acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [casesToAnalyze]);

  const normalizeForMatch = (name: string) => {
    if (!name) return "";
    return name.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(t => t.length > 1).sort().join('|');
  };

  const sexGradeData = React.useMemo(() => {
    const gradesToShow = targetGrade !== null ? [targetGrade] : [7, 8, 9, 10, 11, 12];
    const profileLookup = new Map();
    students.forEach(s => {
        const sex = String(s.sex || '').toLowerCase().trim();
        if (s.lrn) profileLookup.set(String(s.lrn).trim(), sex);
        const fuzzyName = normalizeForMatch(s.name);
        if (fuzzyName) profileLookup.set(fuzzyName, sex);
    });

    return gradesToShow.map(g => {
        const gradeCases = casesToAnalyze.filter(c => Number(c.gradeLevel) === g);
        let maleCount = 0;
        let femaleCount = 0;
        gradeCases.forEach(c => {
            const sex = profileLookup.get(String(c.studentLRN).trim()) || profileLookup.get(normalizeForMatch(c.studentName)) || String(c.studentSex || '').toLowerCase().trim();
            if (sex === 'male') maleCount++;
            else if (sex === 'female') femaleCount++;
        });
        return { name: `G${g}`, Male: maleCount, Female: femaleCount };
    });
  }, [casesToAnalyze, students, targetGrade]);

  const topOffensesData = React.useMemo(() => {
    const counts = casesToAnalyze.reduce((acc, c) => {
        const code = c.violationCode;
        acc[code] = (acc[code] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
        .sort((a, b) => (b[1] as number) - (a[1] as number))
        .slice(0, 5)
        .map(([code, value]) => {
            const violation = MOCK_VIOLATIONS.find(v => v.code === code);
            return { name: code, fullName: violation ? `${code}: ${violation.name}` : code, value };
        });
  }, [casesToAnalyze]);

  const offenseTypeTotalData = React.useMemo(() => {
      const counts = casesToAnalyze.reduce((acc, c) => {
          acc[c.offenseType] = (acc[c.offenseType] || 0) + 1;
          return acc;
      }, {} as Record<string, number>);
      
      return [
          { name: 'Minor', value: counts[OffenseType.MINOR] || 0, color: '#10B981' },
          { name: 'Less Grave', value: counts[OffenseType.LESS_GRAVE] || 0, color: '#F59E0B' },
          { name: 'Grave', value: counts[OffenseType.GRAVE] || 0, color: '#EF4444' }
      ];
  }, [casesToAnalyze]);

  const addressFrequencyData = React.useMemo(() => {
    const counts = casesToAnalyze.reduce((acc, c) => {
        const address = c.studentAddress || 'Unknown';
        acc[address] = (acc[address] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
        .sort((a, b) => (b[1] as number) - (a[1] as number))
        .slice(0, 10)
        .map(([address, value]) => ({ name: address, value }));
  }, [casesToAnalyze]);

  const interventionFrequencyData = React.useMemo(() => {
    const counts = casesToAnalyze.reduce((acc, c) => {
        if (c.intervention && Array.isArray(c.intervention)) {
            c.intervention.forEach(int => {
                acc[int] = (acc[int] || 0) + 1;
            });
        }
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
        .sort((a, b) => (b[1] as number) - (a[1] as number))
        .map(([name, value]) => ({ name, value }));
  }, [casesToAnalyze]);

  const casesByGradeData = React.useMemo(() => {
    const grades = [7, 8, 9, 10, 11, 12];
    return grades.map(g => ({
      name: `G${g}`,
      value: cases.filter(c => Number(c.gradeLevel) === g).length
    }));
  }, [cases]);

  const shsOffenseData = React.useMemo(() => {
    const shsCases = cases.filter(c => Number(c.gradeLevel) === 11 || Number(c.gradeLevel) === 12);
    const counts = shsCases.reduce((acc, c) => {
        acc[c.offenseType] = (acc[c.offenseType] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    
    return [
        { name: 'Minor', value: counts[OffenseType.MINOR] || 0, color: '#10B981' },
        { name: 'Less Grave', value: counts[OffenseType.LESS_GRAVE] || 0, color: '#F59E0B' },
        { name: 'Grave', value: counts[OffenseType.GRAVE] || 0, color: '#EF4444' }
    ];
  }, [cases]);

  const availableGrades = React.useMemo(() => {
    if (user.role === Role.ADMINISTRATOR || user.role === Role.GUIDANCE) return [7, 8, 9, 10, 11, 12];
    if (user.assignedGradeLevel) return [user.assignedGradeLevel];
    if (user.role === Role.TEACHER && user.assignedSections?.length) {
        const inferredGrade = parseInt(user.assignedSections[0].split('-')[0], 10);
        return isNaN(inferredGrade) ? [7, 8, 9, 10, 11, 12] : [inferredGrade];
    }
    return [7, 8, 9, 10, 11, 12];
  }, [user]);

  const [activeSectionGrade, setActiveSectionGrade] = useState<number>(availableGrades[0]);

  useEffect(() => {
    if (!availableGrades.includes(activeSectionGrade)) {
      setActiveSectionGrade(availableGrades[0]);
    }
  }, [availableGrades, activeSectionGrade]);

  const sectionOffensesData = React.useMemo(() => {
    const sections = SCHOOL_SECTIONS[activeSectionGrade] || [];
    return sections.map(section => {
      const sectionCases = cases.filter(c => Number(c.gradeLevel) === activeSectionGrade && c.section === section);
      const counts = sectionCases.reduce((acc, c) => {
        const type = c.offenseType;
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      return {
        section,
        Minor: counts[OffenseType.MINOR] || 0,
        'Less Grave': counts[OffenseType.LESS_GRAVE] || 0,
        Grave: counts[OffenseType.GRAVE] || 0,
        total: sectionCases.length
      };
    });
  }, [cases, activeSectionGrade]);

  const top5ByGradeData = React.useMemo(() => {
    const grades = [7, 8, 9, 10, 11, 12];
    const allTopViolations = new Set<string>();
    
    const data = grades.map(g => {
      const gradeCases = cases.filter(c => Number(c.gradeLevel) === g);
      const counts = gradeCases.reduce((acc, c) => {
        const code = c.violationCode;
        acc[code] = (acc[code] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const top5 = Object.entries(counts)
        .sort((a, b) => (b[1] as number) - (a[1] as number))
        .slice(0, 5);
        
      const entry: any = { name: `G${g}` };
      top5.forEach(([code, value]) => {
        entry[code] = value;
        allTopViolations.add(code);
      });
      return entry;
    });
    
    return { data, violations: Array.from(allTopViolations) };
  }, [cases]);

  const COLORS = ['#1E40AF', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16', '#F43F5E', '#6366F1'];

  const handleDownloadPDF = async () => {
    if (!analyticsRef.current || !isAuthorized) return;
    setDownloadingPDF(true);
    try {
        const canvas = await html2canvas(analyticsRef.current, { scale: 2, useCORS: true, backgroundColor: '#f8fafc', logging: false });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgWidth = 210;
        const pageHeight = 297;
        // Fix: Explicitly cast canvas dimensions to Number to avoid type errors in arithmetic operations
        const imgHeight = (Number(canvas.height) * imgWidth) / Number(canvas.width);
        
        let heightLeft = imgHeight;
        let position = 0;
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }
        pdf.save(`PNHS-Conduct-Analytics-${targetGrade ? `G${targetGrade}` : 'Global'}.pdf`);
    } catch (error) {
        console.error("PDF generation failed", error);
    } finally {
        setDownloadingPDF(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in flex flex-col items-center w-full">
      <div className="flex flex-col sm:flex-row justify-between items-center w-full max-w-4xl px-2 gap-4">
          <div className="flex items-center gap-3">
              <AnalyticsIcon className="w-5 h-5 text-brand-primary" />
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">Analytical Insights</h2>
          </div>
          {isAuthorized && (
            <button 
              onClick={handleDownloadPDF} 
              disabled={downloadingPDF} 
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-brand-primary text-white px-4 py-2 rounded-sm text-[11px] font-black uppercase tracking-widest hover:bg-blue-800 transition-all shadow-md disabled:opacity-50"
            >
              {downloadingPDF ? <RefreshCwIcon className="w-3.5 h-3.5 animate-spin" /> : <DownloadIcon className="w-4 h-4" />}
              <span>{downloadingPDF ? 'Generating...' : 'Download PDF Report'}</span>
            </button>
          )}
      </div>

      <div ref={analyticsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full max-w-4xl p-2 sm:p-4 bg-slate-50">
        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-1">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Attendance Log Overview</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={9} fontWeight="bold" />
                <YAxis fontSize={8} fontWeight="bold" />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {attendanceStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={
                            entry.name === 'Present' ? '#10B981' : 
                            entry.name === 'Absent' ? '#EF4444' : 
                            entry.name === 'Late' ? '#F59E0B' : '#8B5CF6'
                        } />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Violation Classification</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={offenseTypeTotalData} innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                  {offenseTypeTotalData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Case Audit Progress</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                  {statusData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-1">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Sex Distribution</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sexGradeData}>
                <XAxis dataKey="name" fontSize={8} fontWeight="bold" />
                <YAxis fontSize={8} fontWeight="bold" />
                <Tooltip />
                <Bar dataKey="Male" fill="#1E40AF" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Female" fill="#EC4899" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-1">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Cases by Grade Level</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={casesByGradeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={8} fontWeight="bold" />
                <YAxis fontSize={8} fontWeight="bold" />
                <Tooltip />
                <Bar dataKey="value" name="Total Cases" fill="#1E40AF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-1">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Senior High (G11-12) Offenses</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={shsOffenseData} innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                  {shsOffenseData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-1">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Interventions Given</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={interventionFrequencyData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" fontSize={8} fontWeight="bold" />
                <YAxis dataKey="name" type="category" fontSize={8} fontWeight="bold" width={100} />
                <Tooltip />
                <Bar dataKey="value" name="Count" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-2">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Top 5 Frequent Violations</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topOffensesData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" fontSize={8} fontWeight="bold" />
                <YAxis dataKey="name" type="category" fontSize={9} fontWeight="bold" width={80} />
                <Tooltip />
                <Bar dataKey="value" name="Frequency" fill="#EF4444" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-3">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div className="space-y-1">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Section-Level Violation Breakdown</h3>
              <p className="text-[10px] text-slate-400 font-bold italic">Comparative analysis of offenses per section for Grade {activeSectionGrade}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableGrades.map(g => (
                <button 
                  key={g} 
                  onClick={() => setActiveSectionGrade(g)}
                  className={`px-3 py-1 rounded-sm text-[9px] font-black transition-all border ${activeSectionGrade === g ? 'bg-brand-primary text-white border-brand-primary' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                >
                  GRADE {g}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectionOffensesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="section" fontSize={10} fontWeight="bold" />
                <YAxis fontSize={10} fontWeight="bold" />
                <Tooltip 
                  contentStyle={{ borderRadius: '4px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingBottom: '20px' }} />
                <Bar dataKey="Minor" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Less Grave" stackId="a" fill="#F59E0B" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Grave" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {sectionOffensesData.map(s => (
              <div key={s.section} className="bg-slate-50 p-3 rounded-sm border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase truncate">{s.section}</p>
                <p className="text-sm font-black text-slate-800">{s.total} <span className="text-[10px] font-bold text-slate-400">Cases</span></p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-3">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Top 5 Frequent Violations per Grade Level</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top5ByGradeData.data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} fontWeight="bold" />
                <YAxis fontSize={9} fontWeight="bold" />
                <Tooltip 
                  contentStyle={{ borderRadius: '4px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value, name) => {
                    const violation = MOCK_VIOLATIONS.find(v => v.code === name);
                    return [value, violation ? `${name}: ${violation.name}` : name];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '9px', paddingTop: '20px' }} />
                {top5ByGradeData.violations.map((v, i) => (
                  <Bar key={v} dataKey={v} stackId="a" fill={COLORS[i % COLORS.length]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-sm border border-slate-200 shadow-sm lg:col-span-3">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-500">Geographical Distribution (Top 10 Addresses)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={addressFrequencyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={8} fontWeight="bold" interval={0} angle={-15} textAnchor="end" height={60} />
                <YAxis fontSize={8} fontWeight="bold" />
                <Tooltip />
                <Bar dataKey="value" name="Cases" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;