import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Shield, Activity, Settings, User, LogOut, Wallet } from 'lucide-react';

interface DashboardLayoutProps {
  onLogout: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ onLogout }) => {
  const location = useLocation();
  
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Security Analytics', path: '/dashboard/analytics', icon: Activity },
    { name: 'Wallet Connection', path: '/dashboard/wallet', icon: Wallet },
    { name: 'Activity Logs', path: '/dashboard/logs', icon: Shield },
    { name: 'Profile', path: '/dashboard/profile', icon: User },
    { name: 'Settings', path: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-dark-900">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-dark-800/30 flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyber-blue to-cyber-purple flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-wide">ZKBSecureAuth</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link key={item.path} to={item.path}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive 
                    ? 'bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/20 shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}>
                  <Icon className={`w-5 h-5 ${isActive ? 'text-cyber-blue drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]' : ''}`} />
                  <span className="font-medium">{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={onLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top Navbar */}
        <header className="h-20 border-b border-white/10 bg-dark-800/30 flex items-center justify-between px-8 z-10 backdrop-blur-md">
          <div className="text-sm text-gray-400">
            ZKBSecureAuth Secure Environment <span className="mx-2">•</span> <span className="text-cyber-green flex inline-items-center gap-1"><div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse"></div> System Online</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyber-blue to-cyber-purple p-[2px]">
              <div className="w-full h-full bg-dark-900 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-gray-300" />
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-y-auto p-8 relative z-0">
           {/* Background glow for content area */}
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cyber-blue/5 rounded-full blur-[150px] pointer-events-none -z-10" />
           <Outlet />
        </div>
      </main>
    </div>
  );
};
