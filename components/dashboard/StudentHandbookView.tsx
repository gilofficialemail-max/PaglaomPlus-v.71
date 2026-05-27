
import React from 'react';
import { BookIcon, DownloadIcon, LockIcon } from '../icons';

interface StudentHandbookViewProps {
  isAuthorized: boolean;
}

const StudentHandbookView: React.FC<StudentHandbookViewProps> = ({ isAuthorized }) => {
  const pdfUrl = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

  return (
    <div className="animate-fade-in h-full flex flex-col">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-border-strong flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-full bg-blue-100 text-brand-secondary">
            <BookIcon />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Student Handbook</h2>
        </div>
        {isAuthorized ? (
          <a
            href={pdfUrl}
            download="Student_Handbook.pdf"
            className="flex items-center gap-2 bg-brand-secondary hover:bg-brand-primary text-white font-bold py-2 px-4 rounded-lg transition-colors"
            aria-label="Download Student Handbook"
          >
            <DownloadIcon />
            <span>Download</span>
          </a>
        ) : (
          <div className="flex items-center gap-2 bg-slate-100 text-slate-400 font-bold py-2 px-4 rounded-lg cursor-not-allowed">
            <LockIcon className="w-4 h-4" />
            <span>Download Restricted</span>
          </div>
        )}
      </div>

      <div className="bg-white/80 backdrop-blur-lg border border-border-default rounded-xl shadow-lg flex-grow p-2">
        <iframe
          src={pdfUrl}
          title="Student Handbook"
          className="w-full h-full border-0 rounded-lg"
          aria-label="Student Handbook PDF Viewer"
        />
      </div>

      <div className="text-center text-sm text-gray-500 mt-4">
        <p>Official School Policy and Code of Conduct Archive.</p>
      </div>
    </div>
  );
};

export default StudentHandbookView;
