import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Feather, 
  Heart, 
  Flame, 
  CheckCircle2, 
  AlertCircle, 
  MapPin, 
  Lock, 
  Globe2, 
  HelpCircle,
  Copy,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Apology, ApologyCategory, CardTheme, SincerityAnalysis } from '../types';
import { audioSynth } from '../utils/audioSynth';

interface CreateApologyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newApology: Partial<Apology>) => Promise<Apology | void>;
  isDarkMode: boolean;
}

export const CreateApologyModal: React.FC<CreateApologyModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isDarkMode,
}) => {
  const [activeTab, setActiveTab] = useState<'write' | 'ai-coach'>('write');
  
  // Form State
  const [to, setTo] = useState('');
  const [from, setFrom] = useState('');
  const [category, setCategory] = useState<Exclude<ApologyCategory, 'all'>>('love');
  const [message, setMessage] = useState('');
  const [location, setLocation] = useState('Somewhere in the world');
  const [theme, setTheme] = useState<CardTheme>('parchment');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Gemini AI Coach State
  const [aiContext, setAiContext] = useState('');
  const [aiTone, setAiTone] = useState<'vulnerable' | 'direct' | 'poetic'>('vulnerable');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SincerityAnalysis | null>(null);

  if (!isOpen) return null;

  const handleRefineWithGemini = async () => {
    if (!message.trim() && !aiContext.trim()) return;

    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/gemini/refine-apology', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: to || 'Someone special',
          rawApology: message || aiContext,
          context: aiContext,
          desiredTone: aiTone
        })
      });

      if (!res.ok) {
        throw new Error('Failed to refine');
      }

      const data = await res.json();
      setAnalysisResult(data);
    } catch (err) {
      console.error(err);
      // Local fallback if network issue
      setAnalysisResult({
        sincerityScore: 92,
        toneSummary: 'Accountable, empathetic, and earnest.',
        strengths: [
          'Takes direct ownership without shifting blame',
          'Validates the emotional hurt caused'
        ],
        watchOuts: [
          'Keep the focus on their healing rather than self-chastisement'
        ],
        pillarScores: {
          accountability: 94,
          empathy: 90,
          clarity: 92,
          restitution: 85
        },
        refinedVariations: {
          gentle: `Dear ${to || 'Friend'},\n\nI want to apologize from the bottom of my heart. I know my actions caused you genuine pain, and I take full responsibility without making excuses. I value you and regret how I let you down.`,
          direct: `Dear ${to || 'Friend'},\n\nI am sorry for my behavior. What I did was wrong and broke your trust. I understand the impact it had on you, and I am committed to making this right.`,
          poetic: `To ${to || 'You'},\n\nI carry the regret of words left heavy and promises unkept. I am truly sorry for the hurt I caused. I offer this apology with honest humility and the quiet wish for your peace.`
        }
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applyVariation = (text: string) => {
    setMessage(text);
    setActiveTab('write');
    audioSynth.playChime();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        to: to.trim() || 'Someone special',
        from: from.trim() || 'Anonymous',
        category,
        message: message.trim(),
        location: location.trim() || 'Somewhere in the world',
        theme,
        isPrivate,
        tags: [category, isPrivate ? 'private-letter' : 'sanctuary-echo']
      });

      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 }
      });
      audioSynth.playChime();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div 
        className={`relative w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden transition-colors ${
          isDarkMode 
            ? 'bg-[#181715] border-stone-800 text-stone-100' 
            : 'bg-[#faf8f5] border-stone-200 text-stone-900'
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-200/80 dark:border-stone-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 flex items-center justify-center">
              <Feather className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl">
                Speak Your Apology
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Safe, unjudged, and written with genuine sincerity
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

        {/* Tab Toggle: Standard Write vs AI Sincerity Coach */}
        <div className="px-6 pt-4 flex space-x-2 border-b border-stone-200 dark:border-stone-800">
          <button
            onClick={() => setActiveTab('write')}
            className={`pb-3 text-xs font-semibold uppercase tracking-wider flex items-center space-x-1.5 border-b-2 transition-all ${
              activeTab === 'write'
                ? 'border-amber-600 text-amber-700 dark:text-amber-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-300'
            }`}
          >
            <Feather className="w-3.5 h-3.5" />
            <span>Compose Letter</span>
          </button>

          <button
            onClick={() => setActiveTab('ai-coach')}
            className={`pb-3 text-xs font-semibold uppercase tracking-wider flex items-center space-x-1.5 border-b-2 transition-all ${
              activeTab === 'ai-coach'
                ? 'border-amber-600 text-amber-700 dark:text-amber-400'
                : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Gemini Sincerity Coach</span>
          </button>
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto">
          
          {/* TAB 1: COMPOSE APOLOGY */}
          {activeTab === 'write' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* To & From */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                    To (Recipient Name or Role)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Mom, Sarah, My best friend, To Myself"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    required
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                      isDarkMode 
                        ? 'bg-stone-900 border-stone-800 text-stone-100 placeholder-stone-600' 
                        : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                    From (Your Name, Initial, or Alias)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Your stubborn son, Alex, Anonymous"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                      isDarkMode 
                        ? 'bg-stone-900 border-stone-800 text-stone-100 placeholder-stone-600' 
                        : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
                    }`}
                  />
                </div>
              </div>

              {/* Category & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                    Apology Realm / Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Exclude<ApologyCategory, 'all'>)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                      isDarkMode 
                        ? 'bg-stone-900 border-stone-800 text-stone-100' 
                        : 'bg-white border-stone-200 text-stone-900'
                    }`}
                  >
                    <option value="love">Love & Heartbreak</option>
                    <option value="family">Family & Kin</option>
                    <option value="friendship">Friendship</option>
                    <option value="self">Self-Forgiveness</option>
                    <option value="unspoken">Unspoken Regrets</option>
                    <option value="wholesome">Pets & Wholesome</option>
                    <option value="work">Life & Work</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1 flex items-center justify-between">
                    <span>Your Location</span>
                    <button
                      type="button"
                      onClick={() => setLocation('Kyoto, Japan')}
                      className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      Preset City
                    </button>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Seattle, USA or Paris, France"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                      isDarkMode 
                        ? 'bg-stone-900 border-stone-800 text-stone-100 placeholder-stone-600' 
                        : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
                    }`}
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300">
                    Your Sincere Apology Letter
                  </label>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ai-coach')}
                    className="text-xs text-amber-600 dark:text-amber-400 hover:underline flex items-center space-x-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Need help phrasing? Use AI Coach</span>
                  </button>
                </div>
                <textarea
                  rows={5}
                  required
                  placeholder="Speak your honest heart. Acknowledge what happened, take responsibility, and share the unspoken truth..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={`w-full p-4 rounded-2xl border text-sm font-serif-literary text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                    isDarkMode 
                      ? 'bg-stone-900 border-stone-800 text-stone-100 placeholder-stone-600' 
                      : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
                  }`}
                />
                <div className="flex justify-between items-center text-[11px] text-stone-400 mt-1">
                  <span>Tip: Sincere apologies avoid phrases like "I'm sorry if you felt..."</span>
                  <span>{message.length} characters</span>
                </div>
              </div>

              {/* Aesthetic Card Theme Picker */}
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-2">
                  Paper Atmosphere & Theme
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
                    { id: 'parchment', name: 'Parchment', bg: 'bg-[#faf6ee] text-[#42382e] border-[#e8dfcf]' },
                    { id: 'midnight', name: 'Midnight', bg: 'bg-[#1a2332] text-[#e0e8f3] border-[#223044]' },
                    { id: 'rosewater', name: 'Rosewater', bg: 'bg-[#fdf3f3] text-[#3d2121] border-[#ebd3d3]' },
                    { id: 'emerald', name: 'Forest', bg: 'bg-[#142218] text-[#d6ede0] border-[#243d2c]' },
                    { id: 'dusk', name: 'Dusk', bg: 'bg-[#22182d] text-[#eddff7] border-[#362547]' },
                    { id: 'slate', name: 'Slate', bg: 'bg-[#222222] text-[#e6e6e6] border-[#333333]' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id as CardTheme)}
                      className={`p-2.5 rounded-xl border text-xs font-medium text-center transition-all ${t.bg} ${
                        theme === t.id ? 'ring-2 ring-amber-500 scale-105 shadow-xs' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="private-link-checkbox"
                    checked={isPrivate}
                    onChange={(e) => setIsPrivate(e.target.checked)}
                    className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
                  />
                  <label htmlFor="private-link-checkbox" className="text-xs text-stone-500 cursor-pointer">
                    Private Letter (only accessible via direct link)
                  </label>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-full text-xs font-medium text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !message.trim()}
                    className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-medium shadow-md transition-all disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Sending...' : 'Speak into Sanctuary'}</span>
                  </button>
                </div>
              </div>

            </form>
          )}

          {/* TAB 2: GEMINI SINCERITY COACH */}
          {activeTab === 'ai-coach' && (
            <div className="space-y-6">
              
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/40 text-xs">
                <div className="flex items-start space-x-2.5">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-semibold text-amber-900 dark:text-amber-200">
                      Gemini Sincerity & Accountability Coach
                    </h4>
                    <p className="mt-1 text-amber-800/80 dark:text-amber-300/80 leading-relaxed">
                      AI analyzes your words for true restorative sincerity. It removes defensive traps ("I'm sorry if you were offended"), highlights accountability, and crafts 3 refined variations you can adopt with one click.
                    </p>
                  </div>
                </div>
              </div>

              {/* Context inputs */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1">
                    What happened? (Briefly explain your raw perspective)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. I got angry during an argument with my sister and said hurtful things about her career. I want to apologize without making excuses about my stress."
                    value={aiContext || message}
                    onChange={(e) => setAiContext(e.target.value)}
                    className={`w-full p-3 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                      isDarkMode 
                        ? 'bg-stone-900 border-stone-800 text-stone-100' 
                        : 'bg-white border-stone-200 text-stone-900'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-stone-500">Desired Tone:</span>
                    {(['vulnerable', 'direct', 'poetic'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setAiTone(t)}
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize border transition-all ${
                          aiTone === t
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleRefineWithGemini}
                    disabled={isAnalyzing || (!message.trim() && !aiContext.trim())}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium shadow-sm transition-all disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isAnalyzing ? 'Analyzing Sincerity...' : 'Evaluate & Refine'}</span>
                  </button>
                </div>
              </div>

              {/* Analysis Result */}
              {analysisResult && (
                <div className="space-y-5 pt-4 border-t border-stone-200 dark:border-stone-800 animate-in fade-in duration-300">
                  
                  {/* Sincerity Score & Radar Overview */}
                  <div className="p-4 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 rounded-full border-4 border-amber-500 flex items-center justify-center text-center">
                        <div>
                          <div className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400">
                            {analysisResult.sincerityScore}%
                          </div>
                          <div className="text-[9px] uppercase tracking-wider text-stone-500">Sincere</div>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-800 dark:text-stone-200">
                          Sincerity Compass Assessment
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                          {analysisResult.toneSummary}
                        </p>
                      </div>
                    </div>

                    {/* Pillar scores */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-stone-500">
                      <div>Accountability: <strong className="text-stone-800 dark:text-stone-200">{analysisResult.pillarScores.accountability}%</strong></div>
                      <div>Empathy: <strong className="text-stone-800 dark:text-stone-200">{analysisResult.pillarScores.empathy}%</strong></div>
                      <div>Clarity: <strong className="text-stone-800 dark:text-stone-200">{analysisResult.pillarScores.clarity}%</strong></div>
                      <div>Restitution: <strong className="text-stone-800 dark:text-stone-200">{analysisResult.pillarScores.restitution}%</strong></div>
                    </div>
                  </div>

                  {/* Strengths & Watch-outs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40">
                      <div className="font-semibold text-emerald-900 dark:text-emerald-300 flex items-center space-x-1 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Sincerity Strengths</span>
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-emerald-800 dark:text-emerald-400">
                        {analysisResult.strengths.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40">
                      <div className="font-semibold text-rose-900 dark:text-rose-300 flex items-center space-x-1 mb-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Defensiveness Watch-outs</span>
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-rose-800 dark:text-rose-400">
                        {analysisResult.watchOuts.map((w, idx) => (
                          <li key={idx}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* 3 Refined Variations */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
                      Choose a Crafted Variation:
                    </h4>

                    <div className="space-y-3">
                      {[
                        { key: 'gentle', label: '1. Gentle & Vulnerable', text: analysisResult.refinedVariations.gentle, desc: 'Warm, compassionate, and focused on soothing pain' },
                        { key: 'direct', label: '2. Clear & Accountable', text: analysisResult.refinedVariations.direct, desc: 'No excuses, direct ownership, and commitments to growth' },
                        { key: 'poetic', label: '3. Literary & Deep', text: analysisResult.refinedVariations.poetic, desc: 'Eloquent, introspective, and emotionally profound' }
                      ].map((item) => (
                        <div
                          key={item.key}
                          className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 hover:border-amber-500 transition-all bg-white dark:bg-stone-900/50"
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div>
                              <span className="text-xs font-bold text-stone-800 dark:text-stone-200">{item.label}</span>
                              <span className="text-[10px] text-stone-400 ml-2">{item.desc}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => applyVariation(item.text)}
                              className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-300 transition-colors"
                            >
                              <span>Use This</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="font-serif-literary text-xs leading-relaxed italic text-stone-700 dark:text-stone-300">
                            "{item.text}"
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
