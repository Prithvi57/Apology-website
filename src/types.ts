export type ApologyCategory = 
  | 'all'
  | 'love'
  | 'friendship'
  | 'family'
  | 'self'
  | 'unspoken'
  | 'work'
  | 'wholesome';

export type CardTheme = 
  | 'parchment'
  | 'midnight'
  | 'rosewater'
  | 'emerald'
  | 'dusk'
  | 'slate';

export interface ApologyReactions {
  forgive: number;
  hearYou: number;
  warmth: number;
  candle: number;
}

export interface RecipientResponse {
  status: 'forgiven' | 'accepted' | 'time' | 'heard';
  note?: string;
  timestamp: string;
  fromName?: string;
}

export interface Apology {
  id: string;
  to: string;
  from: string;
  category: Exclude<ApologyCategory, 'all'>;
  message: string;
  location: string;
  timestamp: string;
  reactions: ApologyReactions;
  theme: CardTheme;
  isUnsent?: boolean;
  isPrivate?: boolean;
  tags: string[];
  recipientResponse?: RecipientResponse;
  userReacted?: {
    forgive?: boolean;
    hearYou?: boolean;
    warmth?: boolean;
    candle?: boolean;
  };
}

export interface BurnedRegret {
  id: string;
  message: string;
  category: string;
  timestamp: string;
  ritual: 'burn' | 'lantern' | 'rain';
  location: string;
}

export interface SincerityAnalysis {
  sincerityScore: number; // 0 - 100
  toneSummary: string;
  strengths: string[];
  watchOuts: string[];
  pillarScores: {
    accountability: number;
    empathy: number;
    clarity: number;
    restitution: number;
  };
  refinedVariations: {
    gentle: string;
    direct: string;
    poetic: string;
  };
}

export interface SoundscapeState {
  currentTrack: 'none' | 'rain' | 'piano' | 'ocean' | 'vinyl';
  volume: number;
  isPlaying: boolean;
}
