import { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { GoogleGenAI, Type } from '@google/genai';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui';
import { CheckCircle2, Circle, Milestone, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

interface RoadmapWeek {
  weekNumber: number;
  focus: string;
  tasks: { id: string, task: string, completed: boolean }[];
}

export function Roadmap() {
  const { preferences } = useUser();
  const [weeks, setWeeks] = useState<RoadmapWeek[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (preferences.onboarded) {
      generateRoadmap();
    }
  }, [preferences.onboarded]);

  const generateRoadmap = async () => {
    try {
      const prompt = `Generate a 4-week actionable roadmap for a ${preferences.niche} content creator targeting ${preferences.targetAudience.geography}. They post on ${preferences.platforms.join(', ')}.
      Provide weekly focus areas and 3 clear tasks per week.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                weekNumber: { type: Type.NUMBER },
                focus: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      task: { type: Type.STRING },
                      completed: { type: Type.BOOLEAN }
                    }
                  }
                }
              }
            }
          }
        }
      });
      if (response.text) setWeeks(JSON.parse(response.text));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (weekIndex: number, taskId: string) => {
    setWeeks(prev => prev.map((w, i) => i === weekIndex ? {
      ...w, tasks: w.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
    } : w));
  };

  const getProgress = () => {
    if (!weeks.length) return 0;
    const total = weeks.reduce((acc, w) => acc + w.tasks.length, 0);
    const completed = weeks.reduce((acc, w) => acc + w.tasks.filter(t => t.completed).length, 0);
    return Math.round((completed / total) * 100);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <header>
        <h1 className="text-xl font-bold tracking-tight">Growth Roadmap</h1>
        <p className="opacity-60 text-xs mt-1">Your 4-week step-by-step path to monetization.</p>
      </header>

      {loading ? (
        <div className="space-y-4">
           <Card className="h-32 animate-pulse" />
           <Card className="h-32 animate-pulse" />
        </div>
      ) : (
        <>
          <Card className="p-6 flex flex-col md:flex-row items-center justify-between">
             <div className="flex items-center gap-6">
               <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/10" />
                    <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-blue-500 transition-all duration-1000 ease-out" 
                      strokeDasharray={276} strokeDashoffset={276 - (276 * getProgress()) / 100} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-lg font-bold">{getProgress()}%</span>
                  </div>
               </div>
               <div className="flex-1">
                  <h3 className="font-semibold mb-1 text-sm">Roadmap Progress</h3>
                  <p className="text-[11px] opacity-70">Complete tasks to stay on track. Modifies dynamically based on pace.</p>
               </div>
             </div>
             <div className="mt-4 md:mt-0 glass-card px-4 py-2 flex items-center gap-2">
                <Milestone className="w-4 h-4 text-green-500" />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">Next Checkpoint</div>
                  <div className="text-xs font-semibold">10,000 Views</div>
                </div>
             </div>
          </Card>

          <div className="relative pl-4 space-y-6 border-l-2 border-white/10 ml-4">
            {weeks.map((week, wIndex) => (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: wIndex * 0.1 }} key={week.weekNumber} className="relative">
                <div className="absolute -left-[25px] top-1 w-12 h-12 glass-card bg-black/50 rounded-full flex items-center justify-center border-2 border-blue-500/30">
                  <span className="text-xs font-bold text-blue-400">W{week.weekNumber}</span>
                </div>
                <Card className="ml-10 bg-white/5 border-white/5 hover:border-white/10 p-4 transition-colors">
                  <div className="pb-3 border-b border-white/10 mb-3">
                    <h2 className="text-sm font-bold">Focus: {week.focus}</h2>
                  </div>
                  <div className="space-y-2">
                    {week.tasks.map(task => (
                      <div 
                         key={task.id} 
                         className={`flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${task.completed ? 'bg-blue-500/10 border-blue-500/20' : 'bg-transparent border-white/10 hover:border-white/20'}`}
                         onClick={() => toggleTask(wIndex, task.id)}
                      >
                        <button className="mt-0.5 shrink-0 text-white hover:text-blue-400 focus:outline-none transition-colors">
                          {task.completed ? <CheckCircle2 className="text-blue-500" size={16} /> : <Circle size={16} className="opacity-50" />}
                        </button>
                        <span className={`text-xs ${task.completed ? 'opacity-50 line-through' : ''}`}>{task.task}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
