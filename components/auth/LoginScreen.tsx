
import React, { useState } from 'react';
import { User } from '../../types';
import { api } from '../../services/api';
import { EyeIcon, EyeOffIcon } from '../icons';

interface LoginScreenProps {
  onLogin: (user: User) => void;
  logoSrc: string;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, logoSrc }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Trim inputs to ensure robust login (handles accidental spaces)
      // The API handles case-insensitivity for username
      const user = await api.login(username.trim(), password.trim());
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid username or password.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please check your internet.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 font-sans">
      <div className="w-full max-w-[400px] animate-fade-in">
        <div className="bg-white/80 backdrop-blur-2xl border border-white/60 shadow-2xl rounded-2xl p-6 flex flex-col transition-all duration-300 hover:shadow-3xl hover:bg-white/90">
          <div className="text-center mb-5">
            <div className="relative inline-block mb-3 group">
                <div className="absolute inset-0 bg-brand-secondary/20 rounded-full blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                <img 
                    src={logoSrc} 
                    alt="App Logo" 
                    className="relative mx-auto h-16 w-16 object-cover rounded-full shadow-md border-2 border-white transition-transform duration-500 group-hover:scale-105" 
                    onError={(e) => {
                        e.currentTarget.src = 'https://i.imgur.com/gcyQkOu.png';
                        e.currentTarget.onerror = null;
                    }}
                />
            </div>
            
            {/* School Details Top - Static 3 Lines */}
            <div className="mb-4 text-slate-900 animate-slide-in-up text-center flex flex-col items-center justify-center space-y-0.5 leading-tight" style={{ fontFamily: '"Times New Roman", Times, serif', animationDelay: '0.1s' }}>
                <p className="text-[10px] font-bold uppercase tracking-tight opacity-90">
                   DepEd • SDO Ligao • Paulba National High School • Ligao City
                </p>
                <p className="text-[10px] font-bold uppercase tracking-tight opacity-80">
                   School ID: 301862
                </p>
                <p className="text-[10px] font-bold uppercase tracking-tight opacity-80">
                   School Head: Leo Irwin C. Lindio SSPII
                </p>
            </div>

            <div className="animate-slide-in-up" style={{ animationDelay: '0.2s' }}>
                <h1 className="text-3xl tracking-tight flex items-baseline justify-center mb-1">
                <span className="font-display font-bold text-brand-primary drop-shadow-sm">Paglaom</span>
                <span className="font-light text-brand-secondary">Plus</span>
                </h1>
                <p className="text-xs text-gray-600 max-w-xs mx-auto leading-relaxed">
                A <strong className="font-semibold text-brand-secondary">HOPE</strong>-driven Guidance System
                </p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="flex-grow space-y-4 animate-slide-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="space-y-1">
              <input
                className="shadow-inner appearance-none border border-gray-200 rounded-lg w-full py-2.5 px-3 bg-gray-50/50 text-gray-900 text-sm leading-tight focus:outline-none focus:ring-2 focus:ring-brand-secondary/50 focus:border-brand-secondary focus:bg-white transition-all duration-200 placeholder-gray-400"
                id="username"
                type="text"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="space-y-1">
              <div className="relative group">
                <input
                  className="shadow-inner appearance-none border border-gray-200 rounded-lg w-full py-2.5 px-3 pr-10 bg-gray-50/50 text-gray-900 text-sm leading-tight focus:outline-none focus:ring-2 focus:ring-brand-secondary/50 focus:border-brand-secondary focus:bg-white transition-all duration-200 placeholder-gray-400"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-brand-secondary focus:outline-none transition-colors duration-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
            </div>
            
            {error && (
                <div className="bg-red-50 border border-red-100 rounded-lg p-2 flex items-center gap-2 animate-fade-in">
                    <div className="bg-red-100 p-0.5 rounded-full text-red-500">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <p className="text-red-600 text-[10px] font-medium leading-tight">{error}</p>
                </div>
            )}

            <button
              className="w-full bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-blue-800 hover:to-brand-primary text-white font-bold py-2.5 px-4 rounded-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0 text-sm tracking-wide flex justify-center items-center"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
              ) : 'Sign In'}
            </button>
          </form>
        </div>
        
        <p className="text-center text-slate-500 text-[10px] animate-fade-in mt-4 opacity-70">
            &copy; {new Date().getFullYear()} PaglaomPlus. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
