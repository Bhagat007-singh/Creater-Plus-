import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { Card, CardHeader, CardTitle, CardContent, Button } from '../components/ui';
import { GoogleGenAI } from '@google/genai';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

export function BrandDeal() {
  const { preferences } = useUser();
  const [pitch, setPitch] = useState('');
  const [generating, setGenerating] = useState(false);
  
  // Mock data for readiness score
  const score = 78;
  const status = score < 50 ? "Not Ready" : score < 80 ? "Almost Ready" : "Brand Deal Ready";
  
  const generatePitch = async () => {
    setGenerating(true);
    try {
      const prompt = `Write a professional brand outreach email for a content creator.
      Niche: ${preferences.niche}
      Platforms: ${preferences.platforms.join(', ')}
      Target Audience: ${preferences.targetAudience.geography}, Age ${preferences.targetAudience.ageGroup}
      Make it short, compelling, and customizable (use brackets for placeholders like [Brand Name]). 
      Focus on value provided to the brand.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt
      });
      if (response.text) setPitch(response.text);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <header>
        <h1 className="text-xl font-bold tracking-tight">Brand Deal Readiness</h1>
        <p className="opacity-60 text-xs mt-1">See how attractive your profile is to sponsors.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1 p-8 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-red-500"></div>
          <h3 className="text-xs font-bold uppercase opacity-60 mb-2 mt-2">Readiness Score</h3>
          <div className="relative w-32 h-32 mb-4">
             <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-white/10" stroke="currentColor" strokeWidth="3" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-orange-500 transition-all duration-1000 ease-out" stroke="currentColor" strokeWidth="3" strokeDasharray={`${score}, 100`} strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
             </svg>
             <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{score}</span>
                <span className="text-[10px] opacity-60">{status}</span>
             </div>
          </div>
          <p className="text-[10px] opacity-70 mb-4">Based on estimated engagement, niche clarity, and consistency.</p>
        </Card>

        <Card className="md:col-span-2 p-6 flex flex-col justify-center">
           <h3 className="text-sm font-bold mb-4">How to improve your score</h3>
           <div className="space-y-3">
             <div className="flex items-start gap-3 p-3 bg-white/5 rounded-lg border border-white/5">
               <AlertCircle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
               <div>
                 <div className="font-bold text-xs">Increase Posting Frequency</div>
                 <div className="text-[11px] opacity-70 mt-1">Post 2 more times this week on {preferences.platforms[0] || 'your main platform'} to show consistency to brands.</div>
               </div>
             </div>
             <div className="flex items-start gap-3 p-3 bg-white/5 rounded-lg border border-white/5">
               <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
               <div>
                 <div className="font-bold text-xs">Niche Clarity</div>
                 <div className="text-[11px] opacity-70 mt-1">Excellent. Brands in the {preferences.niche} space can easily identify your value.</div>
               </div>
             </div>
           </div>
        </Card>
      </div>

      <Card className="overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-bold">Pitch Template Generator</h3>
          </div>
        </div>
        <div className="p-6 relative min-h-[250px] flex flex-col items-start bg-white/5">
          {pitch ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="whitespace-pre-wrap text-[11px] leading-relaxed max-w-2xl mb-6">
              {pitch}
            </motion.div>
          ) : (
            <div className="text-[11px] opacity-60 mb-6 flex-1 flex items-center">
              Click generate to create a custom pitch tailored to your {preferences.niche} audience.
            </div>
          )}
          <Button onClick={generatePitch} disabled={generating} className={pitch ? "mt-4" : ""} variant="default">
            {generating ? 'Drafting...' : 'Generate AI Pitch'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
