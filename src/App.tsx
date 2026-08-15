/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ApologyFeed } from './components/ApologyFeed';
import { ApologyConstellation } from './components/ApologyConstellation';
import { SincerityCompass } from './components/SincerityCompass';
import { CreateApologyModal } from './components/CreateApologyModal';
import { BurnRegretModal } from './components/BurnRegretModal';
import { ApologyLetterView } from './components/ApologyLetterView';
import { SakshiApologyCard } from './components/SakshiApologyCard';
import { SakshiMemoryCollage } from './components/SakshiMemoryCollage';
import { Apology, BurnedRegret } from './types';
import { audioSynth } from './utils/audioSynth';
import { Heart, Sparkles, Flame, HeartHandshake, Stars, Gift } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'feed' | 'constellation' | 'burn' | 'compass' | 'sakshi'>('feed');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [apologies, setApologies] = useState<Apology[]>([]);
  const [burnedList, setBurnedList] = useState<BurnedRegret[]>([]);
  const [totalForgiven, setTotalForgiven] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isBurnOpen, setIsBurnOpen] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<Apology | null>(null);

  // Fetch initial data
  const loadData = useCallback(async () => {
    try {
      const [resApologies, resBurned] = await Promise.all([
        fetch('/api/apologies'),
        fetch('/api/burned-regrets')
      ]);

      if (resApologies.ok) {
        const data = await resApologies.json();
        setApologies(data.apologies || []);
        setTotalForgiven(data.totalForgiven || 0);
      }

      if (resBurned.ok) {
        const burnedData = await resBurned.json();
        setBurnedList(burnedData || []);
      }
    } catch (e) {
      console.error("Error loading data from API:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle URL hash for deep-linked letters (e.g. #letter-apology-1)
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#letter-')) {
        const letterId = hash.replace('#letter-', '');
        const target = apologies.find(a => a.id === letterId);
        if (target) {
          setSelectedLetter(target);
        }
      }
    };

    if (apologies.length > 0) {
      handleHash();
    }
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [apologies]);

  // React to an apology
  const handleReact = async (id: string, type: 'forgive' | 'hearYou' | 'warmth' | 'candle') => {
    // Optimistic UI update
    setApologies((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          return {
            ...a,
            reactions: {
              ...a.reactions,
              [type]: a.reactions[type] + 1
            },
            userReacted: {
              ...a.userReacted,
              [type]: true
            }
          };
        }
        return a;
      })
    );

    if (type === 'forgive') {
      setTotalForgiven((prev) => prev + 1);
    }

    try {
      await fetch(`/api/apologies/${id}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
    } catch (e) {
      console.error('Failed to react:', e);
    }
  };

  // Submit new apology
  const handleCreateApology = async (newApology: Partial<Apology>) => {
    try {
      const res = await fetch('/api/apologies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newApology)
      });
      if (res.ok) {
        const created: Apology = await res.json();
        setApologies((prev) => [created, ...prev]);
        return created;
      }
    } catch (e) {
      console.error('Failed to submit apology:', e);
    }
  };

  // Burn a regret
  const handleBurnRegret = async (regret: { message: string; category: string; ritual: 'burn' | 'lantern' | 'rain' }) => {
    try {
      const res = await fetch('/api/burned-regrets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regret)
      });
      if (res.ok) {
        const created: BurnedRegret = await res.json();
        setBurnedList((prev) => [created, ...prev]);
      }
    } catch (e) {
      console.error('Failed to burn regret:', e);
    }
  };

  // Recipient respond to letter
  const handleRecipientResponse = async (
    id: string,
    response: { status: 'forgiven' | 'accepted' | 'time' | 'heard'; note?: string; fromName?: string }
  ) => {
    try {
      const res = await fetch(`/api/apologies/${id}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(response)
      });
      if (res.ok) {
        const updated: Apology = await res.json();
        setApologies((prev) => prev.map((a) => (a.id === id ? updated : a)));
        if (selectedLetter && selectedLetter.id === id) {
          setSelectedLetter(updated);
        }
      }
    } catch (e) {
      console.error('Failed to respond to letter:', e);
    }
  };

  // Simulate an incoming global apology in real-time
  const handleSimulateIncoming = () => {
    const globalWhispers = [
      { to: "Lucas", from: "Clara", cat: "love" as const, msg: "I'm sorry for letting my anxiety silence my feelings for four years. You never gave me a reason to doubt you.", loc: "Lisbon, Portugal" },
      { to: "My Sister Anna", from: "David", cat: "family" as const, msg: "I'm sorry I wasn't there for mom's hospital visits. You bore the burden alone while I buried myself in work.", loc: "Austin, USA" },
      { to: "Professor Miller", from: "A former student", cat: "work" as const, msg: "I'm sorry I never credited your guidance on my thesis. Your belief in me changed my life.", loc: "Oxford, UK" },
      { to: "Pippin (My Cat)", from: "Your friend", cat: "wholesome" as const, msg: "I'm sorry I accidentally stepped on your tail yesterday! You ran under the sofa and I felt like the worst human ever.", loc: "Dublin, Ireland" }
    ];

    const randomPick = globalWhispers[Math.floor(Math.random() * globalWhispers.length)];
    const simulated: Apology = {
      id: `apology-live-${Date.now()}`,
      to: randomPick.to,
      from: randomPick.from,
      category: randomPick.cat,
      message: randomPick.msg,
      location: randomPick.loc,
      timestamp: new Date().toISOString(),
      reactions: { forgive: 1, hearYou: 2, warmth: 3, candle: 1 },
      theme: 'parchment',
      tags: [randomPick.cat, 'live-echo']
    };

    setApologies((prev) => [simulated, ...prev]);
    audioSynth.playChime();
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 flex flex-col ${
      isDarkMode 
        ? 'bg-gradient-to-br from-[#1c082b] via-[#290838] to-[#150624] text-pink-50' 
        : 'bg-gradient-to-br from-[#fdf2f8] via-[#fae8ff] to-[#f5e8ff] text-purple-950'
    }`}>
      
      {/* Top Sanctuary Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCreate={() => setIsCreateOpen(true)}
        onOpenBurn={() => setIsBurnOpen(true)}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        totalForgiven={totalForgiven}
      />

      {/* Main Sanctuary Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        
        {activeTab === 'feed' && (
          <ApologyFeed
            apologies={apologies}
            onReact={handleReact}
            onOpenCreate={() => setIsCreateOpen(true)}
            onOpenLetterView={(apology) => setSelectedLetter(apology)}
            isDarkMode={isDarkMode}
            onSimulateIncoming={handleSimulateIncoming}
          />
        )}

        {activeTab === 'sakshi' && (
          <div className="space-y-8 pb-16">
            
            {/* The Main Interactive Sakshi Apology Card */}
            <SakshiApologyCard isDarkMode={isDarkMode} />

            {/* Interactive Sakshi Memory Collage & AI Visualizer */}
            <SakshiMemoryCollage isDarkMode={isDarkMode} />

            {/* Extra Sweet Reasons & Memory Cards for Sakshi */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Card 1: 5 Reasons Why Sakshi is Special */}
              <div className={`p-6 rounded-3xl border transition-all ${
                isDarkMode 
                  ? 'bg-purple-950/40 border-pink-500/30 text-pink-100' 
                  : 'bg-white/80 border-pink-200 text-purple-950'
              }`}>
                <div className="flex items-center space-x-2 text-pink-400 mb-3">
                  <Heart className="w-5 h-5 fill-pink-400" />
                  <h3 className="font-display font-bold text-lg">Why You Mean Everything</h3>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-pink-200/90 dark:text-pink-200">
                  <li className="flex items-start space-x-2">
                    <span className="text-pink-400 font-bold">•</span>
                    <span>Your smile makes even the most stressful days instantly peaceful.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-pink-400 font-bold">•</span>
                    <span>You have the kindest, purest heart that inspires me to be better.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-pink-400 font-bold">•</span>
                    <span>Even when you are mad, you are the cutest human ever! 🥰</span>
                  </li>
                </ul>
              </div>

              {/* Card 2: 3 Promises to Jaana */}
              <div className={`p-6 rounded-3xl border transition-all ${
                isDarkMode 
                  ? 'bg-purple-950/40 border-pink-500/30 text-pink-100' 
                  : 'bg-white/80 border-pink-200 text-purple-950'
              }`}>
                <div className="flex items-center space-x-2 text-purple-400 mb-3">
                  <HeartHandshake className="w-5 h-5" />
                  <h3 className="font-display font-bold text-lg">Promises to Sakshi</h3>
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-pink-200/90 dark:text-pink-200">
                  <li className="flex items-start space-x-2">
                    <span className="text-purple-400 font-bold">•</span>
                    <span>I promise to listen to everything you have to say with 100% attention.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-purple-400 font-bold">•</span>
                    <span>I will never let anger stay between us before going to sleep.</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="text-purple-400 font-bold">•</span>
                    <span>Always making sure you feel loved, respected, and safe. ❤️</span>
                  </li>
                </ul>
              </div>

              {/* Card 3: Peace & Joy Wish */}
              <div className={`p-6 rounded-3xl border transition-all ${
                isDarkMode 
                  ? 'bg-purple-950/40 border-pink-500/30 text-pink-100' 
                  : 'bg-white/80 border-pink-200 text-purple-950'
              }`}>
                <div className="flex items-center space-x-2 text-yellow-400 mb-3">
                  <Stars className="w-5 h-5" />
                  <h3 className="font-display font-bold text-lg">Forever Sanctuary</h3>
                </div>
                <p className="font-serif-literary italic text-sm sm:text-base leading-relaxed text-pink-200/90 dark:text-pink-200">
                  "No matter what happens in life, this corner is always open for you. May our bond only grow stronger with laughter, forgiveness, and infinite love."
                </p>
                <div className="mt-4 pt-3 border-t border-pink-500/20 text-xs text-pink-300 font-medium">
                  Yours always, with infinite love 💖
                </div>
              </div>

            </div>

          </div>
        )}

        {activeTab === 'constellation' && (
          <ApologyConstellation
            apologies={apologies}
            onOpenLetterView={(apology) => setSelectedLetter(apology)}
            onReact={handleReact}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'burn' && (
          <div className="py-6">
            <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
              <h2 className="font-display text-3xl font-bold">
                The Chamber of Unsent Words
              </h2>
              <p className="font-serif-literary italic text-stone-500 dark:text-stone-400">
                A sacred space for the burdens that cannot be delivered, the confessions you carry in secret, and the forgiveness you grant yourself.
              </p>
              <button
                onClick={() => setIsBurnOpen(true)}
                className="mt-4 px-6 py-2.5 rounded-full bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold shadow-lg"
              >
                Perform Release Ritual
              </button>
            </div>

            {/* Grid of released regrets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {burnedList.map((b) => (
                <div
                  key={b.id}
                  className={`p-5 rounded-3xl border ${
                    isDarkMode 
                      ? 'bg-stone-900/40 border-stone-800 text-stone-200' 
                      : 'bg-white border-stone-200 text-stone-800'
                  }`}
                >
                  <div className="text-[10px] text-amber-500 font-semibold uppercase tracking-wider mb-2">
                    {b.ritual} ritual • {b.location}
                  </div>
                  <p className="font-serif-literary text-sm leading-relaxed italic text-stone-700 dark:text-stone-300">
                    "{b.message}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'compass' && (
          <SincerityCompass
            onOpenCreate={() => setIsCreateOpen(true)}
            isDarkMode={isDarkMode}
          />
        )}

      </main>

      {/* Sanctuary Footer */}
      <footer className={`border-t py-8 mt-12 transition-colors ${
        isDarkMode ? 'border-stone-800/80 text-stone-500' : 'border-stone-200 text-stone-400'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-display font-semibold text-stone-700 dark:text-stone-300">
              Live Apology
            </span>
            <span>—</span>
            <span>A compassionate global sanctuary for restorative reconciliation</span>
          </div>
          <div className="flex items-center space-x-4">
            <button onClick={() => setActiveTab('compass')} className="hover:underline">
              Sincerity Guide
            </button>
            <span>•</span>
            <button onClick={() => setIsCreateOpen(true)} className="hover:underline">
              Speak an Apology
            </button>
            <span>•</span>
            <button onClick={() => setIsBurnOpen(true)} className="hover:underline">
              Burn Regret
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CreateApologyModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateApology}
        isDarkMode={isDarkMode}
      />

      <BurnRegretModal
        isOpen={isBurnOpen}
        onClose={() => setIsBurnOpen(false)}
        burnedList={burnedList}
        onBurnRegret={handleBurnRegret}
        isDarkMode={isDarkMode}
      />

      <ApologyLetterView
        apology={selectedLetter}
        onClose={() => {
          setSelectedLetter(null);
          window.location.hash = '';
        }}
        onRespond={handleRecipientResponse}
        isDarkMode={isDarkMode}
      />

    </div>
  );
}
