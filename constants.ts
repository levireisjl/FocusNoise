
/**
 * Initial values for user settings.
 */
export const DEFAULT_SETTINGS = {
  focusDuration: 25 * 60, // 25 minutes
  breakDuration: 5 * 60,  // 5 minutes
  autoStart: false,
  soundEnabled: false, // Disabled by default as requested
};

/**
 * Definitions for available noise types. 
 * 'pink' is used for Rain as it filters higher frequencies for a softer sound.
 */
export const SOUND_CONFIGS = [
  { id: 'white', name: 'White Noise', type: 'white' as const },
  { id: 'brown', name: 'Brown Noise', type: 'brown' as const },
  { id: 'rain', name: 'Gentle Rain', type: 'pink' as const },
];

/**
 * Keys used for browser local storage persistence.
 */
export const STORAGE_KEYS = {
  HISTORY: 'focus_noise_history',
  SETTINGS: 'focus_noise_settings',
};
