import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ShoppingBag,
  Sparkles,
  GraduationCap,
  Newspaper,
  Award,
  Mail,
  Settings,
  LogOut,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab }) => {
  const { logout, user } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders & Sales', icon: ShoppingBag, badge: 'Live' },
    { id: 'books', label: 'Books Publications', icon: BookOpen },
    { id: 'droplet', label: 'Droplet.co Store', icon: Sparkles },
    { id: 'magazine', label: 'Web Magazine', icon: Newspaper },
    { id: 'courses', label: 'Academy & Courses', icon: GraduationCap },
    { id: 'awards', label: 'Mazhathulli Awards', icon: Award },
    { id: 'enquiries', label: 'Enquiries & Submissions', icon: Mail },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-screen border-r border-slate-800">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-[#00A859] flex items-center justify-center text-white shadow-lg shadow-[#00A859]/20 font-bold text-lg font-serif">
          മ
        </div>
        <div>
          <h1 className="font-bold text-white text-base tracking-tight leading-tight">Mazhathulli</h1>
          <p className="text-[10px] text-[#00A859] uppercase tracking-widest font-semibold">CMS & Store Desk</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="p-4 flex-1 space-y-1.5 overflow-y-auto">
        <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Management
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#00A859] text-white shadow-md shadow-[#00A859]/20 font-semibold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`px-1.5 py-0.5 text-[10px] rounded-md font-bold uppercase ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[#00A859]/20 text-[#00A859]'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer / Storefront link & Logout */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        <a
          href="http://localhost:3000"
          target="_blank"
          rel="noreferrer"
          className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-[#00A859]" />
            View Storefront
          </span>
          <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">:3000</span>
        </a>

        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
