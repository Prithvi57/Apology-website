import React, { useState, useRef } from 'react';
import { 
  Heart, 
  Sparkles, 
  Upload, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Maximize2, 
  Minimize2, 
  ChevronLeft, 
  ChevronRight, 
  Wand2, 
  Pin, 
  Camera, 
  Calendar, 
  MapPin, 
  Smile, 
  Filter, 
  Share2, 
  Download, 
  Check, 
  Layers, 
  Eye, 
  Play, 
  Pause,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioSynth } from '../utils/audioSynth';

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  dateLabel: string;
  location: string;
  category: 'dates' | 'trips' | 'cute' | 'special' | 'uploads';
  sticker: string;
  themeColor: 'pink' | 'purple' | 'rose' | 'amber' | 'indigo';
  rotation: number;
  likes: number;
  hasLiked?: boolean;
  isUserUploaded?: boolean;
  romanticQuote?: string;
}

const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    title: 'Starlit Walk Under the Lanterns',
    caption: 'Walking hand in hand through the quiet evening with glowing lanterns and cherry blossom petals falling around us. That night felt like pure magic.',
    imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80',
    dateLabel: 'Midnight Stroll',
    location: 'Under The Stars',
    category: 'dates',
    sticker: '✨',
    themeColor: 'purple',
    rotation: -2,
    likes: 48,
    romanticQuote: 'With you, even a quiet walk feels like traveling through the cosmos.'
  },
  {
    id: 'mem-2',
    title: 'Cozy Morning Coffee Date',
    caption: 'Two warm heart-latte cups, sweet chocolate pastries, and you laughing across the table. Best start to any day in the universe.',
    imageUrl: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=900&q=80',
    dateLabel: 'Sunday 10:30 AM',
    location: 'Our Favorite Cafe Corner',
    category: 'dates',
    sticker: '☕',
    themeColor: 'pink',
    rotation: 2.5,
    likes: 62,
    romanticQuote: 'Your laughter is my favorite soundtrack in the morning.'
  },
  {
    id: 'mem-3',
    title: 'Golden Sunset by the Ocean',
    caption: 'The sky turned into brilliant shades of lavender, pink, and gold while we stood near the shore watching the endless waves together.',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    dateLabel: 'Golden Hour',
    location: 'Sunset Beach Point',
    category: 'trips',
    sticker: '🌅',
    themeColor: 'rose',
    rotation: -1.5,
    likes: 79,
    romanticQuote: 'The sun sets, but my admiration for you only grows brighter.'
  },
  {
    id: 'mem-4',
    title: 'Sweet Spring Garden Picnic',
    caption: 'Fresh strawberries, a vintage checkered blanket, blooming roses, and endless sweet conversations without checking the clock once.',
    imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80',
    dateLabel: 'Sunny Afternoon',
    location: 'Botanical Rose Garden',
    category: 'cute',
    sticker: '🌸',
    themeColor: 'pink',
    rotation: 3,
    likes: 54,
    romanticQuote: 'You bring spring into my heart all year round.'
  },
  {
    id: 'mem-5',
    title: 'Rainy Day Bookstore & Chai',
    caption: 'Listening to the sound of raindrops tapping the window while browsing poetry and sharing a single hot cup of spiced chai.',
    imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    dateLabel: 'Rainy Monsoon Day',
    location: 'Cozy Old Bookshop',
    category: 'special',
    sticker: '🌧️',
    themeColor: 'indigo',
    rotation: -2.5,
    likes: 41,
    romanticQuote: 'Rainy days are just an excuse to stay close to you.'
  },
  {
    id: 'mem-6',
    title: 'Scenic Road Trip Adventure',
    caption: 'Singing our favorite songs at full volume, chasing the horizon, and making silly pit stops for snacks and photos.',
    imageUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80',
    dateLabel: 'Weekend Getaway',
    location: 'Mountain Valley Highway',
    category: 'trips',
    sticker: '🚗',
    themeColor: 'amber',
    rotation: 1.8,
    likes: 88,
    romanticQuote: 'Any road is beautiful when you are sitting in the passenger seat.'
  }
];

const PRESET_IDEAS = [
  { label: 'Starlit Walk', prompt: 'Walking together under a starlit night sky with glowing lanterns and cherry blossoms', img: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80' },
  { label: 'Sunset Beach', prompt: 'Holding hands while watching a radiant pink and purple sunset over the ocean waves', img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80' },
  { label: 'Cozy Cafe Date', prompt: 'Sipping warm coffee with heart latte art and sharing sweet pastries on a rainy day', img: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=900&q=80' },
  { label: 'Garden Picnic', prompt: 'A sunny afternoon picnic with fresh strawberries, fairy lights and pink flowers', img: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80' },
  { label: 'Candlelight Dinner', prompt: 'A romantic rooftop candlelight dinner under a canopy of warm fairy lights', img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80' },
  { label: 'Star Gazing Hilltop', prompt: 'Lying on a blanket atop a gentle hill counting constellations and sharing dreams', img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80' }
];

const STICKER_OPTIONS = ['💖', '🌸', '✨', '☕', '🌅', '🍫', '🧸', '🍦', '💌', '👑', '🕊️', '🚗'];

interface SakshiMemoryCollageProps {
  isDarkMode: boolean;
}

export const SakshiMemoryCollage: React.FC<SakshiMemoryCollageProps> = ({ isDarkMode }) => {
  const [memories, setMemories] = useState<MemoryItem[]>(INITIAL_MEMORIES);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'pinboard' | 'grid'>('pinboard');
  const [isGenerating, setIsGenerating] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New Memory Modal State
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newDateLabel, setNewDateLabel] = useState('');
  const [newCategory, setNewCategory] = useState<'dates' | 'trips' | 'cute' | 'special' | 'uploads'>('uploads');
  const [newSticker, setNewSticker] = useState('💖');
  const [newThemeColor, setNewThemeColor] = useState<'pink' | 'purple' | 'rose' | 'amber' | 'indigo'>('pink');
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);

  // Slideshow state
  const [slideshowIndex, setSlideshowIndex] = useState<number | null>(null);
  const [isPlayingSlideshow, setIsPlayingSlideshow] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredMemories = memories.filter((m) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'uploads') return m.isUserUploaded || m.category === 'uploads';
    return m.category === activeCategory;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setUploadedImagePreview(result);
        audioSynth.playChime();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setUploadedImagePreview(result);
        audioSynth.playChime();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedImagePreview && !newTitle) return;

    const newMemory: MemoryItem = {
      id: `mem-${Date.now()}`,
      title: newTitle || 'Our Precious Moment',
      caption: newCaption || 'A moment forever etched in the constellation of our love.',
      imageUrl: uploadedImagePreview || 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80',
      dateLabel: newDateLabel || 'Today',
      location: newLocation || 'In Our Hearts',
      category: newCategory,
      sticker: newSticker,
      themeColor: newThemeColor,
      rotation: (Math.random() * 6 - 3),
      likes: 1,
      hasLiked: true,
      isUserUploaded: true,
      romanticQuote: 'Every snapshot with you is a piece of forever.'
    };

    setMemories([newMemory, ...memories]);
    audioSynth.playCelebrationVictory();
    setShowAddModal(false);
    resetModalForm();

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#ec4899', '#a855f7', '#fb7185']
    });
  };

  const resetModalForm = () => {
    setNewTitle('');
    setNewCaption('');
    setNewLocation('');
    setNewDateLabel('');
    setUploadedImagePreview(null);
    setNewCategory('uploads');
    setNewSticker('💖');
  };

  const handleGenerateAiMemory = async (promptText: string, presetImg?: string) => {
    setIsGenerating(true);
    audioSynth.playChime();

    try {
      const res = await fetch('/api/gemini/generate-memory-moment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptText: promptText,
          category: 'romantic',
          mood: 'deeply affectionate'
        })
      });

      const data = await res.json();

      // Pick a romantic image matching or fallback
      const matchingPreset = PRESET_IDEAS.find((p) => p.prompt.toLowerCase().includes(promptText.toLowerCase().slice(0, 10)));
      const chosenImg = presetImg || matchingPreset?.img || 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80';

      const newAiMemory: MemoryItem = {
        id: `mem-ai-${Date.now()}`,
        title: data.title || promptText || 'A Beautiful Dream Together',
        caption: data.caption || `Remembering when: "${promptText}". Every single moment with Sakshi is an unforgettable blessing.`,
        imageUrl: chosenImg,
        dateLabel: data.dateLabel || 'Special Memory',
        location: data.location || 'Our Secret Sanctuary',
        category: 'special',
        sticker: data.sticker || '✨',
        themeColor: (data.themeColor as any) || 'pink',
        rotation: (Math.random() * 6 - 3),
        likes: 12,
        romanticQuote: data.romanticQuote || 'You make every ordinary moment feel like a fairy tale.'
      };

      setMemories((prev) => [newAiMemory, ...prev]);
      setCustomPrompt('');
      audioSynth.playCelebrationVictory();

      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.5 },
        colors: ['#ec4899', '#f43f5e', '#c084fc', '#fef08a']
      });
    } catch (err) {
      console.error('Failed to generate memory:', err);
      // Fallback
      const fallbackMemory: MemoryItem = {
        id: `mem-fb-${Date.now()}`,
        title: promptText || 'Our Special Dream',
        caption: `Visualizing: "${promptText}". The warmest smile and the sweetest heart in the whole world.`,
        imageUrl: presetImg || 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80',
        dateLabel: 'Dreamed Together',
        location: 'In Our Memories',
        category: 'special',
        sticker: '💖',
        themeColor: 'pink',
        rotation: (Math.random() * 6 - 3),
        likes: 5,
        romanticQuote: 'Holding your hand is all I ever want.'
      };
      setMemories((prev) => [fallbackMemory, ...prev]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleLikeMemory = (id: string) => {
    setMemories((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const nextLiked = !m.hasLiked;
          if (nextLiked) {
            audioSynth.playChime();
            confetti({
              particleCount: 20,
              spread: 40,
              origin: { y: 0.7 },
              colors: ['#ec4899', '#fb7185']
            });
          }
          return {
            ...m,
            hasLiked: nextLiked,
            likes: nextLiked ? m.likes + 1 : m.likes - 1
          };
        }
        return m;
      })
    );
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    audioSynth.playEmbersSound();
  };

  // Slideshow Navigation
  const nextSlide = () => {
    if (slideshowIndex !== null) {
      setSlideshowIndex((slideshowIndex + 1) % filteredMemories.length);
      audioSynth.playChime();
    }
  };

  const prevSlide = () => {
    if (slideshowIndex !== null) {
      setSlideshowIndex((slideshowIndex - 1 + filteredMemories.length) % filteredMemories.length);
      audioSynth.playChime();
    }
  };

  return (
    <section 
      id="sakshi-memory-collage"
      className="space-y-6 rounded-3xl p-6 sm:p-10 border-2 transition-all duration-500 shadow-xl bg-gradient-to-br from-[#240b36] via-[#3d094f] to-[#59114d] text-white border-pink-500/30"
    >
      {/* Top Header & Intro */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-pink-500/30 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-pink-500/25 border border-pink-400/40 text-pink-200 text-xs font-semibold mb-2">
            <Camera className="w-3.5 h-3.5 text-pink-400" />
            <span className="tracking-wide uppercase">Sakshi & Jaana Memory Collage 📸</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-200 via-pink-100 to-purple-200">
            Our Special Moments & Memories ✨
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-pink-200/80 font-serif-literary italic">
            "A visual sanctuary of every smile, every laugh, and every sweet moment we share."
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="btn-upload-memory"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-pink-500/40 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Photo</span>
          </button>

          <button
            onClick={() => setSlideshowIndex(0)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full bg-purple-900/60 hover:bg-purple-800 border border-pink-400/40 text-pink-200 text-xs font-semibold transition-all hover:scale-105"
            title="Open Fullscreen Slideshow"
          >
            <Play className="w-3.5 h-3.5 text-pink-300" />
            <span>Slideshow</span>
          </button>

          {/* View Toggle */}
          <div className="flex items-center bg-purple-950/80 p-1 rounded-full border border-pink-500/30">
            <button
              onClick={() => setViewMode('pinboard')}
              className={`p-1.5 rounded-full text-xs transition-colors ${
                viewMode === 'pinboard' ? 'bg-pink-500 text-white' : 'text-pink-300 hover:text-white'
              }`}
              title="Pinboard / Polaroid View"
            >
              <Layers className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-full text-xs transition-colors ${
                viewMode === 'grid' ? 'bg-pink-500 text-white' : 'text-pink-300 hover:text-white'
              }`}
              title="Grid View"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* AI Memory Generator Bar */}
      <div className="p-4 sm:p-6 rounded-2xl bg-purple-950/70 border border-pink-400/40 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs sm:text-sm font-semibold text-pink-200 flex items-center space-x-1.5">
            <Wand2 className="w-4 h-4 text-yellow-300 animate-pulse" />
            <span>Visualize a Special Moment or Dream with AI ✨</span>
          </label>
          <span className="text-[11px] text-pink-300/80 italic">Instant Memory Canvas Generator</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="e.g. Eating ice cream together in the rain, or watching fireflies..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && customPrompt.trim() && !isGenerating) {
                handleGenerateAiMemory(customPrompt.trim());
              }
            }}
            disabled={isGenerating}
            className="flex-1 px-4 py-2.5 rounded-xl bg-purple-900/60 border border-pink-500/40 text-sm text-white placeholder-pink-300/40 focus:outline-none focus:ring-2 focus:ring-pink-400 disabled:opacity-50"
          />

          <button
            onClick={() => {
              if (customPrompt.trim()) {
                handleGenerateAiMemory(customPrompt.trim());
              }
            }}
            disabled={isGenerating || !customPrompt.trim()}
            className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-yellow-500 via-pink-500 to-purple-600 hover:opacity-90 text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer shrink-0"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Crafting Memory...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-yellow-200" />
                <span>Generate Memory Moment</span>
              </>
            )}
          </button>
        </div>

        {/* Fast Preset Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-pink-300 font-medium mr-1">Quick Moments:</span>
          {PRESET_IDEAS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleGenerateAiMemory(preset.prompt, preset.img)}
              disabled={isGenerating}
              className="px-2.5 py-1 rounded-full bg-purple-900/40 hover:bg-pink-500/30 border border-pink-500/30 text-[11px] text-pink-200 hover:text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              + {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {[
          { id: 'all', label: 'All Moments', count: memories.length },
          { id: 'dates', label: 'Romantic Dates ☕', count: memories.filter(m => m.category === 'dates').length },
          { id: 'trips', label: 'Adventures & Trips 🌅', count: memories.filter(m => m.category === 'trips').length },
          { id: 'cute', label: 'Cute & Silly 🥰', count: memories.filter(m => m.category === 'cute').length },
          { id: 'special', label: 'Special Dreams ✨', count: memories.filter(m => m.category === 'special').length },
          { id: 'uploads', label: 'Our Uploads 📸', count: memories.filter(m => m.isUserUploaded || m.category === 'uploads').length }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveCategory(tab.id)}
            className={`px-3.5 py-1.5 rounded-full font-medium transition-all ${
              activeCategory === tab.id
                ? 'bg-pink-500 text-white shadow-sm scale-105'
                : 'bg-purple-950/60 text-pink-300 hover:text-white hover:bg-purple-900/60 border border-pink-500/20'
            }`}
          >
            <span>{tab.label}</span>
            <span className="ml-1.5 opacity-70 text-[10px]">({tab.count})</span>
          </button>
        ))}
      </div>

      {/* Memories Visual Canvas / Collage */}
      {filteredMemories.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-purple-950/40 border border-dashed border-pink-500/30 space-y-3">
          <Camera className="w-10 h-10 text-pink-400 mx-auto opacity-70" />
          <h3 className="font-display font-bold text-lg text-pink-100">No memories found in this category yet</h3>
          <p className="text-xs text-pink-200/70 max-w-sm mx-auto">
            Upload your own photo or generate an instant AI moment to add to Sakshi's memory wall!
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-pink-500 hover:bg-pink-400 text-white text-xs font-bold shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add First Memory</span>
          </button>
        </div>
      ) : viewMode === 'pinboard' ? (
        /* PINBOARD / POLAROID SCRAPBOOK VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 pt-4">
          {filteredMemories.map((memory, index) => (
            <div
              key={memory.id}
              style={{
                transform: `rotate(${memory.rotation}deg)`,
              }}
              className="group relative bg-stone-100 dark:bg-[#1a0826] text-stone-900 dark:text-pink-50 p-4 pb-5 rounded-2xl shadow-xl hover:shadow-2xl border-2 border-pink-400/40 transition-all duration-300 hover:scale-[1.03] hover:z-20 flex flex-col justify-between"
            >
              {/* Decorative Washi Tape / Push Pin on Top */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 flex items-center justify-center">
                {index % 2 === 0 ? (
                  <div className="w-16 h-5 bg-pink-400/80 backdrop-blur-sm -rotate-2 rounded-sm shadow-sm border border-pink-200/50 flex items-center justify-center text-[9px] text-pink-900 font-bold uppercase tracking-wider">
                    LOVE
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-rose-500 shadow-md border-2 border-white flex items-center justify-center">
                    <Pin className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
              </div>

              {/* Top Sticker Badge */}
              <div className="absolute top-2 right-2 z-10 text-2xl drop-shadow-md group-hover:scale-125 transition-transform">
                {memory.sticker}
              </div>

              {/* Photo Frame */}
              <div className="space-y-3">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-purple-950 border border-stone-200 dark:border-pink-900/40 shadow-inner">
                  <img
                    src={memory.imageUrl}
                    alt={memory.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3 text-white">
                    <span className="text-[11px] font-medium flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-pink-400" />
                      <span>{memory.location}</span>
                    </span>
                    <button
                      onClick={() => setSlideshowIndex(filteredMemories.findIndex(m => m.id === memory.id))}
                      className="p-1.5 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white transition-transform active:scale-90"
                      title="Expand photo"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Polaroid Handwritten Caption & Details */}
                <div className="space-y-2 pt-1 px-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-base sm:text-lg leading-tight text-purple-950 dark:text-pink-100">
                      {memory.title}
                    </h3>
                  </div>

                  <p className="font-serif-literary italic text-xs sm:text-sm text-stone-700 dark:text-pink-200/90 leading-relaxed">
                    "{memory.caption}"
                  </p>

                  {memory.romanticQuote && (
                    <div className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/20 text-[11px] text-pink-600 dark:text-pink-300 italic">
                      ✨ {memory.romanticQuote}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Footer: Date & Reaction */}
              <div className="mt-4 pt-2.5 border-t border-stone-200 dark:border-pink-500/20 flex items-center justify-between text-xs">
                <span className="text-[11px] font-medium text-stone-500 dark:text-pink-300/80 flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-pink-400" />
                  <span>{memory.dateLabel}</span>
                </span>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleLikeMemory(memory.id)}
                    className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all active:scale-95 ${
                      memory.hasLiked
                        ? 'bg-pink-500 text-white shadow-sm'
                        : 'bg-stone-200 dark:bg-purple-900/60 text-stone-700 dark:text-pink-200 hover:bg-pink-500/20'
                    }`}
                    title="Give love to this memory"
                  >
                    <Heart className={`w-3.5 h-3.5 ${memory.hasLiked ? 'fill-white text-white' : 'text-pink-400'}`} />
                    <span>{memory.likes}</span>
                  </button>

                  <button
                    onClick={() => handleDeleteMemory(memory.id)}
                    className="p-1 rounded-full text-stone-400 hover:text-rose-500 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove memory"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* GRID GALLERY VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredMemories.map((memory) => (
            <div
              key={memory.id}
              className="group relative rounded-2xl overflow-hidden bg-purple-950/60 border border-pink-500/30 hover:border-pink-400 transition-all shadow-lg flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={memory.imageUrl}
                  alt={memory.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-2 right-2 text-xl drop-shadow-md">
                  {memory.sticker}
                </div>
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] text-pink-200 font-medium">
                  {memory.location}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h3 className="font-display font-bold text-sm text-pink-100">{memory.title}</h3>
                  <p className="font-serif-literary italic text-xs text-pink-200/80 mt-1 line-clamp-2">
                    "{memory.caption}"
                  </p>
                </div>

                <div className="pt-2 border-t border-pink-500/20 flex items-center justify-between text-xs text-pink-300/80">
                  <span>{memory.dateLabel}</span>
                  <button
                    onClick={() => handleLikeMemory(memory.id)}
                    className="flex items-center space-x-1 text-pink-300 hover:text-pink-100 font-medium"
                  >
                    <Heart className={`w-3.5 h-3.5 ${memory.hasLiked ? 'fill-pink-400 text-pink-400' : ''}`} />
                    <span>{memory.likes}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULLSCREEN MEMORY SLIDESHOW MODAL */}
      {slideshowIndex !== null && filteredMemories[slideshowIndex] && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8 animate-fade-in">
          <div className="relative max-w-4xl w-full bg-gradient-to-br from-[#2b0838] to-[#150421] border-2 border-pink-500/50 rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-8 flex flex-col items-center">
            
            {/* Top Close Button */}
            <button
              onClick={() => setSlideshowIndex(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-pink-500/20 hover:bg-pink-500/40 text-pink-200 border border-pink-500/30 transition-transform active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Slideshow Content */}
            <div className="w-full max-w-2xl space-y-4 text-center">
              
              {/* Photo Display */}
              <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden border-2 border-pink-400/40 shadow-2xl bg-black">
                <img
                  src={filteredMemories[slideshowIndex].imageUrl}
                  alt={filteredMemories[slideshowIndex].title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 text-3xl">
                  {filteredMemories[slideshowIndex].sticker}
                </div>
              </div>

              {/* Title & Caption */}
              <div className="space-y-2">
                <h3 className="font-display text-xl sm:text-3xl font-bold text-pink-100">
                  {filteredMemories[slideshowIndex].title}
                </h3>
                <p className="font-serif-literary italic text-sm sm:text-lg text-pink-200 leading-relaxed max-w-xl mx-auto">
                  "{filteredMemories[slideshowIndex].caption}"
                </p>
                {filteredMemories[slideshowIndex].romanticQuote && (
                  <p className="text-xs sm:text-sm text-yellow-200/90 font-medium">
                    ✨ {filteredMemories[slideshowIndex].romanticQuote}
                  </p>
                )}
                <p className="text-xs text-pink-300/70">
                  📍 {filteredMemories[slideshowIndex].location} • 📅 {filteredMemories[slideshowIndex].dateLabel}
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-center space-x-6 pt-2">
                <button
                  onClick={prevSlide}
                  className="p-3 rounded-full bg-purple-900/70 hover:bg-pink-500 border border-pink-400/40 text-white transition-all active:scale-90"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <span className="text-xs text-pink-200 font-semibold">
                  {slideshowIndex + 1} / {filteredMemories.length}
                </span>

                <button
                  onClick={nextSlide}
                  className="p-3 rounded-full bg-purple-900/70 hover:bg-pink-500 border border-pink-400/40 text-white transition-all active:scale-90"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* UPLOAD / ADD CUSTOM MEMORY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="relative max-w-lg w-full bg-gradient-to-br from-[#2c0838] via-[#3a084c] to-[#1e0529] border-2 border-pink-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl text-white space-y-5 my-8">
            
            <div className="flex items-center justify-between border-b border-pink-500/30 pb-3">
              <div className="flex items-center space-x-2">
                <Upload className="w-5 h-5 text-pink-400" />
                <h3 className="font-display font-bold text-lg sm:text-xl text-pink-100">
                  Add a Special Photo Memory
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetModalForm();
                }}
                className="p-1 rounded-full text-pink-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMemory} className="space-y-4">
              
              {/* Drag & Drop Upload Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="relative border-2 border-dashed border-pink-400/50 hover:border-pink-400 rounded-2xl p-4 text-center cursor-pointer bg-purple-950/50 hover:bg-purple-950/80 transition-all"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />

                {uploadedImagePreview ? (
                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-pink-400/50">
                    <img
                      src={uploadedImagePreview}
                      alt="Uploaded preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <span className="text-xs text-white bg-pink-600 px-3 py-1.5 rounded-full font-bold">
                        Click to change photo
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 py-4">
                    <ImageIcon className="w-10 h-10 text-pink-400 mx-auto" />
                    <p className="text-xs sm:text-sm font-semibold text-pink-200">
                      Drag and drop your photo here, or click to browse
                    </p>
                    <p className="text-[11px] text-pink-300/70">
                      Supports JPG, PNG, WEBP from your camera roll or device
                    </p>
                  </div>
                )}
              </div>

              {/* Title & Caption Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-pink-200 mb-1">
                    Memory Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Our First Diwali Date / Late Night Drive"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-purple-950/80 border border-pink-500/40 text-sm text-white placeholder-pink-300/40 focus:outline-none focus:ring-2 focus:ring-pink-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-pink-200 mb-1">
                    Sweet Caption or Reflection
                  </label>
                  <textarea
                    rows={2}
                    placeholder="What made this moment unforgettable with Sakshi?"
                    value={newCaption}
                    onChange={(e) => setNewCaption(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-purple-950/80 border border-pink-500/40 text-sm text-white placeholder-pink-300/40 focus:outline-none focus:ring-2 focus:ring-pink-400 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-pink-200 mb-1">
                      Location / Place
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Bandra Bandstand"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-purple-950/80 border border-pink-500/40 text-xs text-white placeholder-pink-300/40 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-pink-200 mb-1">
                      Date / Season
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. November 2025"
                      value={newDateLabel}
                      onChange={(e) => setNewDateLabel(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-purple-950/80 border border-pink-500/40 text-xs text-white placeholder-pink-300/40 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    />
                  </div>
                </div>

                {/* Sticker Picker */}
                <div>
                  <label className="block text-xs font-semibold text-pink-200 mb-1">
                    Pick a Sticker
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {STICKER_OPTIONS.map((stk) => (
                      <button
                        type="button"
                        key={stk}
                        onClick={() => setNewSticker(stk)}
                        className={`text-lg p-1.5 rounded-lg transition-all ${
                          newSticker === stk
                            ? 'bg-pink-500 scale-125 shadow-md'
                            : 'bg-purple-950/60 hover:bg-purple-900'
                        }`}
                      >
                        {stk}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-pink-500/30 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    resetModalForm();
                  }}
                  className="px-4 py-2 rounded-full text-xs text-pink-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTitle}
                  className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-pink-500/40 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Pin to Memory Wall</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </section>
  );
};
