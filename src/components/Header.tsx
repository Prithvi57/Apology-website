import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Flame, 
  Feather, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Moon, 
  Sun, 
  Globe2, 
  Compass, 
  Wind,
  Plus
} from 'lucide-react';
import { audioSynth } from '../utils/audioSynth';

interface HeaderProps {
  activeTab: 'feed' | 'constellation' | 'burn' | 'compass' | 'sakshi';
  setActiveTab: (tab: 'feed' | 'constellation' | 'burn' | 'compass' | 'sakshi') => void;
  onOpenCreate: () => void;
  onOpenBurn: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  totalForgiven: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenCreate,
  onOpenBurn,
  isDarkMode,
  setIsDarkMode,
  totalForgiven,
}) => {
  const [onlineSouls, setOnlineSouls] = useState(1430);
  const [currentAudio, setCurrentAudio] = useState<'none' | 'rain' | 'piano' | 'ocean' | 'vinyl'>('none');
  const [volume, setVolume] = useState(0.35);
  const [showAudioMenu, setShowAudioMenu] = useState(false);

  // Subtle natural fluctuation of souls online
  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineSouls((prev) => prev + Math.floor(Math.random() * 5) - 2);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleTrackChange = (track: 'none' | 'rain' | 'piano' | 'ocean' | 'vinyl') => {
    setCurrentAudio(track);
    audioSynth.playTrack(track);
    audioSynth.setVolume(volume);
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    audioSynth.setVolume(newVol);
  };

  return (
    <header 
      id="main-app-header" 
      className={`sticky top-0 z-40 transition-colors duration-300 border-b backdrop-blur-md ${
        isDarkMode 
          ? 'bg-[#121110]/90 border-stone-800 text-stone-200' 
          : 'bg-[#faf8f5]/90 border-stone-200/80 text-stone-800'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo and Live Status */}
          <div className="flex items-center space-x-4">
            <button
              id="logo-button"
              onClick={() => setActiveTab('feed')}
              className="flex items-center space-x-3 text-left group focus:outline-none"
            >
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-xs ${
                isDarkMode 
                  ? 'bg-amber-900/30 border border-amber-700/40 text-amber-300' 
                  : 'bg-amber-100/70 border border-amber-300/60 text-amber-800'
              }`}>
                <Feather className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-display font-bold text-xl tracking-tight">
                    Live Apology
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wide uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                    Live
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 hidden sm:block">
                  A sanctuary for forgiveness & unspoken words
                </p>
              </div>
            </button>

            {/* Micro Live Stats */}
            <div className={`hidden lg:flex items-center space-x-3 pl-4 border-l ${
              isDarkMode ? 'border-stone-800 text-stone-400' : 'border-stone-200 text-stone-500'
            } text-xs`}>
              <span className="flex items-center space-x-1">
                <Globe2 className="w-3.5 h-3.5 text-stone-400" />
                <span><strong className="text-stone-700 dark:text-stone-200">{onlineSouls.toLocaleString()}</strong> souls listening</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                <span><strong className="text-stone-700 dark:text-stone-200">{(totalForgiven + 14890).toLocaleString()}</strong> forgiven</span>
              </span>
            </div>
          </div>

          {/* Navigation Pills */}
          <nav id="header-navigation" className="hidden md:flex items-center p-1 rounded-full border border-stone-300/50 dark:border-stone-800 bg-stone-100/60 dark:bg-stone-900/60 text-xs font-medium">
            <button
              id="nav-feed-tab"
              onClick={() => setActiveTab('feed')}
              className={`px-3.5 py-1.5 rounded-full transition-all flex items-center space-x-1.5 ${
                activeTab === 'feed'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <Feather className="w-3.5 h-3.5" />
              <span>Live Sanctuary</span>
            </button>

            <button
              id="nav-sakshi-tab"
              onClick={() => setActiveTab('sakshi')}
              className={`px-3.5 py-1.5 rounded-full transition-all flex items-center space-x-1.5 font-semibold ${
                activeTab === 'sakshi'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-sm'
                  : 'text-pink-600 dark:text-pink-400 hover:text-pink-700 dark:hover:text-pink-300 hover:bg-pink-100/40 dark:hover:bg-pink-950/30'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${activeTab === 'sakshi' ? 'fill-white text-white' : 'fill-pink-500 text-pink-500'} animate-pulse`} />
              <span>Sakshi Jaana 💕</span>
            </button>

            <button
              id="nav-constellation-tab"
              onClick={() => setActiveTab('constellation')}
              className={`px-3.5 py-1.5 rounded-full transition-all flex items-center space-x-1.5 ${
                activeTab === 'constellation'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apology Constellation</span>
            </button>

            <button
              id="nav-burn-tab"
              onClick={() => setActiveTab('burn')}
              className={`px-3.5 py-1.5 rounded-full transition-all flex items-center space-x-1.5 ${
                activeTab === 'burn'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Unsent & Burned</span>
            </button>

            <button
              id="nav-compass-tab"
              onClick={() => setActiveTab('compass')}
              className={`px-3.5 py-1.5 rounded-full transition-all flex items-center space-x-1.5 ${
                activeTab === 'compass'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Sincerity Compass</span>
            </button>
          </nav>

          {/* Action buttons, Ambient audio, Theme */}
          <div className="flex items-center space-x-2.5">
            
            {/* Ambient Soundscape Controller */}
            <div className="relative">
              <button
                id="ambient-sound-toggle-btn"
                onClick={() => setShowAudioMenu(!showAudioMenu)}
                className={`p-2.5 rounded-full border transition-colors flex items-center space-x-1.5 text-xs ${
                  currentAudio !== 'none'
                    ? 'border-amber-400/80 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                    : 'border-stone-300/70 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800/80'
                }`}
                title="Ambient Soundscape"
              >
                {currentAudio === 'none' ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4 animate-pulse" />
                )}
                <span className="hidden sm:inline capitalize">
                  {currentAudio === 'none' ? 'Ambience' : currentAudio}
                </span>
              </button>

              {showAudioMenu && (
                <div className={`absolute right-0 mt-2 w-64 p-3.5 rounded-2xl shadow-xl border z-50 transition-all ${
                  isDarkMode 
                    ? 'bg-[#1c1a18] border-stone-800 text-stone-200' 
                    : 'bg-white border-stone-200 text-stone-800'
                }`}>
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-200 dark:border-stone-800">
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Soothing Ambience
                    </span>
                    {currentAudio !== 'none' && (
                      <button
                        onClick={() => handleTrackChange('none')}
                        className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline"
                      >
                        Mute
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5 mb-3">
                    {[
                      { id: 'piano', name: 'Peaceful Piano Chords', desc: 'Meditative synth pentatonic tones' },
                      { id: 'rain', name: 'Rain on Window', desc: 'Soft falling brown noise' },
                      { id: 'ocean', name: 'Gentle Ocean Shore', desc: 'Rhythmic shore wave tide' },
                      { id: 'vinyl', name: 'Warm Tape & Vinyl', desc: 'Nostalgic subtle crackle' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleTrackChange(item.id as 'rain' | 'piano' | 'ocean' | 'vinyl')}
                        className={`w-full text-left p-2 rounded-xl text-xs transition-colors flex items-center justify-between ${
                          currentAudio === item.id
                            ? 'bg-amber-100/70 dark:bg-amber-900/30 text-amber-900 dark:text-amber-200 font-medium'
                            : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
                        }`}
                      >
                        <div>
                          <div>{item.name}</div>
                          <div className="text-[10px] text-stone-500">{item.desc}</div>
                        </div>
                        {currentAudio === item.id && (
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                        )}
                      </button>
                    ))}
                  </div>

                  {currentAudio !== 'none' && (
                    <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
                      <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1">
                        <span>Volume</span>
                        <span>{Math.round(volume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={volume}
                        onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg appearance-none cursor-pointer accent-amber-600"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Dark / Light Toggle */}
            <button
              id="theme-toggle-btn"
              onClick={() => setIsDarkMode((prev) => !prev)}
              className={`p-2.5 rounded-full border transition-colors ${
                isDarkMode 
                  ? 'border-stone-800 text-amber-300 hover:bg-stone-800' 
                  : 'border-stone-300/70 text-stone-600 hover:bg-stone-100'
              }`}
              title="Toggle Serene Night Mode"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Release Regret Button */}
            <button
              id="burn-regret-trigger-btn"
              onClick={onOpenBurn}
              className={`hidden sm:inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full border text-xs font-medium transition-all ${
                isDarkMode
                  ? 'border-stone-800 text-stone-300 hover:bg-stone-800 hover:border-stone-700'
                  : 'border-stone-300 text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>Burn a Regret</span>
            </button>

            {/* Write Apology Primary CTA */}
            <button
              id="write-apology-cta-btn"
              onClick={onOpenCreate}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-medium shadow-sm transition-all hover:shadow-md active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Speak Your Apology</span>
            </button>
          </div>

        </div>

        {/* Mobile secondary tab bar */}
        <div className="flex md:hidden items-center justify-around py-2.5 border-t border-stone-200 dark:border-stone-800 text-xs">
          <button
            onClick={() => setActiveTab('feed')}
            className={`flex items-center space-x-1 py-1 px-2 rounded-full ${
              activeTab === 'feed' ? 'bg-amber-100 dark:bg-stone-800 font-semibold' : 'text-stone-500'
            }`}
          >
            <Feather className="w-3.5 h-3.5" />
            <span>Feed</span>
          </button>
          <button
            onClick={() => setActiveTab('sakshi')}
            className={`flex items-center space-x-1 py-1 px-2.5 rounded-full font-bold ${
              activeTab === 'sakshi' ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white' : 'text-pink-500'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Sakshi 💖</span>
          </button>
          <button
            onClick={() => setActiveTab('constellation')}
            className={`flex items-center space-x-1 py-1 px-2 rounded-full ${
              activeTab === 'constellation' ? 'bg-amber-100 dark:bg-stone-800 font-semibold' : 'text-stone-500'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Stars</span>
          </button>
          <button
            onClick={() => setActiveTab('burn')}
            className={`flex items-center space-x-1 py-1 px-2 rounded-full ${
              activeTab === 'burn' ? 'bg-amber-100 dark:bg-stone-800 font-semibold' : 'text-stone-500'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span>Burn</span>
          </button>
          <button
            onClick={() => setActiveTab('compass')}
            className={`flex items-center space-x-1 py-1 px-2 rounded-full ${
              activeTab === 'compass' ? 'bg-amber-100 dark:bg-stone-800 font-semibold' : 'text-stone-500'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Guide</span>
          </button>
        </div>
      </div>
    </header>
  );
};
