import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { GoogleGenAI } from '@google/genai';
import { Card } from '../components/ui';
import { Send, Bot, User as UserIcon } from 'lucide-react';
import Markdown from 'react-markdown';

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

export function Chatbot() {
  const { preferences } = useUser();
  const [messages, setMessages] = useState<{ role: 'user' | 'model', content: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Create chat session lazily
  const chatRef = useRef<any>(null);

  useEffect(() => {
    if (!chatRef.current) {
       chatRef.current = ai.chats.create({
         model: 'gemini-3.1-pro-preview',
         config: {
           systemInstruction: `You are CreatorPulse AI, an elite personal content strategist. 
            Do NOT act like a generic AI assistant. You explicitly know this about the user:
            Niche: ${preferences.niche}
            Audience: Age ${preferences.targetAudience.ageGroup}, Location: ${preferences.targetAudience.geography}, Language: ${preferences.targetAudience.language}, Interests: ${preferences.targetAudience.interests}
            Platforms: ${preferences.platforms.join(', ')}
            
            When asked "what should I post this week", "write a hook", "how do I grow faster", or "review my idea", provide hyper-specific, actionable advice tailored ONLY to their niche and platforms.
            If asked to generate a script, write a full, compelling script formatted beautifully. Use standard Markdown styling.`,
         }
       });
       setMessages([{ role: 'model', content: `Hey! I'm your CreatorPulse Strategist. I see you're building in the **${preferences.niche}** space targeting **${preferences.targetAudience.geography}**. How can we grow your channels today?` }]);
    }
  }, [preferences]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const responseStream = await chatRef.current.sendMessageStream({ message: userMessage });
      let fullResponse = '';
      setMessages(prev => [...prev, { role: 'model', content: '' }]);
      
      for await (const chunk of responseStream) {
         if (chunk.text) {
           fullResponse += chunk.text;
           setMessages(prev => {
             const newMsgs = [...prev];
             newMsgs[newMsgs.length - 1].content = fullResponse;
             return newMsgs;
           });
         }
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', content: '*Error communicating with Strategist.*' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      <header className="mb-4">
        <h1 className="text-xl font-bold tracking-tight">AI Content Strategist</h1>
        <p className="text-xs opacity-60 mt-1">Your personal guide for hooks, scripts, and growth.</p>
      </header>

      <Card className="flex-1 flex flex-col p-0 overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'model' ? 'bg-blue-500 text-white' : 'bg-white/20 text-white'}`}>
                {msg.role === 'model' ? <Bot size={16} /> : <UserIcon size={16} />}
              </div>
              <div className={`max-w-[80%] rounded-xl px-4 py-3 text-[13px] leading-relaxed ${msg.role === 'user' ? 'bg-white/10 rounded-tr-none' : 'bg-blue-500/10 rounded-tl-none border border-blue-500/20'}`}>
                <div className="prose prose-invert prose-blue max-w-none prose-sm">
                   <Markdown>{msg.content}</Markdown>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-blue-500/10 border border-blue-500/20 px-4 py-3 rounded-xl rounded-tl-none">
                <span className="flex space-x-1">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
                </span>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-3 border-t border-white/10">
          <form onSubmit={handleSend} className="bg-white/5 rounded-lg flex items-center p-2 relative">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask for a video hook, post idea, or review..."
              className="w-full bg-transparent border-none px-2 py-1 text-sm focus:outline-none transition-colors pr-10"
            />
            <button 
              type="submit" 
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-2 text-white bg-blue-500 hover:bg-blue-600 rounded-md disabled:opacity-50 transition-colors"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
