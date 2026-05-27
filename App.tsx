
import React, { useState, useCallback } from 'react';
import { User, Role } from './types';
import LoginScreen from './components/auth/LoginScreen';
import Dashboard from './components/dashboard/Dashboard';
import Modal from './components/ui/Modal';
import Spinner from './components/ui/Spinner';
import { api } from './services/api';
import EndUserAgreementModal from './components/auth/EndUserAgreementModal';
import WelcomePromptModal from './components/auth/WelcomePromptModal';

// Use external URL for the logo - converted to raw link format for GitHub
const schoolLogo = 'https://raw.githubusercontent.com/gilbertcanete01-arch/PaglaomPlus/main/PNHS%20logo.png';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [showAgreement, setShowAgreement] = useState(false);
  const [showWelcomePrompt, setShowWelcomePrompt] = useState(false);
  
  const [logoSrc, setLogoSrc] = useState(() => {
    try {
      let savedLogo = localStorage.getItem('paglaomplus_logo');
      
      // Auto-fix Google Drive preview links if they were saved in localStorage
      if (savedLogo) {
          if (savedLogo.includes('drive.google.com')) {
              // Match /file/d/ID or /open?id=ID or /uc?id=ID
              const match = savedLogo.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([-a-zA-Z0-9_]+)/);
              if (match && match[1]) {
                  savedLogo = `https://drive.google.com/uc?export=view&id=${match[1]}`;
              }
          } else if (savedLogo.includes('github.com') && savedLogo.includes('/blob/')) {
              // Fix GitHub blob links to raw links
              savedLogo = savedLogo.replace('/blob/', '/raw/');
          }
      }
      
      return savedLogo || schoolLogo;
    } catch (e) {
      return schoolLogo;
    }
  });

  const handleSetLogo = (src: string) => {
    try {
      let finalSrc = src;
      // Helper to convert Google Drive share links to direct image links
      if (finalSrc.includes('drive.google.com')) {
          // Match /file/d/ID or /open?id=ID or /uc?id=ID
          const match = finalSrc.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([-a-zA-Z0-9_]+)/);
          if (match && match[1]) {
              finalSrc = `https://drive.google.com/uc?export=view&id=${match[1]}`;
          }
      } else if (finalSrc.includes('github.com') && finalSrc.includes('/blob/')) {
          // Convert GitHub blob links to raw links
          // Example: https://github.com/user/repo/blob/main/image.png -> https://github.com/user/repo/raw/main/image.png
          finalSrc = finalSrc.replace('/blob/', '/raw/');
      }
      
      localStorage.setItem('paglaomplus_logo', finalSrc);
      setLogoSrc(finalSrc);
    } catch (e) {
      console.error("Failed to save logo to localStorage", e);
    }
  };

  const handleLogin = useCallback(async (loggedInUser: User) => {
    console.log("[PaglaomPlus] handleLogin triggered:", {
        username: loggedInUser.username,
        firstLogin: loggedInUser.firstLogin,
        role: loggedInUser.role
    });
    
    console.log("[PaglaomPlus] User logged in:", loggedInUser);
    setUser(loggedInUser);
    if (loggedInUser.firstLogin) {
      console.log("[PaglaomPlus] First login detected. Automatically updating backend and showing agreement modal.");
      await api.confirmFirstLogin(
        loggedInUser.username, 
        loggedInUser.lrn, 
        loggedInUser.name, 
        loggedInUser.role, 
        loggedInUser.firstLoginIdx, 
        loggedInUser.sourceSheet, 
        loggedInUser.sheetRowIndex
      );
      setShowAgreement(true);
    } else {
      console.log("[PaglaomPlus] Returning user detected. Skipping agreement.");
      setShowWelcomePrompt(true);
    }
  }, []);
  
  const handleAgreementAccept = useCallback(async () => {
      if(user) {
          console.log("[PaglaomPlus] Agreement accepted. Updating backend and local state.");
          // Update backend to mark first login as complete
          await api.confirmFirstLogin(user.username, user.lrn, user.name, user.role, user.firstLoginIdx, user.sourceSheet, user.sheetRowIndex);
          
          // Create a new user object to update the state, ensuring React re-renders.
          setUser(prevUser => prevUser ? {...prevUser, firstLogin: false} : null);
          setShowAgreement(false);
          setShowWelcomePrompt(true);
      }
  }, [user]);

  const handleLogout = useCallback(() => {
    setUser(null);
  }, []);

  if (!user) {
    return <LoginScreen onLogin={handleLogin} logoSrc={logoSrc} />;
  }
  
  if (showAgreement) {
      return <EndUserAgreementModal isOpen={showAgreement} onAgree={handleAgreementAccept} />;
  }

  return (
    <>
      <Dashboard user={user} onLogout={handleLogout} logoSrc={logoSrc} onSetLogo={handleSetLogo} />
      <WelcomePromptModal 
          isOpen={showWelcomePrompt} 
          onClose={() => setShowWelcomePrompt(false)} 
          userName={user.name} 
      />
    </>
  );
};

export default App;
