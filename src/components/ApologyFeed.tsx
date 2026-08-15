import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Sparkles, 
  Heart, 
  Flame, 
  RotateCcw, 
  Radio, 
  Filter, 
  Plus, 
  Feather,
  Compass
} from 'lucide-react';
import { Apology, ApologyCategory } from '../types';
import { ApologyCard } from './ApologyCard';
import { SakshiApologyCard } from './SakshiApologyCard';

interface ApologyFeedProps {
  apologies: Apology[];
  onReact: (id: string, type: 'forgive' | 'hearYou' | 'warmth' | 'candle') => void;
  onOpenCreate: () => void;
  onOpenLetterView: (apology: Apology) => void;
  isDarkMode: boolean;
  onSimulateIncoming?: () => void;
}

const categories: { id: ApologyCategory; label: string; count?: number }[] = [
  { id: 'all', label: 'All Apologies' },
  { id: 'love', label: 'Love & Heartbreak' },
  { id: 'friendship', label: 'Friendship' },
  { id: 'family', label: 'Family & Kin' },
  { id: 'self', label: 'Self-Forgiveness' },
  { id: 'unspoken', label: 'Unspoken Regrets' },
  { id: 'wholesome', label: 'Pets & Wholesome' },
  { id: 'work', label: 'Life & Work' },
];

export const ApologyFeed: React.FC<ApologyFeedProps> = ({
  apologies,
  onReact,
  onOpenCreate,
  onOpenLetterView,
  isDarkMode,
  onSimulateIncoming,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ApologyCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'forgiven' | 'candles'>('recent');
  const [liveTickerIndex, setLiveTickerIndex] = useState(0);

  // Ticker of recent whispers
  const tickerItems = [
    { loc: 'Stockholm', msg: "I forgive you for disappearing when you did. I know you were fighting your own battles." },
    { loc: 'Kyoto', msg: "To my sister: I'm sorry for shouting at you last Thanksgiving. You were right." },
    { loc: 'São Paulo', msg: "I'm sorry I never learned your favorite language before you moved back." },
    { loc: 'Toronto', msg: "To myself: I forgive you for all the years you didn't think you were enough." },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTickerIndex((prev) => (prev + 1) % tickerItems.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [tickerItems.length]);

  // Filter and sort apologies
  const filtered = apologies.filter((item) => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const inMsg = item.message.toLowerCase().includes(q);
      const inTo = item.to.toLowerCase().includes(q);
      const inFrom = item.from.toLowerCase().includes(q);
      const inLoc = item.location.toLowerCase().includes(q);
      const inTags = item.tags?.some(t => t.toLowerCase().includes(q));
      return inMsg || inTo || inFrom || inLoc || inTags;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'forgiven') {
      return b.reactions.forgive - a.reactions.forgive;
    }
    if (sortBy === 'candles') {
      return b.reactions.candle - a.reactions.candle;
    }
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return (
    <div id="apology-feed-container" className="space-y-8 pb-16">
      
      {/* Live Apology Stream Ticker */}
      <div className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs transition-colors shadow-xs ${
        isDarkMode 
          ? 'bg-amber-950/20 border-amber-900/30 text-amber-200/90' 
          : 'bg-amber-50/70 border-amber-200/80 text-amber-900'
      }`}>
        <div className="flex items-center space-x-2.5 overflow-hidden">
          <span className="flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-amber-500/20 font-bold uppercase tracking-wider text-[10px] shrink-0">
            <Radio className="w-3 h-3 text-amber-600 animate-pulse" />
            <span>Live Echo</span>
          </span>
          <span className="font-semibold shrink-0 text-stone-700 dark:text-stone-300">
            [{tickerItems[liveTickerIndex].loc}]:
          </span>
          <span className="italic truncate text-stone-600 dark:text-stone-300">
            "{tickerItems[liveTickerIndex].msg}"
          </span>
        </div>
        {onSimulateIncoming && (
          <button
            onClick={onSimulateIncoming}
            className="hidden sm:inline-flex items-center space-x-1 text-[11px] px-2.5 py-1 rounded-full border border-amber-600/30 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-800 dark:text-amber-300 font-medium transition-colors shrink-0 ml-2"
            title="Simulate receiving an apology from another part of the world"
          >
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Receive Whisper</span>
          </button>
        )}
      </div>

      {/* Featured Interactive Sakshi Apology & Forgiveness Stage */}
      <SakshiApologyCard isDarkMode={isDarkMode} />

      {/* Sanctuary Hero Introduction Banner */}
      <section className={`p-8 sm:p-10 rounded-3xl border transition-all ${
        isDarkMode 
          ? 'dark-paper-pattern border-stone-800/90 text-stone-200' 
          : 'paper-pattern border-stone-200/90 text-stone-800'
      }`}>
        <div className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium bg-stone-200/60 dark:bg-stone-800/80 text-stone-700 dark:text-stone-300 mb-3">
            <Feather className="w-3.5 h-3.5 text-amber-600" />
            <span>Open Sanctuary for Collective Healing</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 dark:text-stone-50 leading-tight">
            Every heavy heart deserves to speak. Every apology deserves to be heard.
          </h1>
          <p className="mt-3 font-serif-literary text-lg sm:text-xl text-stone-600 dark:text-stone-300 italic leading-relaxed">
            Read real apologies whispered from every corner of the earth, offer your forgiveness, light a candle for those carrying regrets, or write the words you never had the courage to send.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenCreate}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-sm font-medium shadow-sm transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Write Your Apology</span>
            </button>
            <div className="text-xs text-stone-500 dark:text-stone-400 pl-2">
              <span>All apologies are anonymous, unjudged, and protected.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Search, Filter Categories & Sort Controls */}
      <div className="space-y-4">
        
        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by recipient, name, location, or words..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-4 py-2 rounded-2xl border text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                isDarkMode 
                  ? 'bg-stone-900/70 border-stone-800 text-stone-200 placeholder-stone-500' 
                  : 'bg-white border-stone-200 text-stone-800 placeholder-stone-400'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <span className="text-xs text-stone-500 dark:text-stone-400 flex items-center">
              <Filter className="w-3 h-3 mr-1" />
              Sort:
            </span>
            <div className={`p-1 rounded-xl border flex items-center text-xs font-medium ${
              isDarkMode ? 'bg-stone-900 border-stone-800 text-stone-300' : 'bg-stone-100 border-stone-200 text-stone-700'
            }`}>
              <button
                onClick={() => setSortBy('recent')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  sortBy === 'recent' ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs' : ''
                }`}
              >
                Most Recent
              </button>
              <button
                onClick={() => setSortBy('forgiven')}
                className={`px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 ${
                  sortBy === 'forgiven' ? 'bg-white dark:bg-stone-800 text-rose-600 dark:text-rose-400 shadow-xs' : ''
                }`}
              >
                <Heart className="w-3 h-3" />
                <span>Most Forgiven</span>
              </button>
              <button
                onClick={() => setSortBy('candles')}
                className={`px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 ${
                  sortBy === 'candles' ? 'bg-white dark:bg-stone-800 text-orange-600 dark:text-orange-400 shadow-xs' : ''
                }`}
              >
                <Flame className="w-3 h-3" />
                <span>Vigil Candles</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                selectedCategory === cat.id
                  ? 'bg-stone-900 dark:bg-amber-600 text-white border-stone-900 dark:border-amber-600 shadow-xs scale-102'
                  : isDarkMode
                    ? 'bg-stone-900/60 border-stone-800 text-stone-300 hover:border-stone-700 hover:text-white'
                    : 'bg-white border-stone-200/80 text-stone-700 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

      </div>

      {/* Apology Cards Feed */}
      {sorted.length === 0 ? (
        <div className={`text-center py-16 px-4 rounded-3xl border ${
          isDarkMode ? 'bg-stone-900/30 border-stone-800' : 'bg-stone-50 border-stone-200'
        }`}>
          <Feather className="w-8 h-8 mx-auto text-stone-400 mb-3 opacity-60" />
          <h3 className="text-base font-semibold text-stone-700 dark:text-stone-300">
            No apologies found in this sanctuary room
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or category, or be the first to speak an apology here.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="mt-4 inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full border text-xs font-medium text-amber-700 dark:text-amber-300 border-amber-600/40 hover:bg-amber-50 dark:hover:bg-amber-950/40"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sorted.map((apology) => (
            <ApologyCard
              key={apology.id}
              apology={apology}
              onReact={onReact}
              onOpenLetterView={onOpenLetterView}
              isDarkMode={isDarkMode}
            />
          ))}
        </div>
      )}

    </div>
  );
};
