import React from 'react';
import { Logo, Button, InteractiveBackground } from './UI';
import { Navbar } from './ui/Navbar';
import { User } from '../types';
import { LayoutDashboard, Globe, LogOut, Hexagon, Flame, CreditCard, UserCircle, CheckSquare } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
}

// Bottom Dock Component
const Dock: React.FC<{
  user: User | null;
  onLogout: () => void;
}> = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentView = location.pathname;

  const DockItem = ({ path, icon: Icon, active }: any) => (
    <button
      onClick={() => navigate(path)}
      className={`relative p-4 rounded-full transition-all duration-300 group ${active ? 'bg-white/10' : 'hover:bg-white/5'}`}
    >
      <Icon className={`w-6 h-6 transition-colors ${active ? 'text-nothing-red' : 'text-gray-400 group-hover:text-white'}`} strokeWidth={1.5} />
      {active && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-nothing-red rounded-full" />}
    </button>
  );

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
      <div className="glass-panel rounded-full px-6 py-2 flex items-center space-x-2 shadow-[0_0_50px_rgba(0,0,0,0.5)]">

        {!user ? (
          <>
            <DockItem path="/" icon={Hexagon} active={currentView === '/'} />
            <div className="w-px h-6 bg-white/10" />
            <Button size="sm" variant="primary" onClick={() => navigate('/auth')}>Connect</Button>
          </>
        ) : (
          <>
            <DockItem path="/dashboard" icon={LayoutDashboard} active={currentView === '/dashboard'} />
            <DockItem path="/marketplace" icon={Globe} active={currentView.startsWith('/marketplace')} />

            {user.role === 'validator' && (
              <DockItem path="/dashboard" icon={CheckSquare} active={currentView === '/dashboard'} />
            )}

            <div className="w-px h-6 bg-white/10" />

            <DockItem path="/retire" icon={Flame} active={currentView === '/retire'} />
            <DockItem path="/subscriptions" icon={CreditCard} active={currentView === '/subscriptions'} />
            <DockItem path="/profile" icon={UserCircle} active={currentView === '/profile'} />

            <div className="w-px h-6 bg-white/10" />
            <button onClick={onLogout} className="p-3 text-gray-500 hover:text-white transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const location = useLocation();
  const currentView = location.pathname;
  const isLanding = currentView === '/';

  return (
    <div className="h-screen w-screen bg-nothing-black overflow-hidden relative text-white selection:bg-nothing-red selection:text-white">
      {/* Top Status Bar */}
      <div className="fixed top-0 left-0 w-full p-6 flex justify-between items-start z-40 pointer-events-none mix-blend-difference">
        <Logo />
        <div className="font-mono text-xs text-gray-500 flex flex-col items-end">
          <span>SYS.VER.2.0</span>
          <span>{user ? `USER: ${user.name}` : 'GUEST_MODE'}</span>
          <span className="text-nothing-red animate-pulse">● LIVE</span>
        </div>
      </div>

      {/* Top Navigation Bar */}
      <Navbar user={user} onLogout={onLogout} />

      {/* Main Scroll Container - Natural scrolling enabled */}
      <div id="scroll-container" className="h-screen overflow-y-auto overflow-x-hidden scroll-smooth">
        {/* Interactive Background - only on non-landing pages */}
        {!isLanding && <InteractiveBackground />}

        <main className={`min-h-screen relative ${user && !isLanding ? 'pt-32' : ''}`}>
          {children}
        </main>
      </div>

      {/* Navigation Dock */}
      <Dock user={user} onLogout={onLogout} />
    </div>
  );
};
