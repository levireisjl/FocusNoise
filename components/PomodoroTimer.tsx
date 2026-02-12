
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TimerMode, Settings } from '../types';

interface PomodoroTimerProps {
  settings: Settings;
  onFocusComplete: () => void;
  onUpdateSettings: (newSettings: Partial<Settings>) => void;
}

/**
 * PomodoroTimer manages the countdown, mode switching, and session tracking.
 * It also features a "Progressive Overload" suggestion when a session finishes.
 */
const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ settings, onFocusComplete, onUpdateSettings }) => {
  const [mode, setMode] = useState<TimerMode>(TimerMode.FOCUS);
  const [timeLeft, setTimeLeft] = useState<number>(settings.focusDuration);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [showOverload, setShowOverload] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  /**
   * Resets the timer to the current mode's default duration.
   */
  const resetTimer = useCallback(() => {
    setIsActive(false);
    setTimeLeft(mode === TimerMode.FOCUS ? settings.focusDuration : settings.breakDuration);
    if (timerRef.current) clearInterval(timerRef.current);
    setShowOverload(false);
  }, [mode, settings]);

  // Sync timeLeft if settings change while timer is inactive
  useEffect(() => {
    if (!isActive) {
      setTimeLeft(mode === TimerMode.FOCUS ? settings.focusDuration : settings.breakDuration);
    }
  }, [mode, settings, isActive]);

  // Main timer loop effect
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Logic for when timer hits zero
      if (timerRef.current) clearInterval(timerRef.current);
      
      // Feedback sound - only play if enabled in settings
      if (settings.soundEnabled) {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.play().catch(() => {});
      }

      if (mode === TimerMode.FOCUS) {
        onFocusComplete();
        setMode(TimerMode.BREAK);
        setShowOverload(true); // Trigger "Mind is a muscle" suggestion
      } else {
        setMode(TimerMode.FOCUS);
        setShowOverload(false);
      }
      
      // Auto-start next session if enabled in settings
      setIsActive(settings.autoStart);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, mode, onFocusComplete, settings.autoStart, settings.soundEnabled]);

  const toggleTimer = () => {
    setIsActive(!isActive);
    if (showOverload) setShowOverload(false);
  };

  /**
   * Formats seconds into MM:SS string.
   */
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  /**
   * Updates global settings with 5 extra minutes of focus time.
   */
  const handleAddMinutes = () => {
    onUpdateSettings({ focusDuration: settings.focusDuration + (5 * 60) });
    setShowOverload(false);
  };

  // Progress circle math
  const progress = 1 - (timeLeft / (mode === TimerMode.FOCUS ? settings.focusDuration : settings.breakDuration));
  const radius = 100;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-800 rounded-[40px] shadow-sm border border-stone-200 dark:border-slate-700 overflow-hidden min-h-[480px] transition-colors duration-300">
      
      {/* Progressive Overload Suggestion Overlay: Appears when a focus block ends */}
      {showOverload && (
        <div className="absolute inset-0 z-10 bg-white/95 dark:bg-slate-800/95 flex flex-col items-center justify-center p-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-6 text-blue-500">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-stone-800 dark:text-white mb-2 italic px-4">
            "The mind is a muscle, let's progressive overload our focus."
          </h3>
          <p className="text-sm text-stone-500 dark:text-stone-400 mb-8 max-w-xs">
            Great session! Ready to push your limits by adding 5 minutes to your next focus block?
          </p>
          <div className="flex flex-col space-y-3 w-full max-w-[200px]">
            <button 
              onClick={handleAddMinutes}
              className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02]"
            >
              Add 5 Minutes
            </button>
            <button 
              onClick={() => setShowOverload(false)}
              className="w-full py-3 bg-stone-100 dark:bg-slate-700 text-stone-500 dark:text-slate-400 rounded-2xl font-semibold transition-colors"
            >
              Maybe later
            </button>
          </div>
        </div>
      )}

      {/* Mode Selectors */}
      <div className="flex space-x-2 mb-8 p-1 bg-stone-100 dark:bg-slate-700 rounded-2xl">
        <button 
          onClick={() => { setMode(TimerMode.FOCUS); setShowOverload(false); }}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            mode === TimerMode.FOCUS 
              ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-white shadow-sm' 
              : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
          }`}
        >
          Focus
        </button>
        <button 
          onClick={() => { setMode(TimerMode.BREAK); setShowOverload(false); }}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            mode === TimerMode.BREAK 
              ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-white shadow-sm' 
              : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
          }`}
        >
          Break
        </button>
      </div>

      {/* Visual Progress Ring */}
      <div className="relative flex items-center justify-center mb-10 w-[240px] h-[240px]">
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 240 240">
          <circle
            cx="120"
            cy="120"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-stone-100 dark:text-slate-700"
          />
          <circle
            cx="120"
            cy="120"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round"
            className={`transition-all duration-300 ease-linear ${
              mode === TimerMode.FOCUS ? 'text-blue-500' : 'text-emerald-500'
            }`}
          />
        </svg>
        
        {/* Countdown digits */}
        <div className="flex flex-col items-center justify-center text-center">
          <span className="text-6xl font-bold tracking-tight text-stone-800 dark:text-white tabular-nums leading-none">
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs font-bold text-stone-400 uppercase tracking-[0.2em] mt-3">
            {mode === TimerMode.FOCUS ? 'Focus' : 'Break'}
          </span>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex items-center space-x-4">
        <button 
          onClick={resetTimer}
          className="p-4 rounded-2xl bg-stone-100 dark:bg-slate-700 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-slate-600 transition-colors"
          aria-label="Reset"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
        
        <button 
          onClick={toggleTimer}
          className={`px-10 py-4 rounded-3xl font-bold text-white shadow-xl transition-all hover:scale-105 active:scale-95 ${
            isActive 
              ? 'bg-slate-800 dark:bg-slate-600 shadow-slate-400/20' 
              : 'bg-blue-500 shadow-blue-500/30'
          }`}
        >
          {isActive ? 'Pause' : 'Start Session'}
        </button>
      </div>
    </div>
  );
};

export default PomodoroTimer;
