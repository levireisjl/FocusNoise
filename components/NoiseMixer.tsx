
import React, { useState, useCallback } from 'react';
import { SOUND_CONFIGS } from '../constants';
import { noiseEngine } from '../utils/audioEngine';

/**
 * NoiseMixer allows users to play multiple ambient sounds simultaneously.
 */
const NoiseMixer: React.FC = () => {
  // Local UI state for sound toggles and volume levels
  const [activeSounds, setActiveSounds] = useState<Record<string, { volume: number, isPlaying: boolean }>>(
    SOUND_CONFIGS.reduce((acc, config) => ({
      ...acc,
      [config.id]: { volume: 0.5, isPlaying: false }
    }), {})
  );

  /**
   * Toggles an individual sound source on or off.
   */
  const toggleSound = useCallback((id: string, type: 'white' | 'brown' | 'pink') => {
    setActiveSounds(prev => {
      const current = prev[id];
      const nextPlaying = !current.isPlaying;
      
      if (nextPlaying) {
        noiseEngine.play(id, type, current.volume);
      } else {
        noiseEngine.stop(id);
      }

      return {
        ...prev,
        [id]: { ...current, isPlaying: nextPlaying }
      };
    });
  }, []);

  /**
   * Updates the volume of a sound while it's playing.
   */
  const handleVolumeChange = useCallback((id: string, volume: number) => {
    setActiveSounds(prev => {
      const updated = { ...prev, [id]: { ...prev[id], volume } };
      if (updated[id].isPlaying) {
        noiseEngine.updateVolume(id, volume);
      }
      return updated;
    });
  }, []);

  /**
   * Stops all audio engine instances and resets UI state.
   */
  const stopAll = () => {
    noiseEngine.stopAll();
    setActiveSounds(prev => {
      const newState = { ...prev };
      Object.keys(newState).forEach(key => {
        newState[key].isPlaying = false;
      });
      return newState;
    });
  };

  const isAnyPlaying = Object.values(activeSounds).some(s => s.isPlaying);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-stone-200 dark:border-slate-700 transition-colors duration-300">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-stone-800 dark:text-white">Sound Mixer</h2>
        {isAnyPlaying && (
          <button 
            onClick={stopAll}
            className="text-sm text-blue-500 hover:text-blue-600 font-medium transition-colors"
          >
            Mute All
          </button>
        )}
      </div>

      <div className="space-y-6">
        {SOUND_CONFIGS.map(sound => (
          <div key={sound.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-stone-600 dark:text-slate-300">{sound.name}</label>
              <button 
                onClick={() => toggleSound(sound.id, sound.type)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                  activeSounds[sound.id].isPlaying 
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' 
                    : 'bg-stone-100 dark:bg-slate-700 text-stone-400 dark:text-slate-500'
                }`}
              >
                {activeSounds[sound.id].isPlaying ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                )}
              </button>
            </div>
            <input 
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={activeSounds[sound.id].volume}
              onChange={(e) => handleVolumeChange(sound.id, parseFloat(e.target.value))}
              className="w-full h-1.5 bg-stone-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        ))}
      </div>
      
      <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
        <p className="text-xs text-blue-600 dark:text-blue-400 leading-relaxed font-medium">
          Mix sounds to create your ideal focus environment. Combine White Noise with Rain for a cozy workspace.
        </p>
      </div>
    </div>
  );
};

export default NoiseMixer;
