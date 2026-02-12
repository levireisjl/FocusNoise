
import React, { useState } from 'react';
import { Settings } from '../types';

interface SettingsModalProps {
  settings: Settings;
  onUpdate: (newSettings: Partial<Settings>) => void;
  onClose: () => void;
}

/**
 * SettingsModal provides a staging area for configuration changes. 
 * Changes are only applied globally when "Apply Changes" is clicked.
 */
const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onUpdate, onClose }) => {
  // Local state for staging changes
  const [focusMin, setFocusMin] = useState(Math.round(settings.focusDuration / 60));
  const [breakMin, setBreakMin] = useState(Math.round(settings.breakDuration / 60));
  const [autoStart, setAutoStart] = useState(settings.autoStart);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);

  /**
   * Synchronizes local staging state back to the main App state.
   */
  const handleSave = () => {
    onUpdate({
      focusDuration: focusMin * 60,
      breakDuration: breakMin * 60,
      autoStart: autoStart,
      soundEnabled: soundEnabled,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Semi-transparent backdrop with smooth fade-in */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-300 animate-in fade-in" 
        onClick={onClose}
      />
      
      {/* Main Container with smooth entrance animation and warm cozy styling */}
      <div className="relative bg-white dark:bg-slate-800 rounded-[32px] w-full max-w-md p-8 shadow-2xl border border-stone-200 dark:border-slate-700 animate-in fade-in zoom-in slide-in-from-bottom-4 duration-300 ease-out">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-stone-800 dark:text-white">Settings</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-slate-700 text-stone-400 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-8">
          {/* Duration Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-stone-600 dark:text-slate-300">Focus Duration</label>
                <span className="text-sm font-bold text-blue-500">{focusMin} min</span>
              </div>
              <input 
                type="range"
                min="1"
                max="60"
                step="1"
                value={focusMin}
                onChange={(e) => setFocusMin(parseInt(e.target.value))}
                className="w-full h-2 bg-stone-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-stone-600 dark:text-slate-300">Break Duration</label>
                <span className="text-sm font-bold text-emerald-500">{breakMin} min</span>
              </div>
              <input 
                type="range"
                min="1"
                max="30"
                step="1"
                value={breakMin}
                onChange={(e) => setBreakMin(parseInt(e.target.value))}
                className="w-full h-2 bg-stone-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>

          {/* Behavior Toggles */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-stone-50 dark:bg-slate-700/50 rounded-2xl">
              <div>
                <p className="text-sm font-bold text-stone-800 dark:text-white">Auto-start Sessions</p>
                <p className="text-xs text-stone-500 dark:text-slate-400">Automatically cycle between focus and break</p>
              </div>
              <button 
                onClick={() => setAutoStart(!autoStart)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                  autoStart ? 'bg-blue-500' : 'bg-stone-300 dark:bg-slate-600'
                }`}
              >
                <span 
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                    autoStart ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-stone-50 dark:bg-slate-700/50 rounded-2xl">
              <div>
                <p className="text-sm font-bold text-stone-800 dark:text-white">Sound Notifications</p>
                <p className="text-xs text-stone-500 dark:text-slate-400">Play a chime when session ends</p>
              </div>
              <button 
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                  soundEnabled ? 'bg-blue-500' : 'bg-stone-300 dark:bg-slate-600'
                }`}
              >
                <span 
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                    soundEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <button 
            onClick={handleSave}
            className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] active:scale-95"
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
