
import React from 'react';

const iconProps = {
  className: "w-5 h-5 inline-block",
  strokeWidth: "2",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
};

export const DashboardIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
export const CaseIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>;
export const AnalyticsIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M3 3v18h18"></path><path d="M18.7 8a6 6 0 0 0-6 6h6"></path><path d="M12.7 14a6 6 0 0 1-6 6v-6"></path></svg>;
export const UsersIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
export const UserIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
export const LogoutIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
export const PlusIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className} strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
export const BellIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
export const CheckCircleIcon = ({ className = "w-6 h-6 text-green-500", strokeWidth = "2" }) => <svg {...iconProps} className={className} strokeWidth={strokeWidth}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
export const XCircleIcon = ({ className = "w-5 h-5 text-red-500" }) => <svg {...iconProps} className={className}><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>;
export const BookIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>;
export const DownloadIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>;
export const UploadIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>;
export const PaperclipIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>;
export const EyeIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>;
export const EyeOffIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07L3 3"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>;
export const EditIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
export const AlertTriangleIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? "w-4 h-4 inline-block"}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>;
export const ChevronRightIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><polyline points="9 18 15 12 9 6"></polyline></svg>;
export const ChevronLeftIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><polyline points="15 18 9 12 15 6"></polyline></svg>;
export const CalendarIcon = ({className = "w-5 h-5"}) => <svg {...iconProps} className={className}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;
export const ClockIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
export const InfoIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>;
export const MenuIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>;
export const XIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
export const AwardIcon = ({className = "w-5 h-5"}) => <svg {...iconProps} className={className}><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 22 12 17 17 22 15.79 13.88"></polyline></svg>;
export const FlameIcon = ({className = "w-5 h-5"}) => <svg {...iconProps} className={className}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>;
export const HistoryIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>;

export const SealCheckIcon = ({ className, title }: { className?: string; title?: string }) => (
  <svg {...iconProps} className={className ?? iconProps.className} strokeWidth="1.5">
    {title && <title>{title}</title>}
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
    <path d="m9 12 2 2 4-4"></path>
  </svg>
);

export const GridIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
export const TableIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>;

export const GoldMedalIcon = ({className = "w-12 h-12"}) => (
<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <path d="M5 2L18 10L31 2V13L18 20L5 13V2Z" fill="#DC2626"/>
  <path d="M5 2H18V20L5 13V2Z" fill="#2563EB"/>
  <circle cx="18" cy="25" r="10" fill="url(#gold-grad-icon)" stroke="#F59E0B" strokeWidth="1.5"/>
  <path d="M18 20.5L19.796 24.196L23.902 24.782L20.951 27.648L21.644 31.804L18 29.852L14.356 31.804L15.049 27.648L12.098 24.782L16.204 24.196L18 20.5Z" fill="#FFFBEB"/>
  <defs>
    <linearGradient id="gold-grad-icon" x1="18" y1="15" x2="18" y2="35" gradientUnits="userSpaceOnUse">
      <stop stopColor="#FDE047"/>
      <stop offset="1" stopColor="#F59E0B"/>
    </linearGradient>
  </defs>
</svg>
);

export const SilverMedalIcon = ({className = "w-12 h-12"}) => (
<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <path d="M5 2L18 10L31 2V13L18 20L5 13V2Z" fill="#3B82F6"/>
  <path d="M5 2H18V20L5 13V2Z" fill="#1E40AF"/>
  <circle cx="18" cy="25" r="10" fill="url(#silver-grad-icon)" stroke="#9CA3AF" strokeWidth="1.5"/>
  <path d="M18 20.5L19.796 24.196L23.902 24.782L20.951 27.648L21.644 31.804L18 29.852L14.356 31.804L15.049 27.648L12.098 24.782L16.204 24.196L18 20.5Z" fill="#F8FAFC"/>
  <defs>
    <linearGradient id="silver-grad-icon" x1="18" y1="15" x2="18" y2="35" gradientUnits="userSpaceOnUse">
      <stop stopColor="#F1F5F9"/>
      <stop offset="1" stopColor="#9CA3AF"/>
    </linearGradient>
  </defs>
</svg>
);

export const BronzeMedalIcon = ({className = "w-12 h-12"}) => (
<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
  <path d="M5 2L18 10L31 2V13L18 20L5 13V2Z" fill="#16A34A"/>
  <path d="M5 2H18V20L5 13V2Z" fill="#15803D"/>
  <circle cx="18" cy="25" r="10" fill="url(#bronze-grad-icon)" stroke="#A16207" strokeWidth="1.5"/>
  <path d="M18 20.5L19.796 24.196L23.902 24.782L20.951 27.648L21.644 31.804L18 29.852L14.356 31.804L15.049 27.648L12.098 24.782L16.204 24.196L18 20.5Z" fill="#FEF3C7"/>
  <defs>
    <linearGradient id="bronze-grad-icon" x1="18" y1="15" x2="18" y2="35" gradientUnits="userSpaceOnUse">
      <stop stopColor="#F97316"/>
      <stop offset="1" stopColor="#B45309"/>
    </linearGradient>
  </defs>
</svg>
);

export const GiftIcon = ({ className }: { className?: string }) => <svg {...iconProps} className={className ?? iconProps.className}><polyline points="20 12 20 22 4 22 4 12"></polyline><rect x="2" y="7" width="20" height="5"></rect><line x1="12" y1="22" x2="12" y2="7"></line><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path></svg>;

export const CompassIcon = ({ className = "w-6 h-6" }) => <svg {...iconProps} className={className}><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>;
export const LockIcon = ({ className = "w-6 h-6" }) => <svg {...iconProps} className={className}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
export const QrCodeIcon = ({ className = "w-6 h-6" }) => <svg {...iconProps} className={className}><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>;
export const RefreshCwIcon = ({ className = "w-4 h-4" }) => <svg {...iconProps} className={className}><path d="M3 2v6h6"></path><path d="M21 12A9 9 0 0 0 6 5.3L3 8"></path><path d="M21 22v-6h-6"></path><path d="M3 12a9 9 0 0 0 15 6.7l3-2.7"></path></svg>;
export const HeartIcon = ({className = "w-5 h-5"}) => <svg {...iconProps} className={className}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>;
export const LeafIcon = ({className = "w-5 h-5"}) => <svg {...iconProps} className={className}><path d="M20 12c0-5-4.5-8-8-8s-8 3-8 8c0 4.5 3 8 8 8s8-3.5 8-8z"></path><path d="M12 22V12"></path></svg>;
export const FlipIcon = ({className = "w-5 h-5"}) => <svg {...iconProps} className={className}><path d="M16 4h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2"></path><path d="M11.5 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5.5"></path><path d="m14 12-2.5 2.5-2.5-2.5"></path><path d="m14 15-2.5 2.5-2.5-2.5"></path></svg>;


// --- NEW COLORFUL, ANIMATED BADGES ---

const BadgeShine = ({ id }: { id: string }) => (
    <g clipPath={`url(#clip-${id})`}>
        <rect x="-36" y="0" width="30" height="36" fill="white" fillOpacity="0.25" transform="skewX(-20)">
            <animateTransform attributeName="transform" type="translate" from="-10,0" to="80,0" dur="2.5s" repeatCount="indefinite" />
        </rect>
    </g>
);

export const ExemplaryConductIcon = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 36 36" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad-royalblue" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#3B82F6" /><stop offset="100%" stopColor="#1E40AF" /></linearGradient>
            <clipPath id="clip-royalblue"><path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" /></clipPath>
            <filter id="shadow-royalblue" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#2563EB" floodOpacity="0.5"/></filter>
        </defs>
        <path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" fill="url(#grad-royalblue)" stroke="#1E40AF" strokeWidth="1" filter="url(#shadow-royalblue)"/>
        <g transform="translate(9, 9) scale(1)">
             <path d="M9 0 l2.121 6.545 H18 l-5.562 4.045 2.121 6.545 L9 13.09 l-5.559 4.045 2.121 -6.545 L0 6.545 h6.879 Z" fill="#EFF6FF" stroke="#1E40AF" strokeWidth="0.75" strokeLinejoin="round"/>
        </g>
        <BadgeShine id="royalblue" />
    </svg>
);

export const PerfectAttendanceIcon = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 36 36" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad-gold" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#FBBF24" /><stop offset="100%" stopColor="#B45309" /></linearGradient>
            <clipPath id="clip-gold"><path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" /></clipPath>
            <filter id="shadow-gold" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#F59E0B" floodOpacity="0.5"/></filter>
        </defs>
        <path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" fill="url(#grad-gold)" stroke="#A16207" strokeWidth="1" filter="url(#shadow-gold)"/>
        <g fill="none" stroke="#FFFBEB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="11" y="12" width="14" height="14" rx="2" />
            <path d="M11 17h14" />
            <path d="m14 21.5 2 2 4-4" />
        </g>
        <BadgeShine id="gold" />
    </svg>
);

export const AcademicExcellenceIcon = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 36 36" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad-purple" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#8B5CF6" /><stop offset="100%" stopColor="#4C1D95" /></linearGradient>
            <clipPath id="clip-purple"><path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" /></clipPath>
            <filter id="shadow-purple" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#6D28D9" floodOpacity="0.5"/></filter>
        </defs>
        <path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" fill="url(#grad-purple)" stroke="#4C1D95" strokeWidth="1" filter="url(#shadow-purple)"/>
        <g transform="translate(9, 10)">
          <path d="M0 0 H5 V5 H0 Z" fill="#A78BFA" />
          <path d="M13 0 H18 V5 H13 Z" fill="#A78BFA" />
          <path d="M0 0 L9 9 L18 0" stroke="#A78BFA" strokeWidth="2" fill="none" />
          <circle cx="9" cy="11" r="7" fill="#F5F3FF" stroke="#4C1D95" strokeWidth="1.5" />
        </g>
        <BadgeShine id="purple" />
    </svg>
);

export const LeadershipHeroIcon = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 36 36" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad-brimstone" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#FDE047" /><stop offset="100%" stopColor="#F59E0B" /></linearGradient>
            <clipPath id="clip-brimstone"><path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" /></clipPath>
            <filter id="shadow-brimstone" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#F59E0B" floodOpacity="0.5"/></filter>
        </defs>
        <path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" fill="url(#grad-brimstone)" stroke="#B45309" strokeWidth="1" filter="url(#shadow-brimstone)"/>
        <g strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 26 V11" stroke="black" strokeWidth="0.75" />
            <path d="M14 11 L23 14 L14 17 Z" fill="#FEF3C7" stroke="black" strokeWidth="0.75" />
        </g>
        <BadgeShine id="brimstone" />
    </svg>
);

export const ActiveEngagementIcon = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 36 36" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad-orange" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#F97316" /><stop offset="100%" stopColor="#9A3412" /></linearGradient>
            <clipPath id="clip-orange"><path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" /></clipPath>
            <filter id="shadow-orange" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#EA580C" floodOpacity="0.5"/></filter>
        </defs>
        <path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" fill="url(#grad-orange)" stroke="#9A3412" strokeWidth="1" filter="url(#shadow-orange)"/>
        <g fill="#FFF7ED" stroke="#9A3412" strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="15" r="3.5" />
            <path d="M18 18.5 a5 5 0 0 0 -5 5 v2 h10 v-2 a5 5 0 0 0 -5-5 z" />
            <circle cx="12.5" cy="17" r="3" />
            <path d="M12.5 20 a4 4 0 0 0 -4 4 v1 h8 v-1 a4 4 0 0 0 -4-4 z" />
            <circle cx="23.5" cy="17" r="3" />
            <path d="M23.5 20 a4 4 0 0 0 -4 4 v1 h8 v-1 a4 4 0 0 0 -4-4 z" />
        </g>
        <BadgeShine id="orange" />
    </svg>
);

export const GrowthAchieverIcon = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 36 36" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad-red" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#EF4444" /><stop offset="100%" stopColor="#991B1B" /></linearGradient>
            <clipPath id="clip-red"><path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" /></clipPath>
            <filter id="shadow-red" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#DC2626" floodOpacity="0.5"/></filter>
        </defs>
        <path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" fill="url(#grad-red)" stroke="#991B1B" strokeWidth="1" filter="url(#shadow-red)"/>
        <g transform="translate(9, 10) scale(0.9)">
            <path d="M18.84 2.61a5.5 5.5 0 0 0-7.78 0L10 3.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L10 19.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="#FEE2E2" stroke="#991B1B" strokeWidth="1.5" strokeLinejoin="round"/>
        </g>
        <BadgeShine id="red" />
    </svg>
);

export const EcoStewardIcon = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 36 36" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad-earthgreen" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#84CC16" /><stop offset="100%" stopColor="#3F6212" /></linearGradient>
            <clipPath id="clip-earthgreen"><path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" /></clipPath>
            <filter id="shadow-earthgreen" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#65A30D" floodOpacity="0.5"/></filter>
        </defs>
        <path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" fill="url(#grad-earthgreen)" stroke="#365314" strokeWidth="1" filter="url(#shadow-earthgreen)"/>
        <g transform="translate(9, 9) scale(0.75)">
            <path d="M21.41,6.59 C21.41,6.59 12,11.33 12,22 C12,11.33 2.59,6.59 2.59,6.59 C2.59,6.59 7.33,12 2,12 C7.33,12 2.59,17.41 2.59,17.41 C2.59,17.41 12,12.67 12,2 C12,12.67 21.41,17.41 21.41,17.41 C21.41,17.41 16.67,12 22,12 C16.67,12 21.41,6.59 21.41,6.59 Z" fill="#F7FEE7" stroke="#365314" strokeWidth="1.5" />
        </g>
        <BadgeShine id="earthgreen" />
    </svg>
);

export const WellnessWarriorIcon = ({ className = "w-12 h-12" }) => (
    <svg viewBox="0 0 36 36" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad-softteal" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#2DD4BF" /><stop offset="100%" stopColor="#0D9488" /></linearGradient>
            <clipPath id="clip-softteal"><path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" /></clipPath>
            <filter id="shadow-softteal" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#14B8A6" floodOpacity="0.5"/></filter>
        </defs>
        <path d="M18 2.5 L3.5 8 V 28 L18 33.5 L32.5 28 V 8 Z" fill="url(#grad-softteal)" stroke="#0F766E" strokeWidth="1" filter="url(#shadow-softteal)"/>
        <g fill="none" stroke="#F0FDFA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="14" r="3" />
            <path d="M22 25 h-8 l2-4 h4 z" />
            <path d="M14 21 a4 4 0 0 1 8 0" />
            <path d="M21 25 l3 -1.5" />
            <path d="M15 25 l-3 -1.5" />
        </g>
        <BadgeShine id="softteal" />
    </svg>
);
