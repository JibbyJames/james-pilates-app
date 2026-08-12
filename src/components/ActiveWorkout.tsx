import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  X,
  Sparkles,
  Trophy,
  Coffee,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { Routine, PlayerMode, PlayerStatus } from '../types';
import { soundEngine } from '../utils/audio';
import { useWakeLock } from '../hooks/useWakeLock';

interface ActiveWorkoutProps {
  routine: Routine;
  onExit: () => void;
}

export const ActiveWorkout: React.FC<ActiveWorkoutProps> = ({ routine, onExit }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mode, setMode] = useState<PlayerMode>('pose');
  const [status, setStatus] = useState<PlayerStatus>('running');

  // Keep phone screen awake during active workout session
  const { isLocked } = useWakeLock(status !== 'completed');

  const currentItem = routine.items[currentIndex];
  const initialDuration = currentItem ? currentItem.duration : 45;

  const [timeLeft, setTimeLeft] = useState(initialDuration);
  const [stepDuration, setStepDuration] = useState(initialDuration);

  // Timer interval reference
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Play sound for initial pose on mount
  useEffect(() => {
    soundEngine.playPoseStartChime();
  }, []);

  // Helper to trigger next step (next pose or rest)
  const advanceStep = useCallback(() => {
    if (mode === 'pose') {
      // Check if there is rest duration and an upcoming pose
      if (routine.restDuration > 0 && currentIndex < routine.items.length - 1) {
        setMode('rest');
        setStepDuration(routine.restDuration);
        setTimeLeft(routine.restDuration);
        soundEngine.playRestStartChime();
      } else if (currentIndex < routine.items.length - 1) {
        // Move straight to next pose if rest is 0s
        const nextIdx = currentIndex + 1;
        setCurrentIndex(nextIdx);
        const nextItem = routine.items[nextIdx];
        setStepDuration(nextItem.duration);
        setTimeLeft(nextItem.duration);
        soundEngine.playPoseStartChime();
      } else {
        // Workout Completed!
        setStatus('completed');
        soundEngine.playCompletionFanfare();
      }
    } else {
      // Resting finished -> Move to next pose
      const nextIdx = currentIndex + 1;
      if (nextIdx < routine.items.length) {
        setMode('pose');
        setCurrentIndex(nextIdx);
        const nextItem = routine.items[nextIdx];
        setStepDuration(nextItem.duration);
        setTimeLeft(nextItem.duration);
        soundEngine.playPoseStartChime();
      } else {
        setStatus('completed');
        soundEngine.playCompletionFanfare();
      }
    }
  }, [currentIndex, mode, routine]);

  // Main countdown timer ticker
  useEffect(() => {
    if (status !== 'running') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          advanceStep();
          return 0;
        }

        // Countdown audio beeps at 3, 2, 1 seconds
        const nextTime = prev - 1;
        if (nextTime <= 3 && nextTime > 0) {
          soundEngine.playCountdownBeep();
        }

        return nextTime;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, advanceStep]);

  // Manual Previous step trigger
  const handlePrevious = () => {
    if (mode === 'rest') {
      // Back to current pose
      setMode('pose');
      setStepDuration(currentItem.duration);
      setTimeLeft(currentItem.duration);
      soundEngine.playPoseStartChime();
    } else if (currentIndex > 0) {
      // Back to previous pose
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);
      setMode('pose');
      const prevItem = routine.items[prevIdx];
      setStepDuration(prevItem.duration);
      setTimeLeft(prevItem.duration);
      soundEngine.playPoseStartChime();
    } else {
      // Restart current pose
      setTimeLeft(currentItem.duration);
    }
  };

  // Manual Skip / Next step trigger
  const handleSkip = () => {
    advanceStep();
  };

  const togglePausePlay = () => {
    if (status === 'running') {
      setStatus('paused');
    } else if (status === 'paused') {
      setStatus('running');
    }
  };

  // Determine upcoming item preview
  const getUpNext = () => {
    if (mode === 'pose') {
      if (routine.restDuration > 0 && currentIndex < routine.items.length - 1) {
        return {
          title: `Rest (${routine.restDuration}s)`,
          subtitle: `Next pose: ${routine.items[currentIndex + 1].pose.name}`,
          isRest: true,
        };
      } else if (currentIndex < routine.items.length - 1) {
        return {
          title: routine.items[currentIndex + 1].pose.name,
          subtitle: routine.items[currentIndex + 1].pose.category,
          isRest: false,
        };
      }
      return { title: 'Final Stretch!', subtitle: 'You are on the last exercise', isRest: false };
    } else {
      if (currentIndex + 1 < routine.items.length) {
        const nextItem = routine.items[currentIndex + 1];
        return { title: nextItem.pose.name, subtitle: nextItem.pose.category, isRest: false };
      }
      return { title: 'Workout Complete!', subtitle: 'Great effort', isRest: false };
    }
  };

  const upNext = getUpNext();

  // Calculate circular progress
  const progressPercent = stepDuration > 0 ? ((stepDuration - timeLeft) / stepDuration) * 100 : 0;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Completed State View
  if (status === 'completed') {
    return (
      <div className="fixed inset-0 z-50 bg-[#FAF8F5] flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <div className="w-24 h-24 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center mb-6 shadow-xl animate-scale-up">
          <Trophy className="w-12 h-12" />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-brand-700 bg-brand-100 px-3 py-1 rounded-full mb-3">
          Session Complete
        </span>
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Namaste & Well Done!</h1>
        <p className="text-sm text-slate-600 max-w-sm mt-2 mb-8 leading-relaxed">
          You completed all {routine.items.length} stretches in &quot;{routine.name}&quot;. Your mind and body thank you.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
          <button
            onClick={() => {
              setCurrentIndex(0);
              setMode('pose');
              setStatus('running');
              setStepDuration(routine.items[0].duration);
              setTimeLeft(routine.items[0].duration);
              soundEngine.playPoseStartChime();
            }}
            className="w-full py-3.5 px-6 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm rounded-2xl flex items-center justify-center space-x-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Repeat Workout</span>
          </button>
          <button
            onClick={onExit}
            className="w-full py-3.5 px-6 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-brand-600/30 flex items-center justify-center space-x-2 transition-colors"
          >
            <span>Back to Builder</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF8F5] flex flex-col justify-between p-3 sm:p-4 overflow-hidden select-none">
      {/* Top Navigation & Progress Header */}
      <div className="max-w-xl mx-auto w-full flex items-center justify-between pt-1 sm:pt-2">
        <button
          onClick={onExit}
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-2xl transition-colors flex items-center space-x-1"
        >
          <X className="w-5 h-5 sm:w-6 h-6" />
          <span className="text-xs font-semibold hidden sm:inline">Exit</span>
        </button>

        {/* Progress Pills & Screen Awake Status */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            {routine.items.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 sm:h-2 rounded-full transition-all ${
                  idx < currentIndex
                    ? 'w-3 sm:w-4 bg-brand-600'
                    : idx === currentIndex
                    ? 'w-6 sm:w-8 bg-brand-500'
                    : 'w-1.5 sm:w-2 bg-slate-200'
                }`}
              />
            ))}
          </div>

          {isLocked && (
            <div
              title="Screen Stay-Awake Active"
              className="flex items-center space-x-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/80 shadow-2xs"
            >
              <Sun className="w-3 h-3 text-emerald-500" />
              <span className="hidden sm:inline">Screen On</span>
            </div>
          )}
        </div>

        <div className="text-xs font-bold text-slate-500">
          {currentIndex + 1} / {routine.items.length}
        </div>
      </div>

      {/* Main Center Content */}
      <div className="max-w-xl mx-auto w-full flex-1 flex flex-col items-center justify-center my-2 sm:my-3 space-y-3 sm:space-y-4 min-h-0 overflow-hidden">
        {mode === 'rest' ? (
          <div className="flex flex-col items-center text-center space-y-2.5 sm:space-y-3 animate-scale-up shrink-0">
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-lg">
              <Coffee className="w-7 h-7 sm:w-10 h-10 animate-pulse-subtle" />
            </div>
            <div>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-0.5 sm:py-1 rounded-full border border-amber-200">
                Rest & Breathe
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mt-1 sm:mt-2">Take a Deep Breath</h2>
              <p className="text-[11px] sm:text-xs text-slate-500 max-w-xs mt-0.5 sm:mt-1">
                Relax your muscles and prepare for the next pose.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center space-y-2.5 sm:space-y-3 w-full animate-fade-in shrink-0">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-brand-700 bg-brand-100 px-2.5 py-0.5 sm:py-1 rounded-full">
              {currentItem.pose.category}
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight leading-none">
              {currentItem.pose.name}
            </h2>

            {/* Pose SVG Illustration Container */}
            <div className="w-full max-w-[200px] sm:max-w-[240px] md:max-w-[280px] h-[100px] sm:h-[130px] md:h-[160px] bg-white rounded-3xl p-3 border border-slate-200/80 shadow-md flex items-center justify-center overflow-hidden shrink-0">
              <img
                src={currentItem.pose.imagePath}
                alt={currentItem.pose.name}
                className="w-full h-full object-contain"
              />
            </div>

            <p className="text-[11px] sm:text-xs md:text-sm text-slate-600 max-w-md px-4 line-clamp-2 leading-tight sm:leading-relaxed">
              {currentItem.pose.description}
            </p>
          </div>
        )}

        {/* Circular Countdown Ring Timer */}
        <div className="relative flex items-center justify-center my-1 sm:my-2 shrink-0">
          <svg viewBox="0 0 100 100" className="w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 transform -rotate-90 shrink-0">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              className="stroke-slate-200"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Animated progress circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              className={`timer-ring-circle ${
                mode === 'rest' ? 'stroke-amber-500' : 'stroke-brand-600'
              }`}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Digital Seconds Display inside circle */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter text-slate-800 font-mono leading-none">
              {timeLeft}
            </span>
            <span className="text-[9px] sm:text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400 mt-0.5 sm:mt-1">
              {mode === 'rest' ? 'REST' : 'SECONDS'}
            </span>
          </div>
        </div>

        {/* Up Next Banner */}
        <div className="w-full max-w-md bg-white/80 rounded-2xl p-2 sm:p-3 border border-slate-200/80 shadow-sm flex items-center justify-between px-3 sm:px-4 shrink-0">
          <div className="flex items-center space-x-2 sm:space-x-2.5">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 h-4 text-brand-600 shrink-0" />
            <div className="text-left">
              <span className="text-[9px] sm:text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                Up Next
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-slate-700 line-clamp-1">{upNext.title}</span>
            </div>
          </div>
          <span className="text-[11px] sm:text-xs font-medium text-slate-500 line-clamp-1 shrink-0 ml-2">{upNext.subtitle}</span>
        </div>
      </div>

      {/* Playback Controls Bar */}
      <div className="max-w-xl mx-auto w-full pb-1 sm:pb-3 shrink-0">
        <div className="bg-white rounded-3xl p-1.5 sm:p-2.5 border border-slate-200/80 shadow-lg flex items-center justify-around">
          {/* Previous Button */}
          <button
            onClick={handlePrevious}
            className="p-2 sm:p-3 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-colors"
            title="Previous stretch"
          >
            <SkipBack className="w-5 h-5 sm:w-6 h-6" />
          </button>

          {/* Play / Pause Main Button */}
          <button
            onClick={togglePausePlay}
            className={`w-12 h-12 sm:w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-xl transition-transform active:scale-95 ${
              mode === 'rest' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-brand-600 hover:bg-brand-700'
            }`}
            title={status === 'running' ? 'Pause workout' : 'Resume workout'}
          >
            {status === 'running' ? (
              <Pause className="w-5 h-5 sm:w-8 h-8 fill-current" />
            ) : (
              <Play className="w-5 h-5 sm:w-8 h-8 fill-current ml-0.5 sm:ml-1" />
            )}
          </button>

          {/* Skip / Next Button */}
          <button
            onClick={handleSkip}
            className="p-2 sm:p-3 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-colors"
            title="Skip stretch"
          >
            <SkipForward className="w-5 h-5 sm:w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
