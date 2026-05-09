import { useUser } from '../context/UserContext';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '../components/ui';
import { MessageSquare, Heart, Share2, Users } from 'lucide-react';

export function Community() {
  const { preferences } = useUser();

  // Mock data for community feed based on user's niche
  const posts = [
    {
      id: 1,
      author: 'Alex J.',
      role: `${preferences.niche} Creator`,
      content: `Hey everyone! Just hit my first 1k subscribers doing ${preferences.niche} content. Best advice: stick to focusing on ${preferences.targetAudience.geography} specific trends!`,
      likes: 24,
      comments: 5
    },
    {
      id: 2,
      author: 'Sarah M.',
      role: `${preferences.niche} Strategist`,
      content: `Looking for a collab! My audience is mostly ${preferences.targetAudience.ageGroup}. Anyone want to do a crossover video next week?`,
      likes: 12,
      comments: 8
    }
  ];

  return (
    <div className="flex gap-8 max-w-5xl">
      <div className="flex-1 space-y-4">
        <header className="mb-6">
          <h1 className="text-xl font-bold tracking-tight">Community Feed</h1>
          <p className="opacity-60 text-xs mt-1">Connect with other <strong className="text-white">{preferences.niche}</strong> creators.</p>
        </header>

        <Card className="mb-4">
           <div className="p-3 flex gap-3 items-center">
             <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold shrink-0 text-[10px]">
               ME
             </div>
             <input 
               type="text" 
               placeholder="Share a win or ask for feedback..." 
               className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-xs focus:outline-none focus:border-blue-500 transition-colors"
             />
           </div>
        </Card>

        {posts.map(post => (
          <Card key={post.id} className="bg-white/5 border-white/5">
            <CardHeader className="pb-2 p-4">
              <div className="flex justify-between items-start">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-zinc-300 text-xs">
                    {post.author[0]}
                  </div>
                  <div>
                    <div className="font-bold text-xs">{post.author}</div>
                    <div className="text-[10px] opacity-60 uppercase tracking-widest">{post.role}</div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-[11px] text-zinc-300 leading-relaxed mb-4">{post.content}</p>
              <div className="flex gap-6 pt-3 border-t border-white/10 opacity-70">
                <button className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest hover:text-blue-400 transition-colors">
                  <Heart className="w-3 h-3" /> {post.likes}
                </button>
                <button className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors">
                  <MessageSquare className="w-3 h-3" /> {post.comments}
                </button>
                <button className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors ml-auto">
                  <Share2 className="w-3 h-3" /> Share
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="w-72 hidden lg:block space-y-4 pt-16">
        <Card className="bg-white/5 border-white/5">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-widest opacity-60 flex items-center gap-2">
               <Users className="w-3 h-3 text-blue-400" /> Collab Matches
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-2 space-y-3">
            <div className="text-[10px] opacity-60 italic mb-2">Based on your audience ({preferences.targetAudience.ageGroup}, {preferences.targetAudience.geography})</div>
            
            {[1, 2].map(i => (
              <div key={i} className="flex gap-3 items-center p-2 bg-white/5 rounded-lg border border-white/5">
                 <div className="w-6 h-6 rounded-full bg-white/20 shrink-0" />
                 <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold truncate">Creator {i}</div>
                    <div className="text-[9px] text-green-400">85% Audience Match</div>
                 </div>
                 <Button variant="outline" size="sm" className="h-6 text-[10px] px-2 py-0">Collab</Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
