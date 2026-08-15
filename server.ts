import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize GoogleGenAI client (lazy / graceful fallback if key missing)
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

interface StoredApology {
  id: string;
  to: string;
  from: string;
  category: 'love' | 'friendship' | 'family' | 'self' | 'unspoken' | 'work' | 'wholesome';
  message: string;
  location: string;
  timestamp: string;
  reactions: {
    forgive: number;
    hearYou: number;
    warmth: number;
    candle: number;
  };
  theme: 'parchment' | 'midnight' | 'rosewater' | 'emerald' | 'dusk' | 'slate';
  isUnsent?: boolean;
  isPrivate?: boolean;
  tags: string[];
  recipientResponse?: {
    status: 'forgiven' | 'accepted' | 'time' | 'heard';
    note?: string;
    timestamp: string;
    fromName?: string;
  };
}

interface StoredBurnedRegret {
  id: string;
  message: string;
  category: string;
  timestamp: string;
  ritual: 'burn' | 'lantern' | 'rain';
  location: string;
}

// Rich initial seeded apologies from around the world
const apologies: StoredApology[] = [
  {
    id: "apology-sakshi",
    to: "Sakshi (Jaana)",
    from: "With All My Heart",
    category: "love",
    message: "Dearest Sakshi, I'm truly sorry for all the moments I was silly, stubborn, or made you sad. You light up my whole world, and my days are incomplete without your laughter and sweet smile. I promise to always cherish you, listen to you, and make you the happiest person. Please forgive me, jaana! ❤️✨",
    location: "Mumbai / In Your Heart",
    timestamp: new Date().toISOString(),
    reactions: { forgive: 890, hearYou: 1240, warmth: 1680, candle: 950 },
    theme: "rosewater",
    tags: ["sakshi", "jaana", "love", "forgiveness", "sweetheart"]
  },
  {
    id: "apology-1",
    to: "Dad",
    from: "Your youngest",
    category: "family",
    message: "I'm sorry I let pride get in the way of calling you on Sunday evenings. I always told myself I was too busy building my career, but truth is, I just didn't know how to bridge the gap between our generations. I miss your laugh and the sound of you making coffee at 6 AM. I called today, but your voicemail picked up. I promise I will keep calling.",
    location: "Chicago, USA",
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    reactions: { forgive: 342, hearYou: 512, warmth: 489, candle: 219 },
    theme: "parchment",
    tags: ["family", "unspoken", "father-son"]
  },
  {
    id: "apology-2",
    to: "Elena",
    from: "M.",
    category: "love",
    message: "I am sorry for pulling away the moment things got real and vulnerable. When you offered me honest affection, my instinct was to build walls and criticize small things to protect myself from getting hurt. You deserved gentleness, not my unresolved fears. I hope you found someone who holds your hand without shaking.",
    location: "Barcelona, Spain",
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    reactions: { forgive: 618, hearYou: 890, warmth: 745, candle: 402 },
    theme: "dusk",
    tags: ["love", "heartbreak", "growth"]
  },
  {
    id: "apology-3",
    to: "My Younger Self (Age 19)",
    from: "Me at 34",
    category: "self",
    message: "I forgive you for staying so long in rooms where you had to shrink yourself to fit. I'm sorry I spent years hating our body and believing we weren't smart enough. We made it out. We found peace. You did the best you could with the tools and pain you had back then.",
    location: "Melbourne, Australia",
    timestamp: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    reactions: { forgive: 924, hearYou: 1204, warmth: 1450, candle: 830 },
    theme: "emerald",
    tags: ["self-compassion", "healing", "inner-child"]
  },
  {
    id: "apology-4",
    to: "Taro",
    from: "Ken",
    category: "friendship",
    message: "I am so sorry I didn't defend you when that group made jokes behind your back in college. I wanted to fit in so badly that I traded our 10-year friendship for cheap approval from people whose names I don't even remember today. Losing you was the highest price I ever paid for cowardice.",
    location: "Kyoto, Japan",
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    reactions: { forgive: 478, hearYou: 630, warmth: 512, candle: 310 },
    theme: "midnight",
    tags: ["friendship", "regret", "loyalty"]
  },
  {
    id: "apology-5",
    to: "Maya",
    from: "Sam",
    category: "love",
    message: "I’m sorry for breaking the promises we made under the willow tree. I know 'I'm sorry' can't unbreak trust, but I wanted you to know that I never took your kindness for granted, even when my reckless actions made it seem like I did.",
    location: "Vancouver, Canada",
    timestamp: new Date(Date.now() - 1000 * 60 * 250).toISOString(),
    reactions: { forgive: 380, hearYou: 490, warmth: 420, candle: 180 },
    theme: "rosewater",
    tags: ["love", "unspoken", "memories"]
  },
  {
    id: "apology-6",
    to: "Buster (My Golden Retriever)",
    from: "Your human",
    category: "wholesome",
    message: "I'm sorry I rushed our walks during your final autumn because I was stressed about deadlines that don't matter now. I should have let you sniff every single leaf and bark at every squirrel for as long as you wanted. Thank you for 14 years of unconditional love.",
    location: "Edinburgh, Scotland",
    timestamp: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
    reactions: { forgive: 1540, hearYou: 2100, warmth: 2890, candle: 1950 },
    theme: "slate",
    tags: ["pets", "gratitude", "love"]
  },
  {
    id: "apology-7",
    to: "The passenger on Train #4",
    from: "A tired stranger",
    category: "unspoken",
    message: "I'm sorry I gave you a cold glare when your coffee spilled slightly near my shoes on the rainy morning commute. You looked so exhausted and holding back tears, and my reaction only added weight to your day. I should have offered a napkin with a warm smile instead.",
    location: "Berlin, Germany",
    timestamp: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
    reactions: { forgive: 720, hearYou: 910, warmth: 1100, candle: 430 },
    theme: "parchment",
    tags: ["strangers", "kindness", "empathy"]
  }
];

const burnedRegrets: StoredBurnedRegret[] = [
  {
    id: "burned-1",
    message: "I never told her I loved her before she boarded the flight to Zurich. I let fear write the final chapter.",
    category: "love",
    timestamp: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
    ritual: "burn",
    location: "Vienna, Austria"
  },
  {
    id: "burned-2",
    message: "I still feel guilty for choosing a different university than my twin brother, but I need to release this guilt to live my own life.",
    category: "family",
    timestamp: new Date(Date.now() - 1000 * 60 * 190).toISOString(),
    ritual: "lantern",
    location: "Seoul, South Korea"
  }
];

// 1. API: Get all apologies
app.get("/api/apologies", (req, res) => {
  const category = req.query.category as string;
  const search = (req.query.search as string || "").toLowerCase();
  
  let results = [...apologies];
  
  if (category && category !== 'all') {
    results = results.filter(a => a.category === category);
  }
  
  if (search) {
    results = results.filter(a => 
      a.message.toLowerCase().includes(search) ||
      a.to.toLowerCase().includes(search) ||
      a.from.toLowerCase().includes(search) ||
      a.location.toLowerCase().includes(search) ||
      a.tags.some(t => t.toLowerCase().includes(search))
    );
  }

  // Sort by recent
  results.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  res.json({
    apologies: results,
    totalCount: apologies.length,
    totalForgiven: apologies.reduce((acc, a) => acc + a.reactions.forgive, 0),
    totalCandles: apologies.reduce((acc, a) => acc + a.reactions.candle, 0)
  });
});

// 2. API: Get single apology by ID
app.get("/api/apologies/:id", (req, res) => {
  const apology = apologies.find(a => a.id === req.params.id);
  if (!apology) {
    return res.status(404).json({ error: "Apology not found" });
  }
  res.json(apology);
});

// 3. API: Post new apology
app.post("/api/apologies", (req, res) => {
  const { to, from, category, message, location, theme, tags, isUnsent, isPrivate } = req.body;
  
  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  const newApology: StoredApology = {
    id: `apology-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    to: (to || "Someone special").trim(),
    from: (from || "Anonymous").trim(),
    category: category || "unspoken",
    message: message.trim(),
    location: (location || "Somewhere in the world").trim(),
    timestamp: new Date().toISOString(),
    reactions: { forgive: 1, hearYou: 1, warmth: 1, candle: 1 },
    theme: theme || "parchment",
    isUnsent: !!isUnsent,
    isPrivate: !!isPrivate,
    tags: Array.isArray(tags) ? tags : ["heartfelt", category || "unspoken"]
  };

  apologies.unshift(newApology);
  res.status(201).json(newApology);
});

// 4. API: React to apology
app.post("/api/apologies/:id/react", (req, res) => {
  const { id } = req.params;
  const { type } = req.body; // 'forgive' | 'hearYou' | 'warmth' | 'candle'
  
  const apology = apologies.find(a => a.id === id);
  if (!apology) {
    return res.status(404).json({ error: "Apology not found" });
  }

  if (type === 'forgive' || type === 'hearYou' || type === 'warmth' || type === 'candle') {
    apology.reactions[type] += 1;
  }

  res.json(apology);
});

// 5. API: Recipient Response (e.g. "I forgive you", "I need time")
app.post("/api/apologies/:id/respond", (req, res) => {
  const { id } = req.params;
  const { status, note, fromName } = req.body;

  const apology = apologies.find(a => a.id === id);
  if (!apology) {
    return res.status(404).json({ error: "Apology not found" });
  }

  apology.recipientResponse = {
    status: status || "forgiven",
    note: note ? note.trim() : undefined,
    fromName: fromName ? fromName.trim() : apology.to,
    timestamp: new Date().toISOString()
  };

  if (status === 'forgiven') {
    apology.reactions.forgive += 5;
  }

  res.json(apology);
});

// 6. API: Burn / Release Regret
app.post("/api/burned-regrets", (req, res) => {
  const { message, category, ritual, location } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: "Regret text is required" });
  }

  const burned: StoredBurnedRegret = {
    id: `burned-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    message: message.trim(),
    category: category || "general",
    timestamp: new Date().toISOString(),
    ritual: ritual || "burn",
    location: location || "Released to the Cosmos"
  };

  burnedRegrets.unshift(burned);
  res.status(201).json(burned);
});

app.get("/api/burned-regrets", (req, res) => {
  res.json(burnedRegrets.slice(0, 30));
});

// 7. API: Gemini AI Sincerity Coach & Apology Refiner
app.post("/api/gemini/refine-apology", async (req, res) => {
  const { recipient, rawApology, context, desiredTone } = req.body;

  if (!rawApology || !rawApology.trim()) {
    return res.status(400).json({ error: "Raw apology text is required" });
  }

  const ai = getAiClient();
  if (!ai) {
    // Graceful fallback if no Gemini key configured in environment
    return res.json({
      sincerityScore: 88,
      toneSummary: "Honest, direct, and vulnerable.",
      strengths: [
        "Clearly names the action that caused hurt",
        "Avoids using passive voice or blaming circumstances",
        "Acknowledges the other person's emotional reality"
      ],
      watchOuts: [
        "Ensure you don't over-explain your own distress, keeping the focus on their healing"
      ],
      pillarScores: {
        accountability: 90,
        empathy: 85,
        clarity: 92,
        restitution: 80
      },
      refinedVariations: {
        gentle: `Dear ${recipient || "friend"},\n\nI want to sincerely apologize for what happened. I recognize that my actions caused you pain, and I take full responsibility without making excuses. You deserved much better care and respect from me. I value you and will continue to work on being a more mindful person.`,
        direct: `Dear ${recipient || "friend"},\n\nI am sorry for my behavior. There is no justification for what I did. I understand how much it hurt you, and I deeply regret breaking your trust. I am committed to making this right and changing how I act going forward.`,
        poetic: `To ${recipient || "you"},\n\nThere are words that linger in the quiet between what was and what could have been. I am truly sorry for the hurt I left in your footsteps. I hold no excuses, only the earnest wish for your peace and the promise of my own genuine growth.`
      }
    });
  }

  try {
    const prompt = `You are a world-class empathetic communications specialist, restorative justice facilitator, and psychologist specializing in genuine reconciliation and sincere apologies.
    
Analyze this draft apology and provide structured sincerity feedback and 3 distinct refined variations.

APOLOGY DETAILS:
- Recipient: "${recipient || "Someone special"}"
- Context/Background: "${context || "General interpersonal conflict"}"
- Desired Tone: "${desiredTone || "Deeply sincere & accountable"}"
- Draft Message: "${rawApology}"

CRITICAL SINCERITY RULES:
1. Ban faux-apologies: Watch out for "I'm sorry IF you felt hurt", "I was stressed", passive excuses, or turning the spotlight onto the apologizer's self-pity.
2. The 5 Pillars of Apology: Acknowledge specific harm, Take 100% responsibility, Validate their emotions, Offer restitution/growth, and Respect boundaries.
3. Return JSON conforming strictly to the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sincerityScore: {
              type: Type.INTEGER,
              description: "Sincerity score from 0 to 100"
            },
            toneSummary: {
              type: Type.STRING,
              description: "A concise 1-2 sentence assessment of the emotional tone"
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 positive aspects of this apology"
            },
            watchOuts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "1-3 potential pitfalls, excuses, or defensive phrases to avoid"
            },
            pillarScores: {
              type: Type.OBJECT,
              properties: {
                accountability: { type: Type.INTEGER },
                empathy: { type: Type.INTEGER },
                clarity: { type: Type.INTEGER },
                restitution: { type: Type.INTEGER }
              },
              required: ["accountability", "empathy", "clarity", "restitution"]
            },
            refinedVariations: {
              type: Type.OBJECT,
              properties: {
                gentle: {
                  type: Type.STRING,
                  description: "A warm, deeply empathetic, vulnerable version"
                },
                direct: {
                  type: Type.STRING,
                  description: "A clear, concise, no-excuses accountable version"
                },
                poetic: {
                  type: Type.STRING,
                  description: "A literary, heartfelt, emotionally resonant version"
                }
              },
              required: ["gentle", "direct", "poetic"]
            }
          },
          required: [
            "sincerityScore",
            "toneSummary",
            "strengths",
            "watchOuts",
            "pillarScores",
            "refinedVariations"
          ]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: unknown) {
    console.error("Gemini refinement error:", error);
    res.status(500).json({ error: "Failed to generate sincerity analysis" });
  }
});

// 8. API: Gemini AI Compassionate Forgiveness / Reply Generator
app.post("/api/gemini/reply-guidance", async (req, res) => {
  const { apologyMessage, feelingType, boundaryPreference } = req.body;

  const ai = getAiClient();
  if (!ai) {
    return res.json({
      replies: [
        {
          title: "Full Forgiveness & Peace",
          text: "Thank you for saying this. It took courage to reach out, and I appreciate your honesty. I accept your apology and hold no bitterness. Wishing you the best on your path forward."
        },
        {
          title: "Heard, but Need Time & Space",
          text: "I received and read your letter. Thank you for acknowledging what happened. While I appreciate your apology, I still need time and distance to heal. Please respect my boundary for now."
        },
        {
          title: "Gentle Reconnection",
          text: "Your words mean a lot to me. I miss what we had, and hearing your genuine reflection brings a lot of relief. Whenever you are ready, I would love to talk gently."
        }
      ]
    });
  }

  try {
    const prompt = `A user has received the following apology letter:
"${apologyMessage}"

The user is feeling: "${feelingType || "reflective"}" and wants boundaries: "${boundaryPreference || "healthy and compassionate"}".

Generate 3 distinct, emotionally healthy, non-reactive response templates for the recipient:
1. Forgiving & Opening the door gently
2. Acknowledging with firm, respectful boundaries (need time/space)
3. Full closure (accepting apology without needing ongoing contact)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  text: { type: Type.STRING }
                },
                required: ["title", "text"]
              }
            }
          },
          required: ["replies"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: unknown) {
    console.error("Gemini reply guidance error:", error);
    res.status(500).json({ error: "Failed to generate reply options" });
  }
});

// 9. API: Gemini AI Romantic Memory Moment Generator
app.post("/api/gemini/generate-memory-moment", async (req, res) => {
  const { promptText, category, mood } = req.body;

  const ai = getAiClient();
  if (!ai) {
    // Fallback creative memory moment
    return res.json({
      title: promptText ? `Memory: ${promptText.slice(0, 30)}` : "A Starlit Moment Together",
      caption: promptText 
        ? `Remembering when: "${promptText}". Every single second spent with you becomes a treasured memory in my heart.`
        : "Sitting under the midnight sky, watching shooting stars and feeling like the luckiest person just holding your hand.",
      location: "Our Special Place",
      dateLabel: "Timeless Moment",
      sticker: "💖",
      themeColor: "pink",
      romanticQuote: "In you, I found my home, my peace, and my favorite adventure."
    });
  }

  try {
    const prompt = `A user wants to create a romantic visual memory collage item for their loved one 'Sakshi'.
User's memory prompt / concept: "${promptText || "A special romantic day together"}"
Category: "${category || "romantic"}"
Mood: "${mood || "dreamy and affectionate"}"

Generate a sweet, heartfelt, poetic memory card response:
- title: A cute, evocative, short title for this memory
- caption: A 2-3 sentence deeply romantic, nostalgic reflection of this moment
- location: A whimsical or romantic location description (e.g. "Parisian Cafe / Under the Stars", "Our Cozy Corner", "Sunset Point")
- dateLabel: A cute date or season label (e.g., "Golden Autumn Evening", "Late Night Rendezvous", "Rainy Sunday Afternoon")
- sticker: A single emoji sticker (e.g. 💖, 🌸, ✨, ☕, 🌅, 🍫, 🧸)
- themeColor: One of ["pink", "purple", "rose", "amber", "indigo"]
- romanticQuote: A short poetic romantic one-liner dedicated to Sakshi`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            caption: { type: Type.STRING },
            location: { type: Type.STRING },
            dateLabel: { type: Type.STRING },
            sticker: { type: Type.STRING },
            themeColor: { type: Type.STRING },
            romanticQuote: { type: Type.STRING }
          },
          required: ["title", "caption", "location", "dateLabel", "sticker", "themeColor", "romanticQuote"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: unknown) {
    console.error("Gemini memory generator error:", error);
    res.status(500).json({ error: "Failed to generate memory moment" });
  }
});

// Vite middleware & Static Serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Live Apology Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
