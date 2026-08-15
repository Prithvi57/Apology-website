import React, { useState } from 'react';
import { 
  X, 
  Heart, 
  Flame, 
  Share2, 
  Send, 
  ShieldCheck, 
  Sparkles, 
  Check, 
  Clock, 
  Mail, 
  MapPin,
  Feather,
  Copy
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Apology, CardTheme } from '../types';
import { audioSynth } from '../utils/audioSynth';

interface ApologyLetterViewProps {
  apology: Apology | null;
  onClose: () => void;
  onRespond: (id: string, response: { status: 'forgiven' | 'accepted' | 'time' | 'heard'; note?: string; fromName?: string }) => Promise<void>;
  isDarkMode: boolean;
}

export const ApologyLetterView: React.FC<ApologyLetterViewProps> = ({
  apology,
  onClose,
  onRespond,
  isDarkMode,
}) => {
  const [isOpened, setIsOpened] = useState(true);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyStatus, setReplyStatus] = useState<'forgiven' | 'accepted' | 'time' | 'heard'>('forgiven');
  const [replyNote, setReplyNote] = useState('');
  const [responderName, setResponderName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!apology) return null;

  const handleForgiveAction = async (status: 'forgiven' | 'accepted' | 'time' | 'heard') => {
    setReplyStatus(status);
    if (status === 'forgiven') {
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 }
      });
      audioSynth.playChime();
    }
    
    setIsSubmitting(true);
    try {
      await onRespond(apology.id, {
        status,
        note: replyNote || (status === 'forgiven' ? 'I accept your apology and forgive you freely.' : 'I received and read your letter. Thank you for saying this.'),
        fromName: responderName || apology.to
      });
      setShowReplyBox(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}${window.location.pathname}#letter-${apology.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 sm:right-2 p-2 rounded-full bg-stone-900/80 text-stone-300 hover:text-white border border-stone-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Paper Letter Card Container */}
        <div 
          className={`rounded-3xl border shadow-2xl overflow-hidden p-8 sm:p-12 transition-all duration-300 ${
            isDarkMode 
              ? 'dark-paper-pattern border-amber-900/40 text-stone-100' 
              : 'paper-pattern border-[#e8dfcf] text-[#2c241d]'
          }`}
        >
          {/* Letter Seal Header */}
          <div className="flex items-center justify-between border-b border-stone-300/60 dark:border-stone-800 pb-6 mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full bg-amber-900/10 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-800/30 flex items-center justify-center shadow-inner font-display font-bold text-lg">
                <Feather className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400 font-semibold">
                  Personal Apology Letter
                </div>
                <div className="text-sm font-semibold flex items-center space-x-1.5 text-stone-700 dark:text-stone-300">
                  <MapPin className="w-3.5 h-3.5 opacity-70" />
                  <span>{apology.location}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCopyLink}
              className="px-3 py-1.5 rounded-full border border-stone-300 dark:border-stone-700 hover:bg-stone-200/50 dark:hover:bg-stone-800 text-xs font-medium flex items-center space-x-1.5 transition-colors"
              title="Copy shareable link"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Letter</span>
                </>
              )}
            </button>
          </div>

          {/* Letter Addressee */}
          <div className="mb-6 space-y-1">
            <div className="font-serif-literary text-sm italic text-stone-500 dark:text-stone-400">
              Addressed to:
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
              Dearest {apology.to},
            </h2>
          </div>

          {/* Letter Body */}
          <div className="my-8 space-y-4">
            <p className="font-serif-literary text-lg sm:text-xl leading-relaxed italic text-stone-800 dark:text-stone-100 whitespace-pre-line border-l-2 border-amber-600/40 pl-6">
              {apology.message}
            </p>
          </div>

          {/* Signoff */}
          <div className="mt-8 pt-6 border-t border-stone-300/60 dark:border-stone-800 flex justify-end">
            <div className="text-right">
              <div className="font-serif-literary text-sm italic text-stone-500 dark:text-stone-400">
                With sincere remorse and honesty,
              </div>
              <div className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 mt-0.5">
                {apology.from}
              </div>
            </div>
          </div>

          {/* Recipient Response status if already answered */}
          {apology.recipientResponse ? (
            <div className="mt-8 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/60 flex items-start space-x-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
              <div className="text-xs">
                <div className="font-bold text-emerald-900 dark:text-emerald-200">
                  {apology.recipientResponse.fromName || apology.to} has responded:
                </div>
                <div className="mt-1 text-emerald-800 dark:text-emerald-300 font-serif-literary text-sm italic">
                  "{apology.recipientResponse.note || 'Apology received and forgiven.'}"
                </div>
              </div>
            </div>
          ) : (
            /* Recipient Response Interactivity */
            <div className="mt-8 pt-6 border-t border-stone-300/60 dark:border-stone-800">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
                Are you {apology.to}? Respond to this apology:
              </div>

              {!showReplyBox ? (
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => handleForgiveAction('forgiven')}
                    className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-all"
                  >
                    <Heart className="w-3.5 h-3.5 fill-white" />
                    <span>I Forgive You</span>
                  </button>

                  <button
                    onClick={() => {
                      setReplyStatus('time');
                      setShowReplyBox(true);
                    }}
                    className="px-4 py-2 rounded-full border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-medium transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    <span>I Heard This, But Need Time</span>
                  </button>

                  <button
                    onClick={() => {
                      setReplyStatus('accepted');
                      setShowReplyBox(true);
                    }}
                    className="px-4 py-2 rounded-full border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-medium transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 mr-1" />
                    <span>Send a Custom Response Note</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3 p-4 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                    <span>Send your heartfelt response to {apology.from}:</span>
                    <button
                      onClick={() => setShowReplyBox(false)}
                      className="text-stone-400 hover:text-stone-600 text-xs"
                    >
                      Cancel
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder={`Your name or alias (defaults to "${apology.to}")`}
                    value={responderName}
                    onChange={(e) => setResponderName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />

                  <textarea
                    rows={3}
                    placeholder="Write your honest response..."
                    value={replyNote}
                    onChange={(e) => setReplyNote(e.target.value)}
                    className="w-full p-3 rounded-xl border border-stone-200 dark:border-stone-700 text-xs bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                  />

                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => handleForgiveAction(replyStatus)}
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-semibold shadow-sm transition-all"
                    >
                      <span>{isSubmitting ? 'Sending...' : 'Send Response'}</span>
                    </button>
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
