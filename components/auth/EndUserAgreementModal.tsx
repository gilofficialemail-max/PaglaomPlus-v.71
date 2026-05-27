
import React, { useState, useRef, useEffect } from 'react';
import Modal from '../ui/Modal';

interface EndUserAgreementModalProps {
  isOpen: boolean;
  onAgree: () => void;
}

const EndUserAgreementModal: React.FC<EndUserAgreementModalProps> = ({ isOpen, onAgree }) => {
  const [canAgree, setCanAgree] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const contentElement = contentRef.current;
    if (contentElement) {
      // Allow a small tolerance
      const isScrolledToBottom = contentElement.scrollHeight - contentElement.scrollTop <= contentElement.clientHeight + 5;
      if (isScrolledToBottom && !canAgree) {
        setCanAgree(true);
      }
    }
  };

  // Reset scroll and agreement status when modal is opened
  useEffect(() => {
    if (isOpen) {
        setCanAgree(false);
        // Use a timeout to ensure the modal DOM is fully rendered before checking scroll height
        setTimeout(() => {
            const contentElement = contentRef.current;
            if(contentElement) {
                if (contentElement.scrollHeight <= contentElement.clientHeight) {
                    setCanAgree(true);
                }
                contentElement.scrollTop = 0; // Reset scroll to top
            }
        }, 100); 
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={() => {}} title="PaglaomPlus End User Agreement and Code of Conduct" size="xl">
        <div ref={contentRef} onScroll={handleScroll} className="max-h-[60vh] overflow-y-auto pr-4 space-y-4 text-gray-700">
            <h3 className="font-semibold text-lg text-slate-800">Introduction</h3>
            <p className="text-justify">Welcome to PaglaomPlus, the official digital platform of the <strong className="font-bold">Paulba National High School Guidance Office</strong>. This system brings together data, discipline, and compassion between learners, parents, teachers, administrators and other stakeholders in one hopeful platform for documenting, monitoring, and managing student conduct and behavioral records in support of the school’s guidance and disciplinary processes.</p>
            <p className="text-justify">All users - including administrators, teachers, learners, and parents or guardians, are required to read and agree to this End User Agreement and Code of Conduct before using PaglaomPlus.</p>
            <p className="text-justify">By clicking <strong className="font-bold">“I Agree,”</strong> you acknowledge that you have read, understood, and accepted all terms stated below.</p>
            
            <h3 className="font-semibold text-lg text-slate-800 pt-2">1. Purpose of PaglaomPlus</h3>
            <p className="text-justify">PaglaomPlus is developed to:</p>
            <ul className="list-disc pl-6 space-y-1">
                <li>Serve as the official platform for recording and monitoring student behavior and conduct reports.</li>
                <li>Facilitate communication among authorized school personnel and parents/guardians regarding behavioral concerns and interventions.</li>
                <li>Maintain accurate, confidential records that may serve as documentation for counseling, guidance, and possible disciplinary action, if warranted.</li>
            </ul>

            <h3 className="font-semibold text-lg text-slate-800 pt-2">2. Authorized Use</h3>
            <ul className="list-disc pl-6 space-y-1">
                <li>All users agree to use PaglaomPlus solely for legitimate school purposes related to behavioral documentation, guidance follow-ups, and student welfare monitoring.</li>
                <li>The Platform must not be used for personal, non-academic, or unrelated communications.</li>
                <li>Unauthorized access, data sharing, or misuse of any feature of PaglaomPlus is strictly prohibited.</li>
            </ul>

            <h3 className="font-semibold text-lg text-slate-800 pt-2">3. Roles and Responsibilities</h3>
            <h4 className="font-semibold text-md text-slate-800 pl-2">A. Administrators</h4>
            <ul className="list-disc pl-6 space-y-1">
                <li>Ensure the proper implementation, monitoring, and ethical use of PaglaomPlus.</li>
                <li>Maintain the integrity, confidentiality, and security of all conduct-related data.</li>
                <li>Oversee and validate reports and initiate necessary administrative or disciplinary measures in accordance with school policies.</li>
            </ul>
            <h4 className="font-semibold text-md text-slate-800 pl-2 pt-2">B. Teachers</h4>
            <ul className="list-disc pl-6 space-y-1">
                <li>Record and submit factual, objective, and professional reports on student conduct through PaglaomPlus.</li>
                <li>Ensure that all documentation is truthful, complete, and respectful in tone.</li>
                <li>Maintain confidentiality of all information viewed or submitted.</li>
                <li>Use the Platform only for official purposes related to student behavior and guidance monitoring.</li>
            </ul>
            <h4 className="font-semibold text-md text-slate-800 pl-2 pt-2">C. Learners (Students)</h4>
            <ul className="list-disc pl-6 space-y-1">
                <li>Access their records responsibly and comply with the behavioral standards set by the school.</li>
                <li>Acknowledge verified behavioral reports or guidance notices issued through the Platform.</li>
                <li>Avoid tampering with, deleting, or falsifying any information stored in the system.</li>
                <li>Use PaglaomPlus respectfully, maintaining honesty and accountability at all times.</li>
                <li>Refrain from posting, sharing, or discussing conduct-related records on social media or in public spaces.</li>
            </ul>
            <h4 className="font-semibold text-md text-slate-800 pl-2 pt-2">D. Parents/Guardians</h4>
            <ul className="list-disc pl-6 space-y-1">
                <li>Review and acknowledge behavioral reports and updates related to their child’s conduct.</li>
                <li>Coordinate with the school administration or guidance personnel as needed for interventions.</li>
                <li>Keep all information obtained through PaglaomPlus strictly confidential.</li>
                <li>Refrain from posting, sharing, or discussing conduct-related records on social media or in public spaces.</li>
            </ul>

            <h3 className="font-semibold text-lg text-slate-800 pt-2">4. Data Privacy and Confidentiality</h3>
            <ul className="list-disc pl-6 space-y-1">
                <li>All information stored in PaglaomPlus is confidential and protected under the Data Privacy Act of 2012 and the school’s Data Protection Policy.</li>
                <li>Only authorized personnel are allowed to access, view, or manage behavioral records.</li>
                <li>Users must keep their account credentials private and secure.</li>
                <li>Unauthorized disclosure, duplication, or distribution of data from PaglaomPlus is a serious violation that may lead to disciplinary or legal action.</li>
            </ul>

            <h3 className="font-semibold text-lg text-slate-800 pt-2">5. Documentation and Record Standards</h3>
            <p className="text-justify">Users authorized to submit behavioral records must:</p>
            <ul className="list-disc pl-6 space-y-1">
                <li>Ensure all entries are based on verified facts and actual observations.</li>
                <li>Avoid any language that may be defamatory, discriminatory, or emotionally charged.</li>
                <li>Never alter or falsify any record or detail.</li>
                <li>Treat all entries as official documentation for guidance and administrative purposes.</li>
            </ul>

            <h3 className="font-semibold text-lg text-slate-800 pt-2">6. System Integrity and Security</h3>
            <ul className="list-disc pl-6 space-y-1">
                <li>Users must not attempt to alter, damage, or disrupt PaglaomPlus or its data.</li>
                <li>The Platform may undergo updates for system improvement and security enhancement. Continued use after updates indicates ongoing acceptance of the revised terms.</li>
                <li>Any suspicious activity or misuse must be reported immediately to the system administrator or guidance office.</li>
            </ul>

            <h3 className="font-semibold text-lg text-slate-800 pt-2">7. Violation and Consequences</h3>
            <p className="text-justify">Any breach of this agreement, including data misuse, falsification of records, or breach of confidentiality may result in:</p>
            <ul className="list-disc pl-6 space-y-1">
                <li>Temporary or permanent suspension of system access</li>
                <li>Formal investigation and disciplinary action under the school’s Student or Employee Handbook</li>
                <li>Notification of concerned parties (e.g., parents or guardians or supervisors)</li>
                <li>Possible legal action under applicable laws and regulations</li>
            </ul>

            <h3 className="font-semibold text-lg text-slate-800 pt-2">8. Acknowledgment and Agreement</h3>
            <p className="text-justify">By clicking <strong className="font-bold">“I Agree,”</strong> you:</p>
            <ul className="list-disc pl-6 space-y-1">
                <li>Confirm that you have carefully read and understood the terms of this End User Agreement and Code of Conduct.</li>
                <li>Agree to use PaglaomPlus responsibly, ethically, and in full compliance with school and data privacy policies.</li>
                <li>Understand that violations may result in disciplinary or administrative action as deemed appropriate by the school administration.</li>
            </ul>
        </div>
        <div className="mt-6 flex justify-end pt-4 border-t border-border-default">
            <button
              onClick={onAgree}
              disabled={!canAgree}
              className="bg-brand-secondary text-white font-bold py-2 px-6 rounded-lg hover:bg-brand-primary transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              title={!canAgree ? "Please scroll to the bottom of the agreement to continue" : "Agree to the terms"}
            >
              I Agree
            </button>
      </div>
    </Modal>
  );
};

export default EndUserAgreementModal;
