import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { Button, Card, CardContent, CardHeader, CardTitle } from '../components/ui';
import { Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export function Onboarding() {
  const { updatePreferences } = useUser();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    niche: '',
    ageGroup: '',
    geography: '',
    language: '',
    interests: '',
    platforms: [] as string[],
  });

  const platformsList = ['YouTube', 'Instagram', 'LinkedIn', 'TikTok', 'Podcast', 'X (Twitter)', 'Facebook'];
  const niches = ['Tech', 'Fitness', 'Finance', 'Travel', 'Comedy', 'Education', 'Lifestyle', 'Gaming', 'Food'];

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      updatePreferences({
        onboarded: true,
        niche: formData.niche,
        targetAudience: {
          ageGroup: formData.ageGroup,
          geography: formData.geography,
          language: formData.language,
          interests: formData.interests,
        },
        platforms: formData.platforms,
      });
      navigate('/', { replace: true });
    }
  };

  const togglePlatform = (p: string) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms.includes(p)
        ? prev.platforms.filter((x) => x !== p)
        : [...prev.platforms, p]
    }));
  };

  const isStepValid = () => {
    if (step === 1) return formData.niche !== '';
    if (step === 2) return formData.ageGroup !== '' && formData.language !== '' && formData.geography !== '';
    if (step === 3) return formData.platforms.length > 0;
    return false;
  };

  return (
    <div className="min-h-screen bg-transparent text-white flex items-center justify-center p-4">
      <div className="mesh-bg pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-500/20 text-blue-500 mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold font-sans tracking-tight mb-2">Creator<span className="text-blue-500">Pulse</span></h1>
          <p className="opacity-70">Let's set up your personalized growth engine.</p>
        </div>

        <Card className="glass-card shadow-2xl backdrop-blur-xl">
          <CardHeader>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-bold tracking-widest text-blue-400">STEP 0{step}/03</span>
              <div className="flex gap-1">
                {[1, 2, 3].map(i => (
                  <div key={i} className={`h-1 w-8 rounded-full ${i <= step ? 'bg-blue-500' : 'bg-white/10'}`} />
                ))}
              </div>
            </div>
            <CardTitle>{step === 1 ? "What's your niche?" : step === 2 ? "Who is your audience?" : "Where do you post?"}</CardTitle>
          </CardHeader>
          <CardContent>
            {step === 1 && (
              <div className="flex flex-wrap gap-2">
                {niches.map(niche => (
                  <button
                    key={niche}
                    onClick={() => setFormData({ ...formData, niche })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      formData.niche === niche 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/5'
                    }`}
                  >
                    {niche}
                  </button>
                ))}
                <div className="w-full mt-2">
                  <input
                    type="text"
                    placeholder="Or type your custom niche..."
                    className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    value={niches.includes(formData.niche) ? '' : formData.niche}
                    onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Age Group</label>
                   <div className="flex flex-wrap gap-2">
                    {['Gen A (< 12)', 'Gen Z (12-27)', 'Millennials (28-43)', 'Gen X (44-59)', 'All Ages'].map(age => (
                       <button
                        key={age}
                        onClick={() => setFormData({ ...formData, ageGroup: age })}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all border ${
                          formData.ageGroup === age 
                            ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' 
                            : 'bg-transparent border-white/10 text-zinc-400 hover:border-white/20'
                        }`}
                      >
                        {age}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Primary Location</label>
                    <input
                      type="text"
                      placeholder="e.g. India, USA, Global"
                      className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      value={formData.geography}
                      onChange={(e) => setFormData({ ...formData, geography: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Primary Language</label>
                    <input
                      type="text"
                      placeholder="e.g. English, Hindi"
                      className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      value={formData.language}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Key Interests (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Gaming, Startups, Crypto"
                    className="w-full bg-transparent border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                    value={formData.interests}
                    onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-wrap gap-3">
                {platformsList.map(platform => (
                  <button
                    key={platform}
                    onClick={() => togglePlatform(platform)}
                    className={`px-4 py-3 rounded-xl border flex items-center justify-center w-[calc(50%-6px)] text-sm font-medium transition-all ${
                      formData.platforms.includes(platform)
                        ? 'bg-blue-500/10 border-blue-500 text-blue-500' 
                        : 'bg-transparent border-white/10 text-zinc-400 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-8 flex justify-between">
              {step > 1 ? (
                <Button variant="ghost" onClick={() => setStep(step - 1)}>Back</Button>
              ) : <div />}
              <Button onClick={handleNext} disabled={!isStepValid()} className="group">
                {step === 3 ? 'Launch Dashboard' : 'Continue'} 
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
