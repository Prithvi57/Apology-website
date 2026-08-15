import React, { useState } from 'react';
import { 
  Compass, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  Feather,
  ArrowRight
} from 'lucide-react';

interface SincerityCompassProps {
  onOpenCreate: () => void;
  isDarkMode: boolean;
}

export const SincerityCompass: React.FC<SincerityCompassProps> = ({
  onOpenCreate,
  isDarkMode,
}) => {
  const [testInput, setTestInput] = useState('');
  const [checkedResults, setCheckedResults] = useState<{
    score: number;
    positives: string[];
    warnings: string[];
  } | null>(null);

  const pillars = [
    {
      number: '01',
      title: 'Acknowledge Specific Harm',
      desc: 'Name exactly what you did wrong without vague euphemisms like "what happened" or "mistakes were made".',
      example: '✅ "I am sorry for mocking your presentation in front of the team." vs ❌ "Sorry about earlier."'
    },
    {
      number: '02',
      title: 'Take 100% Responsibility',
      desc: 'Own your choices completely. Eliminate "if you felt hurt", "because I was stressed", or external excuses.',
      example: '✅ "I made a careless decision." vs ❌ "I\'m sorry IF you took it the wrong way."'
    },
    {
      number: '03',
      title: 'Validate Their Emotional Reality',
      desc: 'Demonstrate that you understand the emotional impact, distress, or broken trust caused to the other person.',
      example: '✅ "I understand why that made you feel unvalued and unsafe." vs ❌ "You\'re overreacting."'
    },
    {
      number: '04',
      title: 'Offer Reparation & Growth',
      desc: 'State concrete amends or how you will change your behavior so this harm will not repeat.',
      example: '✅ "I will speak to the team to correct what I said and practice patience." vs ❌ "I\'ll try."'
    },
    {
      number: '05',
      title: 'Relinquish Entitlement',
      desc: 'Forgiveness is a gift from the wounded party, not a transaction you are owed because you said the words.',
      example: '✅ "I understand you may need time and space." vs ❌ "I said sorry, why aren\'t we good?"'
    },
  ];

  const nonApologyTraps = [
    {
      title: 'The Conditional "IF" Trap',
      phrase: '"I am sorry if you were offended."',
      verdict: 'Shifts blame to the recipient\'s sensitivity rather than your harmful action.'
    },
    {
      title: 'The "BUT" Deflection',
      phrase: '"I\'m sorry, but you provoked me."',
      verdict: 'Cancels out the entire apology and weaponizes counter-accusations.'
    },
    {
      title: 'The Self-Pity Martyrdom',
      phrase: '"I guess I\'m just an awful monster."',
      verdict: 'Manipulates the victim into comforting the apologizer instead of receiving amends.'
    },
    {
      title: 'The "Just Joking" Gaslight',
      phrase: '"I was just joking, can\'t you take a joke?"',
      verdict: 'Invalidates their boundaries and trivializes the hurt.'
    }
  ];

  const handleTestApology = () => {
    if (!testInput.trim()) return;

    const lower = testInput.toLowerCase();
    const warnings: string[] = [];
    const positives: string[] = [];

    // Check for non-apology words
    if (lower.includes(' if ') || lower.includes('if you')) {
      warnings.push('Contains "IF" conditional (e.g. "if you felt"), which questions the validity of their pain.');
    }
    if (lower.includes(' but ') || lower.includes('however')) {
      warnings.push('Contains "BUT", which creates a defensive excuse and negates the apology.');
    }
    if (lower.includes('you made me') || lower.includes('you always') || lower.includes('provoked')) {
      warnings.push('Shifts the origin of blame onto the recipient.');
    }
    if (lower.includes('terrible person') || lower.includes('worst human')) {
      warnings.push('Dramatizes self-pity which can pressure the recipient to comfort you.');
    }

    // Check for positive pillars
    if (lower.includes('i am sorry') || lower.includes('i apologize') || lower.includes('forgive me')) {
      positives.push('Directly offers explicit apology terminology.');
    }
    if (lower.includes('my fault') || lower.includes('take full responsibility') || lower.includes('no excuse') || lower.includes('my responsibility')) {
      positives.push('Demonstrates clear, unambiguous accountability.');
    }
    if (lower.includes('understand') || lower.includes('hurt you') || lower.includes('impact') || lower.includes('pain')) {
      positives.push('Shows empathy and acknowledgment of their emotional wound.');
    }
    if (lower.includes('in the future') || lower.includes('promise') || lower.includes('will do better') || lower.includes('change')) {
      positives.push('Proposes forward-looking restitution or behavioral growth.');
    }
    if (lower.includes('your time') || lower.includes('space') || lower.includes('do not expect')) {
      positives.push('Respects emotional boundaries and timeline of the recipient.');
    }

    const calculatedScore = Math.max(20, Math.min(98, (positives.length * 20) - (warnings.length * 25) + 30));

    setCheckedResults({
      score: calculatedScore,
      positives: positives.length ? positives : ['Clear statement of intent.'],
      warnings: warnings.length ? warnings : ['No major defensive traps detected! Clean and honest.']
    });
  };

  return (
    <div className="space-y-12 pb-16 max-w-5xl mx-auto">
      
      {/* Header */}
      <section className="text-center space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
          <Compass className="w-3.5 h-3.5" />
          <span>Restorative Psychology & Communication</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
          The Sincerity Compass
        </h1>
        <p className="font-serif-literary text-base sm:text-lg italic text-stone-600 dark:text-stone-300 max-w-2xl mx-auto leading-relaxed">
          True apologies do not demand closure; they offer repair. Discover the five pillars of healing communication and test your words for authentic sincerity.
        </p>
      </section>

      {/* Interactive Apology Testing Lab */}
      <section className={`p-6 sm:p-8 rounded-3xl border ${
        isDarkMode ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
      }`}>
        <div className="flex items-center space-x-2.5 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
            Apology Sincerity Tester
          </h2>
        </div>
        <p className="text-xs text-stone-500 dark:text-stone-400 mb-3">
          Paste your draft apology below to automatically detect defensive language traps, accountability level, and empathy indicators.
        </p>

        <textarea
          rows={4}
          placeholder='e.g., "I am sorry for breaking my promise last night. I know you were counting on me, and there is no excuse for my absence. I understand if you need time to trust me again."'
          value={testInput}
          onChange={(e) => setTestInput(e.target.value)}
          className={`w-full p-4 rounded-2xl border text-sm font-serif-literary leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
            isDarkMode ? 'bg-stone-950 border-stone-800 text-stone-100' : 'bg-stone-50 border-stone-200 text-stone-900'
          }`}
        />

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-stone-400">
            {testInput.length} characters
          </span>
          <button
            onClick={handleTestApology}
            disabled={!testInput.trim()}
            className="px-5 py-2 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-40"
          >
            Evaluate Sincerity
          </button>
        </div>

        {checkedResults && (
          <div className="mt-6 pt-6 border-t border-stone-200 dark:border-stone-800 space-y-4 animate-in fade-in duration-300">
            <div className="flex items-center space-x-4">
              <div className="text-3xl font-bold font-mono text-amber-600 dark:text-amber-400">
                {checkedResults.score}%
              </div>
              <div>
                <div className="text-xs font-bold text-stone-800 dark:text-stone-200">
                  {checkedResults.score >= 80 ? '🌟 Highly Sincere & Accountable' : checkedResults.score >= 55 ? '⚠️ Moderate Sincerity (Some defensiveness)' : '🛑 Non-Apology Trap Detected'}
                </div>
                <p className="text-xs text-stone-500">
                  Based on psychological restorative justice benchmarks.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40">
                <div className="font-semibold text-emerald-900 dark:text-emerald-300 flex items-center space-x-1 mb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Strengths Found</span>
                </div>
                <ul className="space-y-1 text-emerald-800 dark:text-emerald-300">
                  {checkedResults.positives.map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40">
                <div className="font-semibold text-rose-900 dark:text-rose-300 flex items-center space-x-1 mb-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Watch-outs & Defensiveness</span>
                </div>
                <ul className="space-y-1 text-rose-800 dark:text-rose-300">
                  {checkedResults.warnings.map((w, i) => (
                    <li key={i}>• {w}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* The 5 Pillars Section */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
            The 5 Pillars of a Genuine Apology
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Rooted in clinical psychology and restorative reconciliation frameworks
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pillars.map((pillar) => (
            <div 
              key={pillar.number}
              className={`p-6 rounded-3xl border transition-all ${
                isDarkMode ? 'bg-stone-900/40 border-stone-800' : 'bg-white border-stone-200 shadow-xs'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/50 px-2.5 py-1 rounded-full">
                  {pillar.number}
                </span>
                <h3 className="font-bold text-stone-800 dark:text-stone-200 text-sm">
                  {pillar.title}
                </h3>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed mb-3">
                {pillar.desc}
              </p>
              <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800/60 text-[11px] text-stone-600 dark:text-stone-400 font-mono">
                {pillar.example}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The 4 Non-Apology Traps */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-rose-900 dark:text-rose-300">
            The 4 Pseudo-Apology Traps to Avoid
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            Common conversational habits that accidentally inflict more pain
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {nonApologyTraps.map((trap, idx) => (
            <div
              key={idx}
              className={`p-5 rounded-3xl border ${
                isDarkMode ? 'bg-stone-900/30 border-stone-800' : 'bg-rose-50/40 border-rose-200/80'
              }`}
            >
              <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400 font-semibold text-xs mb-1">
                <XCircle className="w-4 h-4" />
                <span>{trap.title}</span>
              </div>
              <div className="font-serif-literary text-xs italic font-semibold text-stone-800 dark:text-stone-200 my-1">
                {trap.phrase}
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                {trap.verdict}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA to compose */}
      <div className="text-center pt-6">
        <button
          onClick={onOpenCreate}
          className="inline-flex items-center space-x-2 px-8 py-3 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-semibold shadow-lg transition-transform active:scale-95"
        >
          <Feather className="w-4 h-4" />
          <span>Write a Sincere Apology Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </div>
  );
};
