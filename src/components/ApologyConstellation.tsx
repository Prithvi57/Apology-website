import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Heart, 
  Flame, 
  MapPin, 
  Feather, 
  Eye, 
  RotateCcw,
  Compass
} from 'lucide-react';
import { Apology, ApologyCategory } from '../types';
import { audioSynth } from '../utils/audioSynth';

interface ApologyConstellationProps {
  apologies: Apology[];
  onOpenLetterView: (apology: Apology) => void;
  onReact: (id: string, type: 'forgive' | 'hearYou' | 'warmth' | 'candle') => void;
  isDarkMode: boolean;
}

interface StarNode {
  apology: Apology;
  x: number;
  y: number;
  radius: number;
  pulsePhase: number;
  pulseSpeed: number;
  color: string;
}

export const ApologyConstellation: React.FC<ApologyConstellationProps> = ({
  apologies,
  onOpenLetterView,
  onReact,
  isDarkMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedApology, setSelectedApology] = useState<Apology | null>(null);
  const [hoveredNode, setHoveredNode] = useState<StarNode | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<ApologyCategory>('all');
  const [stars, setStars] = useState<StarNode[]>([]);

  // Category star colors
  const categoryColors: Record<string, string> = {
    love: '#f43f5e',
    family: '#eab308',
    friendship: '#3b82f6',
    self: '#10b981',
    unspoken: '#a855f7',
    wholesome: '#f97316',
    work: '#64748b'
  };

  // Initialize or re-generate star positions
  useEffect(() => {
    if (!containerRef.current) return;
    const width = containerRef.current.clientWidth || 800;
    const height = 540;

    const filtered = categoryFilter === 'all' 
      ? apologies 
      : apologies.filter(a => a.category === categoryFilter);

    const generatedStars: StarNode[] = filtered.map((apology, idx) => {
      // Semi-deterministic pseudo-random placement using apology id string hash
      const hash = apology.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const angle = (idx / filtered.length) * Math.PI * 2 + (hash % 100) / 100;
      const dist = 60 + ((hash * 17) % (Math.min(width, height) / 2 - 80));

      const cx = width / 2;
      const cy = height / 2;

      const x = Math.max(50, Math.min(width - 50, cx + Math.cos(angle) * dist));
      const y = Math.max(50, Math.min(height - 50, cy + Math.sin(angle) * dist));

      return {
        apology,
        x,
        y,
        radius: Math.min(7, 3.5 + (apology.reactions.forgive / 400)),
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.02,
        color: categoryColors[apology.category] || '#f59e0b'
      };
    });

    setStars(generatedStars);
  }, [apologies, categoryFilter]);

  // Main Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = containerRef.current.clientWidth || 800;
    const height = 540;
    canvas.width = width;
    canvas.height = height;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Deep space gradient
      const bgGradient = ctx.createRadialGradient(
        width / 2, height / 2, 50,
        width / 2, height / 2, Math.max(width, height) / 1.4
      );
      if (isDarkMode) {
        bgGradient.addColorStop(0, '#12141d');
        bgGradient.addColorStop(1, '#090a0f');
      } else {
        bgGradient.addColorStop(0, '#1e2538');
        bgGradient.addColorStop(1, '#111624');
      }
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      // Distant micro starfield
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      for (let i = 0; i < 90; i++) {
        const sx = ((i * 137.5) % width);
        const sy = ((i * 293.7) % height);
        ctx.fillRect(sx, sy, 1.2, 1.2);
      }

      // Draw Constellation Connection Lines
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const s1 = stars[i];
          const s2 = stars[j];
          const dx = s1.x - s2.x;
          const dy = s1.y - s2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            const opacity = (1 - dist / 150) * 0.25;
            ctx.strokeStyle = `rgba(214, 211, 209, ${opacity})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(s1.x, s1.y);
            ctx.lineTo(s2.x, s2.y);
            ctx.stroke();
          }
        }
      }

      // Draw Individual Apology Stars
      stars.forEach((star) => {
        star.pulsePhase += star.pulseSpeed;
        const currentRadius = star.radius + Math.sin(star.pulsePhase) * 1.5;

        // Star Outer Glow
        const glow = ctx.createRadialGradient(
          star.x, star.y, 0,
          star.x, star.y, currentRadius * 3.5
        );
        glow.addColorStop(0, star.color);
        glow.addColorStop(1, 'transparent');

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(star.x, star.y, currentRadius * 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Star Core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(star.x, star.y, currentRadius * 0.75, 0, Math.PI * 2);
        ctx.fill();

        // Label for hovered or active node
        if (hoveredNode && hoveredNode.apology.id === star.apology.id) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(star.x, star.y, currentRadius * 4.5, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`To ${star.apology.to}`, star.x, star.y - 18);
        }
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [stars, hoveredNode, isDarkMode]);

  // Handle Mouse Move for Hover Detection
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const found = stars.find((star) => {
      const dx = star.x - mouseX;
      const dy = star.y - mouseY;
      return Math.sqrt(dx * dx + dy * dy) < star.radius * 3.5 + 8;
    });

    setHoveredNode(found || null);
  };

  const handleCanvasClick = () => {
    if (hoveredNode) {
      setSelectedApology(hoveredNode.apology);
      audioSynth.playChime();
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Cosmic Forgiveness Map</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
            The Apology Constellation
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-serif-literary italic">
            Each star represents an unspoken apology glowing in the quiet universe. Hover to listen; click to forgive.
          </p>
        </div>

        {/* Category filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Stars' },
            { id: 'love', label: 'Love' },
            { id: 'family', label: 'Family' },
            { id: 'self', label: 'Self' },
            { id: 'unspoken', label: 'Unspoken' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id as ApologyCategory)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                categoryFilter === cat.id
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-stone-200/60 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Constellation Canvas Container */}
      <div 
        ref={containerRef}
        className="relative rounded-3xl overflow-hidden shadow-2xl border border-stone-800 bg-[#0c0e17] cursor-pointer"
      >
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onClick={handleCanvasClick}
          className="w-full h-[540px] block"
        />

        {/* Floating preview tooltip on hover */}
        {hoveredNode && (
          <div 
            className="absolute bottom-6 left-6 max-w-sm p-4 rounded-2xl bg-stone-900/90 border border-stone-700 text-white backdrop-blur-md shadow-2xl pointer-events-none animate-in fade-in duration-150"
          >
            <div className="flex items-center justify-between text-xs text-amber-400 font-semibold mb-1">
              <span>To: {hoveredNode.apology.to}</span>
              <span className="flex items-center text-[10px] text-stone-400">
                <MapPin className="w-3 h-3 mr-0.5" />
                {hoveredNode.apology.location}
              </span>
            </div>
            <p className="font-serif-literary text-xs italic text-stone-200 line-clamp-2">
              "{hoveredNode.apology.message}"
            </p>
            <div className="mt-2 text-[10px] text-stone-400 flex items-center justify-between border-t border-stone-800 pt-1.5">
              <span>Click star to open & forgive</span>
              <span className="flex items-center space-x-1 text-rose-400">
                <Heart className="w-3 h-3 fill-rose-400" />
                <span>{hoveredNode.apology.reactions.forgive}</span>
              </span>
            </div>
          </div>
        )}

        {/* Canvas micro legend */}
        <div className="absolute top-4 right-4 flex items-center space-x-3 text-[10px] text-stone-400 bg-stone-900/80 px-3 py-1.5 rounded-full border border-stone-800">
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span>Love</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Family</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Self</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            <span>Unspoken</span>
          </span>
        </div>
      </div>

      {/* Selected Star Details Modal / Drawer */}
      {selectedApology && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#1e1c19] border border-amber-900/40 text-stone-100 p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div>
                <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
                  Whisper from {selectedApology.location}
                </span>
                <h3 className="font-display font-bold text-xl text-stone-100">
                  To {selectedApology.to} — <span className="font-normal text-stone-400 text-sm">from {selectedApology.from}</span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedApology(null)}
                className="text-stone-400 hover:text-white text-xs px-2 py-1 rounded-md border border-stone-800"
              >
                Close
              </button>
            </div>

            <p className="font-serif-literary text-base sm:text-lg leading-relaxed italic text-stone-200 pl-3 border-l-2 border-amber-600">
              "{selectedApology.message}"
            </p>

            <div className="pt-3 border-t border-stone-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    onReact(selectedApology.id, 'forgive');
                    setSelectedApology((prev) => prev ? {
                      ...prev,
                      reactions: { ...prev.reactions, forgive: prev.reactions.forgive + 1 }
                    } : null);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <Heart className="w-3.5 h-3.5 fill-white" />
                  <span>I Forgive You ({selectedApology.reactions.forgive})</span>
                </button>

                <button
                  onClick={() => {
                    onReact(selectedApology.id, 'candle');
                    setSelectedApology((prev) => prev ? {
                      ...prev,
                      reactions: { ...prev.reactions, candle: prev.reactions.candle + 1 }
                    } : null);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Light Candle ({selectedApology.reactions.candle})</span>
                </button>
              </div>

              <button
                onClick={() => {
                  onOpenLetterView(selectedApology);
                  setSelectedApology(null);
                }}
                className="text-xs text-amber-400 hover:underline flex items-center space-x-1"
              >
                <span>Full Letter</span>
                <Feather className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
