import { ReactNode } from 'react';
import { NavLink, Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { LayoutDashboard, MessageSquareText, Map as MapIcon, Target, Users, Zap } from 'lucide-react';
import { cn } from '../components/ui';

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { preferences } = useUser();
  const location = useLocation();

  if (!preferences.onboarded && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  const navItems = [
    { name: 'Trends', path: '/', icon: Zap },
    { name: 'Strategist', path: '/chatbot', icon: MessageSquareText },
    { name: 'Roadmap', path: '/roadmap', icon: MapIcon },
    { name: 'Brand Deals', path: '/brand-deals', icon: Target },
    { name: 'Community', path: '/community', icon: Users },
  ];

  return (
    <div className="flex h-screen bg-transparent text-white font-sans overflow-hidden">
      <div className="mesh-bg" />
      {/* Sidebar */}
      <aside className="w-64 glass-card m-4 mr-2 flex flex-col">
        <div className="p-6 mb-4">
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-blue-500" />
            Creator<span className="text-blue-500">Pulse</span>
          </h1>
        </div>
        <div className="p-4 flex-1">
          <nav className="space-y-2 px-3 text-sm">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 p-3 rounded-lg text-sm transition-all cursor-pointer",
                  isActive ? "bg-blue-500/15 border-r-[3px] border-blue-500 text-blue-500 font-medium" : "opacity-70 hover:opacity-100 hover:bg-white/5"
                )}
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="p-4 mt-auto">
          <div className="glass-card p-4 text-xs">
             <div className="flex justify-between mb-2">
                <span className="opacity-70 flex items-center gap-1"><Target className="w-3 h-3" /> Niche</span>
                <span className="font-bold text-blue-400 truncate max-w-[100px]">{preferences.niche}</span>
             </div>
             <div className="flex justify-between items-center text-xs">
                <span className="opacity-70">Region</span>
                <span className="font-bold text-blue-400 truncate max-w-[100px]">{preferences.targetAudience.geography}</span>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 flex flex-col gap-4 overflow-hidden bg-transparent">
        <div className="flex-1 overflow-auto rounded-xl">
          {children}
        </div>
      </main>
    </div>
  );
}
