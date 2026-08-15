import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Flame, 
  Wind, 
  CloudRain, 
  Sparkles, 
  Feather, 
  Heart, 
  RotateCcw,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { BurnedRegret } from '../types';
import { audioSynth } from '../utils/audioSynth';

interface BurnRegretModalProps {
  isOpen: boolean;
  onClose: () => void;
  burnedList: BurnedRegret[];
  onBurnRegret: (regret: { message: string; category: string; ritual: 'burn' | 'lantern' | 'rain' }) => Promise<void>;
  isDarkMode: boolean;
}

export const BurnRegretModal: React.FC<BurnRegretModalProps> = ({
  isOpen,
  onClose,
  burnedList,
  onBurnRegret,
  isDarkMode,
}) => {
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('unspoken');
  const [ritual, setRitual] = useState<'burn' | 'lantern' | 'rain'>('burn');
  const [isReleasing, setIsReleasing] = useState(false);
  const [isReleased, setIsReleased] = useState(false);
  const [canvasActive, setCanvasActive] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsReleased(false);
      setIsReleasing(false);
      setMessage('');
    }
  }, [isOpen]);

  // Particle ritual canvas animation
  useEffect(() => {
    if (!canvasActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.parentElement?.clientWidth || 500;
    canvas.height = 300;

    let particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      alpha: number;
      life: number;
    }[] = [];

    const colors = ritual === 'burn' 
      ? ['#ff4500', '#ff8c00', '#ffd700', '#ff1493', '#888888']
      : ritual === 'lantern'
      ? ['#ffd700', '#ffeb3b', '#ff9800', '#fff8e1']
      : ['#60a5fa', '#93c5fd', '#bfdbfe', '#e0f2fe'];

    // Spawn 140 particles
    for (let i = 0; i < 140; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 120,
        y: canvas.height - 40 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * (ritual === 'lantern' ? 1.5 : 3.5),
        vy: ritual === 'rain' ? Math.random() * 4 + 2 : -(Math.random() * 4 + 2),
        size: Math.random() * 4 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: Math.random() * 60 + 60
      });
    }

    let animId: number;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.012;
        p.size = Math.max(0.2, p.size * 0.98);

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      particles = particles.filter(p => p.alpha > 0);

      if (particles.length > 0) {
        animId = requestAnimationFrame(render);
      } else {
        setCanvasActive(false);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [canvasActive, ritual]);

  if (!isOpen) return null;

  const handlePerformRitual = async () => {
    if (!message.trim()) return;

    setIsReleasing(true);
    setCanvasActive(true);
    audioSynth.playEmbersSound();

    try {
      await onBurnRegret({
        message: message.trim(),
        category,
        ritual,
      });

      setTimeout(() => {
        setIsReleasing(false);
        setIsReleased(true);
      }, 1500);
    } catch (e) {
      console.error(e);
      setIsReleasing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div 
        className={`relative w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden transition-colors ${
          isDarkMode 
            ? 'bg-[#151413] border-stone-800 text-stone-100' 
            : 'bg-[#faf7f2] border-stone-300 text-stone-900'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-200/80 dark:border-stone-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl">
                The Unsent Letters & Release Chamber
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                A digital ritual to let go of guilt, unspoken regrets, and heavy burdens
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          
          {!isReleased ? (
            <>
              {/* Guidance note */}
              <div className="p-4 rounded-2xl bg-stone-100 dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                <p>
                  Some apologies can never be delivered to the other person — whether they have passed away, contact would break healthy boundaries, or the burden belongs to your past. 
                  Write it here and release it into the void. It will not be stored with any personal identities.
                </p>
              </div>

              {/* Ritual Type Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  Select Your Release Ritual
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'burn', label: 'Burn to Embers', icon: Flame, color: 'text-orange-500', desc: 'Turn regret into harmless ash' },
                    { id: 'lantern', label: 'Sky Lantern', icon: Wind, color: 'text-amber-500', desc: 'Release light up to the stars' },
                    { id: 'rain', label: 'Dissolve in Rain', icon: CloudRain, color: 'text-blue-500', desc: 'Wash away sorrow with water' }
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRitual(item.id as 'burn' | 'lantern' | 'rain')}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          ritual === item.id
                            ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 ring-2 ring-amber-500/30 shadow-xs'
                            : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center space-x-1.5 mb-1">
                          <Icon className={`w-4 h-4 ${item.color}`} />
                          <span className="text-xs font-bold text-stone-800 dark:text-stone-200">{item.label}</span>
                        </div>
                        <p className="text-[10px] text-stone-500">{item.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Message Paper Area */}
              <div className="relative">
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                  What heavy weight are you ready to release?
                </label>
                
                {/* Visual Canvas for particle burning */}
                <div className="relative rounded-2xl overflow-hidden">
                  <textarea
                    rows={6}
                    placeholder="Write the unsent words, the guilt you carry, or what you wish you had done differently..."
                    value={message}
                    disabled={isReleasing}
                    onChange={(e) => setMessage(e.target.value)}
                    className={`w-full p-4 rounded-2xl border text-sm font-serif-literary leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-opacity ${
                      isReleasing ? 'opacity-20' : 'opacity-100'
                    } ${
                      isDarkMode 
                        ? 'bg-stone-900 border-stone-800 text-stone-100 placeholder-stone-600' 
                        : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
                    }`}
                  />

                  {canvasActive && (
                    <canvas
                      ref={canvasRef}
                      className="absolute inset-0 pointer-events-none w-full h-full"
                    />
                  )}
                </div>
              </div>

              {/* Release CTA button */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-stone-400">
                  {message.length} characters
                </span>
                
                <button
                  type="button"
                  onClick={handlePerformRitual}
                  disabled={!message.trim() || isReleasing}
                  className={`inline-flex items-center space-x-2 px-6 py-3 rounded-full text-white text-xs font-semibold shadow-lg transition-all active:scale-95 disabled:opacity-50 ${
                    ritual === 'burn'
                      ? 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500'
                      : ritual === 'lantern'
                      ? 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500'
                      : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500'
                  }`}
                >
                  <Flame className="w-4 h-4 animate-bounce" />
                  <span>
                    {isReleasing
                      ? 'Releasing into the void...'
                      : ritual === 'burn'
                      ? 'Burn & Let Go Forever'
                      : ritual === 'lantern'
                      ? 'Send Sky Lantern'
                      : 'Wash Away in Rain'}
                  </span>
                </button>
              </div>
            </>
          ) : (
            /* Ritual Completed State */
            <div className="text-center py-10 space-y-4 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
                Your burden has been released.
              </h3>
              <p className="font-serif-literary text-sm italic text-stone-600 dark:text-stone-300 max-w-md mx-auto leading-relaxed">
                "The words are no longer yours to carry alone. You have offered them to the quiet cosmos. Take a deep breath and give yourself the grace you give others."
              </p>
              
              <div className="pt-4 flex items-center justify-center space-x-3">
                <button
                  onClick={() => {
                    setIsReleased(false);
                    setMessage('');
                  }}
                  className="px-4 py-2 rounded-full border border-stone-300 dark:border-stone-700 text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  Release Another Thought
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2 rounded-full bg-stone-900 dark:bg-amber-600 text-white text-xs font-medium shadow-sm hover:opacity-90"
                >
                  Return to Sanctuary
                </button>
              </div>
            </div>
          )}

          {/* Collective Unsent Wall Snippets */}
          <div className="pt-6 border-t border-stone-200 dark:border-stone-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3 flex items-center justify-between">
              <span>Collective Burdens Released into the Void ({burnedList.length + 120})</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </h4>

            <div className="space-y-2.5">
              {burnedList.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="p-3 rounded-xl bg-stone-100/70 dark:bg-stone-900/40 border border-stone-200/60 dark:border-stone-800/60 text-xs"
                >
                  <div className="flex items-center justify-between text-[10px] text-stone-400 mb-1">
                    <span className="capitalize flex items-center space-x-1">
                      <Flame className="w-3 h-3 text-orange-500" />
                      <span>{b.ritual} ritual • {b.location}</span>
                    </span>
                    <span>Just now</span>
                  </div>
                  <p className="font-serif-literary italic text-stone-700 dark:text-stone-300">
                    "{b.message}"
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
