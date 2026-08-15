import React, { useState } from 'react';
import { 
  Heart, 
  Flame, 
  Sun, 
  CheckCircle2, 
  Share2, 
  Volume2, 
  VolumeX, 
  MapPin, 
  Clock, 
  MessageSquareQuote,
  Sparkles,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Apology, CardTheme } from '../types';
import { audioSynth } from '../utils/audioSynth';

interface ApologyCardProps {
  apology: Apology;
  onReact: (id: string, type: 'forgive' | 'hearYou' | 'warmth' | 'candle') => void;
  onOpenLetterView: (apology: Apology) => void;
  isDarkMode: boolean;
}

const themeClasses: Record<CardTheme, {
  light: string;
  dark: string;
  badge: string;
  accent: string;
}> = {
  parchment: {
    light: 'bg-[#faf6ee] border-[#e8dfcf] text-[#332b24] shadow-xs',
    dark: 'bg-[#1e1c19] border-[#38332c] text-[#ece4d9] shadow-md',
    badge: 'bg-amber-900/10 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300 border-amber-800/15',
    accent: '#b45309'
  },
  midnight: {
    light: 'bg-[#f0f4f8] border-[#d2dce6] text-[#1b2533] shadow-xs',
    dark: 'bg-[#131923] border-[#223044] text-[#e0e8f3] shadow-md',
    badge: 'bg-blue-900/10 text-blue-900 dark:bg-blue-400/15 dark:text-blue-300 border-blue-800/15',
    accent: '#3b82f6'
  },
  rosewater: {
    light: 'bg-[#fdf3f3] border-[#ebd3d3] text-[#3d2121] shadow-xs',
    dark: 'bg-[#211417] border-[#44232b] text-[#f5d9de] shadow-md',
    badge: 'bg-rose-900/10 text-rose-900 dark:bg-rose-400/15 dark:text-rose-300 border-rose-800/15',
    accent: '#e11d48'
  },
  emerald: {
    light: 'bg-[#f2f7f3] border-[#d3e3d6] text-[#1e2f22] shadow-xs',
    dark: 'bg-[#121e16] border-[#243d2c] text-[#d6ede0] shadow-md',
    badge: 'bg-emerald-900/10 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-300 border-emerald-800/15',
    accent: '#059669'
  },
  dusk: {
    light: 'bg-[#f7f3f9] border-[#e0d6e6] text-[#2c1f38] shadow-xs',
    dark: 'bg-[#1c1424] border-[#362547] text-[#eddff7] shadow-md',
    badge: 'bg-purple-900/10 text-purple-900 dark:bg-purple-400/15 dark:text-purple-300 border-purple-800/15',
    accent: '#8b5cf6'
  },
  slate: {
    light: 'bg-[#f5f5f5] border-[#dcdcdc] text-[#242424] shadow-xs',
    dark: 'bg-[#181818] border-[#333333] text-[#e6e6e6] shadow-md',
    badge: 'bg-stone-900/10 text-stone-900 dark:bg-stone-400/15 dark:text-stone-300 border-stone-800/15',
    accent: '#57534e'
  }
};

const categoryLabels: Record<string, string> = {
  love: 'Love & Heartbreak',
  family: 'Family & Kin',
  friendship: 'Friendship',
  self: 'Self-Forgiveness',
  unspoken: 'Unspoken Regrets',
  work: 'Life & Work',
  wholesome: 'Wholesome & Pets'
};

export const ApologyCard: React.FC<ApologyCardProps> = ({
  apology,
  onReact,
  onOpenLetterView,
  isDarkMode,
}) => {
  const [isReading, setIsReading] = useState(false);
  const [copied, setCopied] = useState(false);

  const themeConfig = themeClasses[apology.theme || 'parchment'];

  const timeAgo = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return 'just now';
    }
  };

  const handleSpeech = () => {
    if (!('speechSynthesis' in window)) return;

    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `To ${apology.to}. From ${apology.from}. ${apology.message}`
    );
    utterance.rate = 0.88;
    utterance.pitch = 0.95;
    
    // Select warm voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Google')));
    if (englishVoice) utterance.voice = englishVoice;

    utterance.onend = () => setIsReading(false);
    utterance.onerror = () => setIsReading(false);

    window.speechSynthesis.speak(utterance);
    setIsReading(true);
  };

  const handleReactionClick = (e: React.MouseEvent, type: 'forgive' | 'hearYou' | 'warmth' | 'candle') => {
    onReact(apology.id, type);
    audioSynth.playChime();

    if (type === 'forgive') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;
      confetti({
        particleCount: 28,
        spread: 55,
        origin: { x, y },
        colors: ['#f43f5e', '#fb7185', '#fda4af', '#fef08a'],
        ticks: 200,
        gravity: 0.8,
        scalar: 0.8
      });
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}${window.location.pathname}#letter-${apology.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article
      id={`apology-card-${apology.id}`}
      className={`group relative rounded-3xl p-6 sm:p-7 border transition-all duration-300 hover:shadow-lg ${
        isDarkMode ? themeConfig.dark : themeConfig.light
      }`}
    >
      {/* Decorative top ribbon */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${themeConfig.badge}`}>
              {categoryLabels[apology.category] || apology.category}
            </span>
            <span className="flex items-center text-xs text-stone-500 dark:text-stone-400">
              <MapPin className="w-3 h-3 mr-1 opacity-70" />
              {apology.location}
            </span>
            <span className="text-stone-400 dark:text-stone-600 text-xs">•</span>
            <span className="flex items-center text-xs text-stone-500 dark:text-stone-400">
              <Clock className="w-3 h-3 mr-1 opacity-70" />
              {timeAgo(apology.timestamp)}
            </span>
          </div>

          <div className="mt-2 text-xs font-semibold tracking-wide uppercase text-stone-500 dark:text-stone-400 flex items-center space-x-1.5">
            <span>To: <strong className="text-stone-800 dark:text-stone-200">{apology.to}</strong></span>
            <span>—</span>
            <span>From: <strong className="text-stone-700 dark:text-stone-300 font-normal">{apology.from}</strong></span>
          </div>
        </div>

        {/* Read aloud & Share buttons */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={handleSpeech}
            className="p-2 rounded-full hover:bg-stone-200/60 dark:hover:bg-stone-800/80 transition-colors text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
            title={isReading ? "Stop Audio" : "Listen softly to this apology"}
          >
            {isReading ? (
              <VolumeX className="w-4 h-4 text-amber-600 animate-pulse" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          
          <button
            onClick={handleShare}
            className="p-2 rounded-full hover:bg-stone-200/60 dark:hover:bg-stone-800/80 transition-colors text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200"
            title="Copy Direct Link to Letter"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {copied && (
            <span className="absolute top-3 right-16 text-[10px] bg-stone-900 text-white px-2 py-1 rounded-md shadow-md">
              Copied Link!
            </span>
          )}
        </div>
      </div>

      {/* Message Text with literary quotation formatting */}
      <div className="relative my-4">
        <MessageSquareQuote className="w-6 h-6 text-stone-300 dark:text-stone-700 absolute -top-2 -left-1 pointer-events-none opacity-40" />
        <p className="font-serif-literary text-lg sm:text-[19px] leading-relaxed pl-5 italic tracking-normal text-stone-800 dark:text-stone-100">
          "{apology.message}"
        </p>
      </div>

      {/* Recipient Response Badge (if response exists) */}
      {apology.recipientResponse && (
        <div className="my-4 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-start space-x-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
          <div className="text-xs">
            <div className="font-semibold text-emerald-900 dark:text-emerald-200">
              Response from {apology.recipientResponse.fromName || apology.to}:
              <span className="ml-1.5 font-normal capitalize inline-block px-1.5 py-0.2 bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 rounded text-[10px]">
                {apology.recipientResponse.status === 'forgiven' ? 'Apology Forgiven' : 'Heard & Acknowledged'}
              </span>
            </div>
            {apology.recipientResponse.note && (
              <p className="mt-1 text-emerald-800 dark:text-emerald-300 italic">
                "{apology.recipientResponse.note}"
              </p>
            )}
          </div>
        </div>
      )}

      {/* Bottom Actions & Reactions */}
      <div className="mt-6 pt-4 border-t border-stone-300/40 dark:border-stone-800/60 flex flex-wrap items-center justify-between gap-3">
        
        {/* Empathy Reaction Triggers */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 flex-wrap gap-y-2">
          
          {/* I Forgive You */}
          <button
            id={`btn-forgive-${apology.id}`}
            onClick={(e) => handleReactionClick(e, 'forgive')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center space-x-1.5 ${
              apology.userReacted?.forgive
                ? 'bg-rose-500 text-white shadow-xs scale-105'
                : 'bg-stone-200/60 dark:bg-stone-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 text-stone-700 dark:text-stone-300'
            }`}
            title="Offer your forgiveness"
          >
            <Heart className={`w-3.5 h-3.5 ${apology.userReacted?.forgive ? 'fill-white' : 'text-rose-500'}`} />
            <span>I Forgive You</span>
            <span className="font-mono text-[11px] opacity-80">({apology.reactions.forgive})</span>
          </button>

          {/* I Hear You */}
          <button
            id={`btn-hearyou-${apology.id}`}
            onClick={(e) => handleReactionClick(e, 'hearYou')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center space-x-1.5 ${
              apology.userReacted?.hearYou
                ? 'bg-blue-500 text-white shadow-xs scale-105'
                : 'bg-stone-200/60 dark:bg-stone-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400 text-stone-700 dark:text-stone-300'
            }`}
            title="Let them know their words were witnessed"
          >
            <CheckCircle2 className={`w-3.5 h-3.5 ${apology.userReacted?.hearYou ? 'text-white' : 'text-blue-500'}`} />
            <span>I Hear You</span>
            <span className="font-mono text-[11px] opacity-80">({apology.reactions.hearYou})</span>
          </button>

          {/* Send Warmth */}
          <button
            id={`btn-warmth-${apology.id}`}
            onClick={(e) => handleReactionClick(e, 'warmth')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center space-x-1.5 ${
              apology.userReacted?.warmth
                ? 'bg-amber-500 text-white shadow-xs scale-105'
                : 'bg-stone-200/60 dark:bg-stone-800/80 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600 dark:hover:text-amber-400 text-stone-700 dark:text-stone-300'
            }`}
            title="Send peace and warmth"
          >
            <Sun className={`w-3.5 h-3.5 ${apology.userReacted?.warmth ? 'text-white' : 'text-amber-500'}`} />
            <span>Warmth</span>
            <span className="font-mono text-[11px] opacity-80">({apology.reactions.warmth})</span>
          </button>

          {/* Light a Candle */}
          <button
            id={`btn-candle-${apology.id}`}
            onClick={(e) => handleReactionClick(e, 'candle')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center space-x-1.5 ${
              apology.userReacted?.candle
                ? 'bg-orange-500 text-white shadow-xs scale-105'
                : 'bg-stone-200/60 dark:bg-stone-800/80 hover:bg-orange-50 dark:hover:bg-orange-950/40 hover:text-orange-600 dark:hover:text-orange-400 text-stone-700 dark:text-stone-300'
            }`}
            title="Light a gentle vigil candle"
          >
            <Flame className={`w-3.5 h-3.5 candle-flame ${apology.userReacted?.candle ? 'text-white' : 'text-orange-500'}`} />
            <span>Candle</span>
            <span className="font-mono text-[11px] opacity-80">({apology.reactions.candle})</span>
          </button>
        </div>

        {/* View Sealed Envelope / Dedicated Letter Page */}
        <button
          onClick={() => onOpenLetterView(apology)}
          className="text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 flex items-center space-x-1 py-1 hover:underline transition-colors"
        >
          <span>Open Sealed Letter</span>
          <ExternalLink className="w-3 h-3 ml-0.5" />
        </button>

      </div>
    </article>
  );
};
