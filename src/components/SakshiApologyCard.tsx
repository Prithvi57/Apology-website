import React, { useState } from 'react';
import { 
  Heart, 
  Sparkles, 
  Smile, 
  Frown, 
  RotateCcw, 
  CheckCircle2, 
  Award, 
  Send,
  Quote,
  Mail,
  Feather,
  RefreshCw,
  Camera
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioSynth } from '../utils/audioSynth';

interface SakshiApologyCardProps {
  isDarkMode: boolean;
  onOpenLetterView?: (apologyId: string) => void;
}

const ROMANTIC_QUOTES = [
  {
    quote: "Whatever our souls are made of, yours and mine are the same.",
    author: "Emily Brontë",
    note: "Forever and always connected with you, Sakshi 💖"
  },
  {
    quote: "I love you without knowing how, or when, or from where. I love you simply, without problems or pride.",
    author: "Pablo Neruda",
    note: "Just pure, unconditional love for my Jaana ❤️"
  },
  {
    quote: "You have bewitched me, body and soul, and I love, I love, I love you.",
    author: "Jane Austen",
    note: "Always completely captivated by you ✨"
  },
  {
    quote: "In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine.",
    author: "Maya Angelou",
    note: "You are irreplaceable, Sakshi 💕"
  },
  {
    quote: "I saw that you were perfect, and so I loved you. Then I saw that you were not perfect and I loved you even more.",
    author: "Angelita Lim",
    note: "I cherish every single thing about you 🥰"
  },
  {
    quote: "If I know what love is, it is because of you.",
    author: "Hermann Hesse",
    note: "My heart learned to love because of you, jaana 🌹"
  },
  {
    quote: "You are my today and all of my tomorrows.",
    author: "Leo Christopher",
    note: "Every moment with you is a dream come true ❤️"
  },
  {
    quote: "Loved you yesterday, love you still, always have, always will.",
    author: "Elaine Davis",
    note: "Forever your biggest cheerleader and admirer 💫"
  }
];

export const SakshiApologyCard: React.FC<SakshiApologyCardProps> = ({ isDarkMode }) => {
  const [hasForgiven, setHasForgiven] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [cryingParticles, setCryingParticles] = useState<{ id: number; left: number; emoji: string }[]>([]);
  const [customJaanaMessage, setCustomJaanaMessage] = useState('');
  const [sentSweetNote, setSentSweetNote] = useState(false);
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);

  // Dynamic pleading phrases for the 'No' button
  const noButtonPhrases = [
    "No 💔",
    "No 😭 (Are you really sure, Sakshi?)",
    "No 🥺 (Please Sakshi jaana maan jao na 😭)",
    "No 💔 (Look how big the Yes button is getting! 😭)",
    "No 😿 (Mera dil toot jayega jaana 😭😭)",
    "No 🥺 (Ek chota sa maaf kardo please 😭💔)",
    "No 😭 (You have to click Yes now jaana! 🥺👉)",
    "No 😭😭 (I won't give up until you forgive me jaana!)",
    "No 🥺 (Sakshi pleaseee 😭😭💖)",
    "No 😭 (Pretty please with cherry on top jaana? 🍒🥺)"
  ];

  // Calculate the scale and padding for the 'Yes' button as 'No' gets clicked
  const yesButtonScale = Math.min(1 + noCount * 0.22, 2.6);
  const yesButtonExtraPadding = Math.min(noCount * 4, 28);

  const handleNoClick = () => {
    const nextCount = noCount + 1;
    setNoCount(nextCount);
    audioSynth.playSadTearDrop();

    // Spawn falling crying particles
    const cryingEmojis = ['😭', '🥺', '💔', '😿', '😢', '💧'];
    const newParticles = Array.from({ length: 4 }).map((_, idx) => ({
      id: Date.now() + idx,
      left: Math.floor(Math.random() * 85) + 5,
      emoji: cryingEmojis[Math.floor(Math.random() * cryingEmojis.length)]
    }));

    setCryingParticles((prev) => [...prev.slice(-12), ...newParticles]);

    // Remove particles after 2.5s
    setTimeout(() => {
      setCryingParticles((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
    }, 2400);
  };

  const handleYesClick = (e: React.MouseEvent) => {
    // Pick random quote
    const randomIdx = Math.floor(Math.random() * ROMANTIC_QUOTES.length);
    setCurrentQuoteIndex(randomIdx);
    setHasForgiven(true);
    audioSynth.playCelebrationVictory();

    // Confetti explosion with pink, purple, gold colors
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    confetti({
      particleCount: 80,
      spread: 90,
      origin: { x, y },
      colors: ['#ec4899', '#d946ef', '#a855f7', '#fb7185', '#fef08a', '#ffffff'],
      ticks: 300,
      gravity: 0.7,
      scalar: 1.1
    });

    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 70,
        origin: { x: 0, y: 0.7 },
        colors: ['#ec4899', '#a855f7', '#f43f5e']
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 70,
        origin: { x: 1, y: 0.7 },
        colors: ['#d946ef', '#fb7185', '#c084fc']
      });
    }, 250);
  };

  const handleNextQuote = () => {
    setCurrentQuoteIndex((prev) => (prev + 1) % ROMANTIC_QUOTES.length);
    audioSynth.playChime();
  };

  const handleReset = () => {
    setHasForgiven(false);
    setNoCount(0);
    setCryingParticles([]);
    setSentSweetNote(false);
  };

  const currentNoText = noButtonPhrases[Math.min(noCount, noButtonPhrases.length - 1)];
  const currentLoveNote = ROMANTIC_QUOTES[currentQuoteIndex];

  return (
    <section 
      id="sakshi-apology-stage" 
      className="relative overflow-hidden rounded-3xl p-6 sm:p-10 border-2 transition-all duration-500 shadow-xl bg-gradient-to-br from-[#2a0845] via-[#4b0082] to-[#79155B] text-white border-pink-500/40"
    >
      {/* Floating Animated Hearts & Glowing Purple/Pink Orbs */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-pink-500/30 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-purple-600/30 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />

      {/* Falling crying particles when 'No' is clicked */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        {cryingParticles.map((p) => (
          <div
            key={p.id}
            style={{ left: `${p.left}%`, top: '10%' }}
            className="absolute text-3xl animate-crying-fall select-none drop-shadow-md"
          >
            {p.emoji}
          </div>
        ))}
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        
        {/* Top Badging */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-pink-500/25 border border-pink-400/40 text-pink-200 text-xs font-semibold backdrop-blur-md shadow-sm">
            <Heart className="w-4 h-4 text-pink-400 fill-pink-400 animate-heart-pulse" />
            <span className="tracking-wide uppercase">Dedicated to Sakshi 💖</span>
          </div>

          <div className="flex items-center space-x-2 text-xs text-pink-200/90 font-medium">
            <span className="flex items-center space-x-1 bg-purple-900/50 px-3 py-1 rounded-full border border-purple-500/30">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Special Interactive Letter</span>
            </span>
          </div>
        </div>

        {!hasForgiven ? (
          /* SINCERE APOLOGY QUESTION STAGE */
          <div className="space-y-6 text-center sm:text-left">
            
            {/* Title & Salutation */}
            <div>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-pink-200 via-pink-100 to-purple-200 leading-tight">
                Dearest Sakshi, I Am Truly Sorry ❤️
              </h2>
              <p className="mt-2 text-pink-200/80 font-medium text-sm sm:text-base flex items-center justify-center sm:justify-start space-x-2">
                <span>To my sweet Jaana</span>
                <span>•</span>
                <span>From the bottom of my heart</span>
              </p>
            </div>

            {/* Heartfelt Apology Message Body */}
            <div className="p-6 sm:p-7 rounded-2xl bg-purple-950/60 border border-pink-500/30 backdrop-blur-md text-pink-50 text-base sm:text-lg font-serif-literary italic leading-relaxed shadow-inner">
              <p>
                "Sakshi, I know I made a mistake and hurt your feelings, and I feel terrible about it. You mean the world to me, and seeing you upset breaks my heart. I promise to listen better, cherish you more, and never let anything come between us. Will you please forgive me, jaana?"
              </p>
            </div>

            {/* Crying Counter if user clicked No */}
            {noCount > 0 && (
              <div className="flex items-center justify-center space-x-2 p-3 rounded-xl bg-pink-950/60 border border-pink-500/40 text-pink-200 text-sm animate-pulse">
                <span className="text-xl">😭</span>
                <span>
                  Sakshi jaana, you made me cry <strong>{noCount}</strong> {noCount === 1 ? 'time' : 'times'}! Please don't break my heart 🥺💔
                </span>
              </div>
            )}

            {/* Interactive Question CTA */}
            <div className="pt-2 text-center">
              <p className="font-display text-xl sm:text-2xl font-bold text-pink-100 mb-6 flex items-center justify-center space-x-2">
                <span>Will you forgive me, Sakshi?</span>
                <Heart className="w-5 h-5 text-pink-400 fill-pink-400 inline" />
              </p>

              {/* The Two Interactive Buttons: YES and NO */}
              <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 min-h-[120px]">
                
                {/* YES BUTTON (Grows larger dynamically whenever 'No' is clicked!) */}
                <button
                  id="btn-sakshi-yes"
                  onClick={handleYesClick}
                  style={{
                    transform: `scale(${yesButtonScale})`,
                    paddingLeft: `${24 + yesButtonExtraPadding}px`,
                    paddingRight: `${24 + yesButtonExtraPadding}px`,
                    paddingTop: `${14 + yesButtonExtraPadding * 0.5}px`,
                    paddingBottom: `${14 + yesButtonExtraPadding * 0.5}px`,
                  }}
                  className="inline-flex items-center justify-center space-x-2.5 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-400 hover:via-rose-400 hover:to-purple-500 text-white font-bold shadow-lg shadow-pink-500/50 hover:shadow-pink-400/80 transition-all duration-300 active:scale-95 cursor-pointer z-10 border-2 border-pink-200/40 text-base sm:text-lg"
                >
                  <Heart className="w-5 h-5 fill-white text-white animate-bounce" />
                  <span>Yes 💕</span>
                </button>

                {/* NO BUTTON (Dynamic crying text and triggers growth of Yes button) */}
                <button
                  id="btn-sakshi-no"
                  onClick={handleNoClick}
                  className={`inline-flex items-center justify-center space-x-2 rounded-full font-medium transition-all duration-200 active:scale-95 cursor-pointer border ${
                    noCount === 0
                      ? 'bg-purple-900/70 hover:bg-purple-800 text-pink-200 border-pink-500/30 px-6 py-3.5 text-sm sm:text-base'
                      : 'bg-rose-950/80 hover:bg-rose-900 text-pink-100 border-rose-500/50 px-5 py-3 text-xs sm:text-sm animate-shake shadow-md'
                  }`}
                  title="Think carefully, jaana! 🥺"
                >
                  <Frown className="w-4 h-4 text-pink-300" />
                  <span>{currentNoText}</span>
                </button>

              </div>

              {noCount >= 2 && (
                <p className="mt-6 text-xs text-pink-300/80 italic animate-bounce">
                  ✨ Hint: Notice how the "Yes 💕" button is growing bigger and impossible to resist? 👉 Yes!
                </p>
              )}
            </div>

          </div>
        ) : (
          /* CELEBRATION & FORGIVENESS STAGE (When 'Yes' is clicked) */
          <div className="space-y-6 text-center animate-fade-in">
            
            {/* Joyous Grinning Emojis & Celebration */}
            <div className="flex items-center justify-center space-x-3 text-5xl sm:text-6xl py-2">
              <span className="animate-laugh-bounce inline-block">😁</span>
              <span className="animate-bounce inline-block" style={{ animationDelay: '0.15s' }}>🎉</span>
              <span className="animate-laugh-bounce inline-block text-6xl sm:text-7xl" style={{ animationDelay: '0.3s' }}>😄</span>
              <span className="animate-bounce inline-block" style={{ animationDelay: '0.45s' }}>💖</span>
              <span className="animate-laugh-bounce inline-block" style={{ animationDelay: '0.6s' }}>😁</span>
            </div>

            {/* The response phrase */}
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-pink-200 to-rose-200 tracking-tight leading-tight">
                Thank you so much jaana 😁😄
              </h2>
              <p className="text-pink-200 text-lg sm:text-xl font-serif-literary italic">
                You just made my entire world light up! Thank you for forgiving me, Sakshi ❤️
              </p>
            </div>

            {/* Hidden 'Love Note' Section revealed on Yes click */}
            <div 
              id="sakshi-love-note-section"
              className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-pink-900/60 via-purple-950/70 to-rose-950/60 border-2 border-pink-400/60 backdrop-blur-xl shadow-2xl text-left max-w-2xl mx-auto space-y-4 animate-fade-in"
            >
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between border-b border-pink-400/30 pb-3">
                <div className="flex items-center space-x-2 text-pink-200">
                  <Mail className="w-5 h-5 text-pink-400 fill-pink-500/20" />
                  <span className="font-display font-bold text-base sm:text-lg tracking-wide uppercase text-transparent bg-clip-text bg-gradient-to-r from-pink-200 to-rose-100">
                    A Special Love Note for Sakshi 💌
                  </span>
                </div>

                <button
                  onClick={handleNextQuote}
                  className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-pink-500/20 hover:bg-pink-500/40 border border-pink-400/40 text-pink-200 text-xs font-semibold transition-all hover:scale-105 active:scale-95"
                  title="Read another romantic quote"
                >
                  <RefreshCw className="w-3 h-3 text-pink-300 animate-spin-slow" />
                  <span>Next Note ✨</span>
                </button>
              </div>

              {/* Romantic Quote Content */}
              <div className="relative py-2 px-1 space-y-3">
                <Quote className="w-8 h-8 text-pink-400/30 absolute -top-1 -left-2 rotate-180 pointer-events-none" />
                <p className="font-serif-literary italic text-lg sm:text-xl text-pink-50 leading-relaxed pl-6">
                  "{currentLoveNote.quote}"
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-pink-500/20 text-xs text-pink-300">
                  <span className="font-medium tracking-wide flex items-center space-x-1">
                    <Feather className="w-3.5 h-3.5 text-pink-400 inline" />
                    <span>— {currentLoveNote.author}</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-900/60 border border-pink-400/30 text-pink-200 font-serif-literary italic">
                    {currentLoveNote.note}
                  </span>
                </div>
              </div>
            </div>

            {/* Official Forgiveness Certificate Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-purple-900/80 to-pink-950/80 border-2 border-pink-400/50 backdrop-blur-lg shadow-2xl text-left max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between border-b border-pink-500/30 pb-3">
                <div className="flex items-center space-x-2">
                  <Award className="w-6 h-6 text-yellow-400" />
                  <span className="font-display font-bold text-lg text-pink-100">
                    Official Certificate of Forgiveness
                  </span>
                </div>
                <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-semibold">
                  ✓ Sealed with Love
                </span>
              </div>

              <div className="space-y-2 text-sm text-pink-100 font-sans leading-relaxed">
                <p>
                  <strong>Recipient:</strong> Sakshi (My Jaana 💖)<br />
                  <strong>Decision:</strong> 100% Forgiven & Cherished<br />
                  <strong>Pledges:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 pl-2 text-pink-200/90 text-xs sm:text-sm">
                  <li>Unlimited love, respect, and warm hugs every single day.</li>
                  <li>Listening with patience and always putting your happiness first.</li>
                  <li>Buying your favorite treats whenever you're in a mood! 🍫🍦</li>
                  <li>Never repeating the silly mistakes that made you upset!</li>
                </ul>
              </div>

              <div className="pt-3 border-t border-pink-500/30 flex items-center justify-between text-xs text-pink-300/80">
                <span>Date: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                <span className="italic font-serif-literary text-pink-200">Signed with infinite love ❤️</span>
              </div>
            </div>

            {/* Sweet Reply / Custom Note Section */}
            <div className="max-w-xl mx-auto pt-2">
              {!sentSweetNote ? (
                <div className="p-4 rounded-2xl bg-purple-900/40 border border-pink-500/30 space-y-3 text-left">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-pink-200 flex items-center space-x-1.5">
                      <Smile className="w-4 h-4 text-pink-400" />
                      <span>Send a sweet reply back to jaana:</span>
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. You better buy me chocolates now! 😄🍫"
                      value={customJaanaMessage}
                      onChange={(e) => setCustomJaanaMessage(e.target.value)}
                      className="flex-1 px-4 py-2 rounded-xl bg-purple-950/80 border border-pink-500/40 text-sm text-white placeholder-pink-300/40 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />
                    <button
                      onClick={() => {
                        if (customJaanaMessage.trim()) {
                          setSentSweetNote(true);
                          audioSynth.playChime();
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-xs font-bold transition-transform active:scale-95 flex items-center space-x-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-sm flex items-center justify-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Message sent to Jaana: "{customJaanaMessage}" 💕</span>
                </div>
              )}
            </div>

            {/* Play Again / Memory Collage Action */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => {
                  const element = document.getElementById('sakshi-memory-collage');
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                  }
                  audioSynth.playChime();
                }}
                className="inline-flex items-center space-x-2 px-5 py-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white text-xs font-bold shadow-md shadow-pink-500/40 transition-all hover:scale-105 active:scale-95"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Explore Our Memory Collage 📸</span>
              </button>

              <button
                onClick={handleReset}
                className="inline-flex items-center space-x-2 px-5 py-2 rounded-full bg-purple-900/60 hover:bg-purple-900 border border-pink-500/40 text-pink-200 text-xs font-medium transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Test Buttons Again (Say No to test size growth!)</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </section>
  );
};
