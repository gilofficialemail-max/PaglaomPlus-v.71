
import React from 'react';
import Modal from '../ui/Modal';
import { GiftIcon } from '../icons';

interface WelcomePromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
}

const WelcomePromptModal: React.FC<WelcomePromptModalProps> = ({ isOpen, onClose, userName }) => {
  // Extract the first name for a more personal greeting.
  const firstName = React.useMemo(() => {
    const parts = userName.split(' ');
    const titles = ['Mr.', 'Mrs.', 'Ms.', 'Dr.'];
    if (parts.length > 1 && titles.includes(parts[0])) {
      return parts[1];
    }
    return parts[0];
  }, [userName]);


  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Welcome to PaglaomPlus!">
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 text-green-600">
            <GiftIcon />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-slate-800">
          Maray na alduw, {firstName}! kamusta ka?
        </h3>
        <p className="mt-2 text-gray-600 max-w-sm mx-auto">
          PaglaomPlus is a HOPE-driven Guidance Management System made to support connection, healing, and growth. We hope this space helps you feel guided, encouraged, and empowered every step of the way.
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-brand-secondary hover:bg-brand-primary text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-300"
          >
            Let's Get Started
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default WelcomePromptModal;