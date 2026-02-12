
import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import NoiseMixer from './components/NoiseMixer';
import PomodoroTimer from './components/PomodoroTimer';
import StatsDashboard from './components/StatsDashboard';
import SettingsModal from './components/SettingsModal';
import { TimerMode, FocusSession, Settings } from './types';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from './constants';

const App: React.FC = () => {
  // Theme state initialized from localStorage or system preference
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Global settings state
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : { ...DEFAULT_SETTINGS, theme: isDarkMode ? 'dark' : 'light' };
  });

  // Controls visibility of the configuration modal
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Focus history tracking
  const [history, setHistory] = useState<FocusSession[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return saved ? JSON.parse(saved) : [];
  });

  // Effect: Sync history to localStorage when updated
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  }, [history]);

  // Effect: Sync settings to localStorage when updated
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Effect: Update document classes and theme colors with smooth transitions
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      // Dark mode uses a deep slate for a high-end night feel
      document.body.classList.add('bg-slate-900', 'text-slate-100');
      document.body.classList.remove('bg-stone-50', 'text-stone-800');
      localStorage.setItem('theme', 'dark');
      setSettings(prev => ({ ...prev, theme: 'dark' }));
    } else {
      document.documentElement.classList.remove('dark');
      // Light mode uses Stone palette for a warm, cozy "paper-like" feel
      document.body.classList.add('bg-stone-50', 'text-stone-800');
      document.body.classList.remove('bg-slate-900', 'text-slate-100');
      localStorage.setItem('theme', 'light');
      setSettings(prev => ({ ...prev, theme: 'light' }));
    }
  }, [isDarkMode]);

  /**
   * Records completed focus minutes to the current day's history entry.
   */
  const recordFocusTime = useCallback((minutes: number) => {
    const today = new Date().toISOString().split('T')[0];
    setHistory(prev => {
      const existing = prev.find(h => h.date === today);
      if (existing) {
        return prev.map(h => h.date === today ? { ...h, minutes: h.minutes + minutes } : h);
      }
      return [...prev, { date: today, minutes }];
    });
  }, []);

  /**
   * Helper to merge new settings into existing state.
   */
  const handleUpdateSettings = (newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <div className="min-h-screen transition-colors duration-300">
      <Header 
        isDarkMode={isDarkMode} 
        onToggleTheme={() => setIsDarkMode(!isDarkMode)} 
        onOpenSettings={() => setIsSettingsOpen(true)}
      />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Audio mixing controls */}
          <div className="lg:col-span-4 order-2 lg:order-1">
            <NoiseMixer />
          </div>

          {/* Primary focus timer */}
          <div className="lg:col-span-4 order-1 lg:order-2">
            <PomodoroTimer 
              settings={settings} 
              onUpdateSettings={handleUpdateSettings}
              onFocusComplete={() => recordFocusTime(Math.round(settings.focusDuration / 60))}
            />
          </div>

          {/* Productivity analytics */}
          <div className="lg:col-span-4 order-3">
            <StatsDashboard history={history} />
          </div>
        </div>

        <footer className="mt-16 text-center text-slate-400 dark:text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} FocusNoise. Built for deep work.</p>
        </footer>
      </main>

      {/* Settings Modal (Overlay) */}
      {isSettingsOpen && (
        <SettingsModal 
          settings={settings} 
          onUpdate={handleUpdateSettings} 
          onClose={() => setIsSettingsOpen(false)} 
        />
      )}
    </div>
  );
};

export default App;
