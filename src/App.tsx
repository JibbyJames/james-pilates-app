import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { WorkoutBuilder } from './components/WorkoutBuilder';
import { ActiveWorkout } from './components/ActiveWorkout';
import { RoutineLibraryModal } from './components/RoutineLibraryModal';
import { Routine } from './types';
import { loadActiveRoutine, saveActiveRoutine, getDefaultRoutine } from './utils/storage';
import { Sparkles, ShieldAlert, LogIn, LogOut, Lock } from 'lucide-react';

export function AppContent() {
  const { user, loading, isConfigured, isAuthorized, signInWithGoogle, logout, authError } = useAuth();
  const [view, setView] = useState<'builder' | 'active'>('builder');
  const [routine, setRoutine] = useState<Routine>(loadActiveRoutine());
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  // Auto-save routine changes to LocalStorage
  useEffect(() => {
    saveActiveRoutine(routine);
  }, [routine]);

  const handleUpdateRoutine = (updated: Routine) => {
    setRoutine(updated);
  };

  const handleResetToDefault = () => {
    const defaultRot = getDefaultRoutine();
    setRoutine(defaultRot);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center animate-pulse mb-3">
          <Sparkles className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-slate-600">Loading Jibby Pilates...</p>
      </div>
    );
  }

  // Auth Gate: Require Sign In if Firebase is configured
  if (isConfigured && !user) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-100/90 space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-brand-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-brand-600/20">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-100">
              Private Application
            </span>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight mt-3">
              Jibby Pilates & Yoga
            </h1>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Please sign in with your authorized Google Account to access your personal workout routines and timer.
            </p>
          </div>

          {authError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-2xl text-xs text-left">
              {authError}
            </div>
          )}

          <button
            onClick={signInWithGoogle}
            className="w-full py-4 px-6 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-brand-600/30 flex items-center justify-center space-x-2 transition-all active:scale-[0.98]"
          >
            <LogIn className="w-5 h-5" />
            <span>Sign In with Google</span>
          </button>
        </div>
      </div>
    );
  }

  // Access Restriction Gate: User signed in but NOT authorized on email whitelist
  if (isConfigured && user && !isAuthorized) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-rose-100 space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
              Access Restricted
            </span>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight mt-3">
              Unauthorized Google Account
            </h1>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Signed in as <strong className="text-slate-700">{user.email}</strong>.
            </p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              This application is restricted to authorized accounts only.
            </p>
          </div>

          <button
            onClick={logout}
            className="w-full py-3.5 px-6 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-2xl flex items-center justify-center space-x-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out / Switch Account</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col font-sans selection:bg-brand-200">
      {view === 'builder' ? (
        <>
          <Header onOpenSavedRoutines={() => setIsLibraryOpen(true)} />
          <main className="flex-1">
            <WorkoutBuilder
              routine={routine}
              onUpdateRoutine={handleUpdateRoutine}
              onStartWorkout={() => setView('active')}
              onResetToDefault={handleResetToDefault}
            />
          </main>
          <RoutineLibraryModal
            isOpen={isLibraryOpen}
            onClose={() => setIsLibraryOpen(false)}
            currentRoutine={routine}
            onSelectRoutine={(selected) => setRoutine(selected)}
          />
        </>
      ) : (
        <ActiveWorkout routine={routine} onExit={() => setView('builder')} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
