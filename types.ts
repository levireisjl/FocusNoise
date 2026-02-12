
/**
 * Defines the possible states for the countdown timer.
 */
export enum TimerMode {
  FOCUS = 'FOCUS',
  BREAK = 'BREAK'
}

/**
 * Represents a single day's productivity data.
 */
export interface FocusSession {
  date: string; // ISO format: YYYY-MM-DD
  minutes: number; // Total focused minutes accumulated on this date
}

/**
 * Represents the state of an individual sound in the mixer.
 */
export interface SoundState {
  id: string;
  name: string;
  volume: number; // Range [0, 1]
  isPlaying: boolean;
  type: 'white' | 'brown' | 'pink' | 'rain';
}

/**
 * Global application settings persisted in localStorage.
 */
export interface Settings {
  focusDuration: number; // In seconds
  breakDuration: number; // In seconds
  autoStart: boolean; // Whether to automatically transition between sessions
  soundEnabled: boolean; // Whether to play a sound when the timer finishes
  theme: 'light' | 'dark';
}
