
import React, { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  scrollable?: boolean;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md', scrollable = true }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }

    // Cleanup function to restore scrolling when the modal is closed or the component unmounts
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]); 

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  // We ensure the modal is always responsive by using w-full and a max-width
  // We also ensure it doesn't overflow the screen height with max-h-[95vh]
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex justify-center items-center p-2 sm:p-4 animate-fade-in">
      <div 
        className={`bg-white border border-slate-200 rounded shadow-2xl w-full ${sizeClasses[size]} flex flex-col animate-slide-in-up max-h-[95vh] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-slate-100 flex-shrink-0 bg-slate-50/50">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">{title}</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-800 transition-colors rounded-full hover:bg-slate-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        <div className={`p-4 sm:p-6 overflow-y-auto custom-scrollbar flex-grow`}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
