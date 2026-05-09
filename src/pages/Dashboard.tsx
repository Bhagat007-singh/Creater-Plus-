import { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '../components/ui';
import { Activity, Clock, Flame, Globe2, Target, TrendingUp, Search } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { motion } from 'motion/react';

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

interface Trend {
  topic: string;
  reason: string;
  bestPlatform: string;
  suggestedAngle: string;
  viralityScore: number;
  audienceMatch: number;
  daysAlive: number;
  bestTimeToPost: string;
  competition: 'Low' | 'Medium' | 'High';
  underdogAngle: string | null;
}

export function Dashboard() {
  const { preferences } = useUser();
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterRegion, setFilterRegion] = useState(preferences.targetAudience.geography || 'Global');
  const [competitionFilter, setCompetitionFilter] = useState<'All' | 'Low' | 'Medium' | 'High'>('All');

  useEffect(() => {
    if (preferences.onboarded) {
      fetchTrends(filterRegion);
    }
  }, [preferences.onboarded]);

  const fetchTrends = async (region: string) => {
    setLoading(true);
    setError('');
    try {
      const prompt = `As an expert content strategist, analyze current real-time trends for a content creator.
        Creator Profile:
        Niche: ${preferences.niche}
        Target Audience: Age ${preferences.targetAudience.ageGroup}, Location ${region}, Language ${preferences.targetAudience.language}, Interests: ${preferences.targetAudience.interests}
        Platforms: ${preferences.platforms.join(', ')}
        
        Provide 4 highly relevant trending topics.
        Ensure you give a mix of competition levels. If 'High', provide a strong 'underdogAngle' (untapped perspective).
        `;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          toolConfig: { includeServerSideToolInvocations: true },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                reason: { type: Type.STRING, description: "Why it is trending right now" },
                bestPlatform: { type: Type.STRING },
                suggestedAngle: { type: Type.STRING },
                viralityScore: { type: Type.NUMBER, description: "0-100" },
                audienceMatch: { type: Type.NUMBER, description: "0-100 percentage" },
                daysAlive: { type: Type.NUMBER, description: "Estimated trending window days left" },
                bestTimeToPost: { type: Type.STRING, description: "e.g. Thu 6PM or Sat 10AM" },
                competition: { type: Type.STRING, description: "Low, Medium, or High" },
                underdogAngle: { type: Type.STRING, description: "Only required if competition is High, otherwise write null" }
              },
              required: ["topic", "reason", "bestPlatform", "suggestedAngle", "viralityScore", "audienceMatch", "daysAlive", "bestTimeToPost", "competition"]
            }
          }
        }
      });
      if (response.text) {
        setTrends(JSON.parse(response.text));
      }
    } catch (err) {
      setError('Failed to fetch real-time trends. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Real-Time Trend Discovery</h1>
          <p className="opacity-60 text-xs mt-1 flex items-center gap-2">
            <Search className="w-3 h-3" /> Live trends for <strong className="text-white">{preferences.niche}</strong>
          </p>
        </div>
        
        <div className="flex gap-2">
          <div className="flex glass-card p-1">
            {['All', 'Low', 'Medium', 'High'].map(comp => (
              <button 
                key={comp} 
                onClick={() => setCompetitionFilter(comp as any)}
                className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${competitionFilter === comp ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-white'}`}
              >
                {comp}
              </button>
            ))}
          </div>
          <div className="flex glass-card p-1">
             {['Global', preferences.targetAudience.geography].filter(Boolean).map(reg => (
               <button 
                 key={reg} 
                 onClick={() => { setFilterRegion(reg); fetchTrends(reg); }}
                 className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${filterRegion === reg ? 'border-blue-500/50 text-blue-400 bg-blue-500/10' : 'text-zinc-500 hover:text-white'}`}
               >
                 {reg}
               </button>
             ))}
          </div>
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="animate-pulse h-48" />
          ))}
        </div>
      ) : error ? (
        <div className="text-red-400 bg-red-400/10 p-4 rounded-xl border border-red-400/20">{error}</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {trends
            .filter(t => competitionFilter === 'All' || t.competition === competitionFilter)
            .map((trend, i) => (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} key={i}>
              <Card className="h-full flex flex-col group hover:border-white/20 transition-all p-4 relative">
                  <div className="absolute top-4 right-4 text-xs font-bold text-green-400">{trend.audienceMatch}% Match</div>
                  <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">{trend.bestPlatform}</div>
                  <h3 className="font-bold mb-2 pr-12 text-sm">{trend.topic}</h3>
                  <p className="text-[11px] opacity-60 mb-4 leading-relaxed line-clamp-3">{trend.reason}</p>
                  
                  <div className="grid grid-cols-2 gap-3 mb-4 mt-auto">
                    <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                      <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">Trend Window</div>
                      <div className="text-[10px] font-bold text-orange-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {trend.daysAlive} Days Left
                      </div>
                    </div>
                    <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                      <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-1">Competition</div>
                      <div className={`text-[10px] font-bold uppercase ${trend.competition === 'High' ? 'text-red-400' : trend.competition === 'Low' ? 'text-green-400' : 'text-blue-400'}`}>
                        {trend.competition}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-[11px] bg-white/5 border border-white/5 p-3 rounded-lg text-zinc-300 italic mb-2">
                    <span className="font-bold text-blue-400 text-[10px] not-italic block uppercase tracking-wider mb-1">Suggested Angle</span>
                    "{trend.suggestedAngle}"
                  </div>

                  {trend.competition === 'High' && trend.underdogAngle && (
                    <div className="text-[11px] bg-blue-500/10 border border-blue-500/20 text-blue-200 p-3 rounded-lg italic">
                      <span className="font-bold text-blue-400 text-[10px] not-italic block uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Activity className="w-3 h-3" /> Underdog Angle
                      </span>
                      "{trend.underdogAngle}"
                    </div>
                  )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
