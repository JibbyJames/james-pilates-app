import React, { useState } from 'react';
import { Volume2, VolumeX, LogIn, LogOut, Sparkles, WifiOff, FolderHeart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { soundEngine } from '../utils/audio';

interface HeaderProps {
  onOpenSavedRoutines: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSavedRoutines }) => {
  const { user, signInWithGoogle, logout, isConfigured, authError } = useAuth();
  const [isMuted, setIsMuted] = useState(soundEngine.getIsMuted());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  React.useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const toggleMute = () => {
    const nextState = !isMuted;
    soundEngine.setMuted(nextState);
    setIsMuted(nextState);
  };

  return (
    <header className="sticky top-0 z-30 glass-panel shadow-sm border-b border-brand-100/60">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo & Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-600/20">
            <Sparkles className="w-5 h-5 text-brand-100" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-lg text-slate-800 tracking-tight leading-none">
                Jibby Pilates & Yoga
              </h1>
              {isOffline && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  <WifiOff className="w-3 h-3" /> Offline
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Mindful Movement Companion
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2">
          {/* Saved Routines Button */}
          <button
            onClick={onOpenSavedRoutines}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-brand-800 bg-brand-50 hover:bg-brand-100 rounded-xl border border-brand-200/80 transition-colors"
            title="Saved Routines"
          >
            <FolderHeart className="w-4 h-4 text-brand-600" />
            <span className="hidden sm:inline">Routines</span>
          </button>

          {/* Audio Toggle */}
          <button
            onClick={toggleMute}
            className={`p-2 rounded-xl border transition-colors ${
              isMuted
                ? 'bg-slate-100 border-slate-200 text-slate-400'
                : 'bg-brand-50 border-brand-200 text-brand-700 hover:bg-brand-100'
            }`}
            title={isMuted ? 'Unmute audio timers' : 'Mute audio timers'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Auth Status / Google Sign-In */}
          {user ? (
            <div className="flex items-center space-x-2 bg-slate-50 pl-1.5 pr-2 py-1 rounded-xl border border-slate-200">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-7 h-7 rounded-lg object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs">
                  {user.displayName ? user.displayName[0].toUpperCase() : 'U'}
                </div>
              )}
              <span className="text-xs font-medium text-slate-700 hidden md:inline max-w-[100px] truncate">
                {user.displayName || user.email?.split('@')[0]}
              </span>
              <button
                onClick={logout}
                className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                if (!isConfigured) {
                  setShowAuthModal(true);
                } else {
                  signInWithGoogle();
                }
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Auth Info Modal if Firebase credentials not set yet */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 animate-scale-up">
            <h3 className="text-lg font-bold text-slate-800 mb-2">Google Sign-In</h3>
            <p className="text-sm text-slate-600 mb-4 leading-relaxed">
              Firebase Auth is ready for your environment keys (`VITE_FIREBASE_*`).
            </p>
            <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl mb-4 border border-slate-200 font-mono">
              Project ID: james-pilates-app<br />
              Status: Local Storage Mode Enabled (App functions 100% offline!)
            </p>
            {authError && (
              <p className="text-xs text-rose-600 mb-4 bg-rose-50 p-2 rounded-lg">{authError}</p>
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowAuthModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
              {isConfigured && (
                <button
                  onClick={() => {
                    setShowAuthModal(false);
                    signInWithGoogle();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl"
                >
                  Continue with Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
