import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  Target,
  CalendarDays,
  BarChart3,
  HeartHandshake,
  Milestone,
  StickyNote,
  Trophy,
  Settings as SettingsIcon,
} from 'lucide-react';

export type NavTab =
  | 'dashboard'
  | 'transactions'
  | 'goals'
  | 'saving-plan'
  | 'reports'
  | 'contribution'
  | 'journey'
  | 'notes'
  | 'achievements'
  | 'settings';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onSelectTab }) => {
  const tabs: Array<{ id: NavTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ReceiptText },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'saving-plan', label: 'Saving Plan', icon: CalendarDays },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'contribution', label: 'Our Contribution', icon: HeartHandshake },
    { id: 'journey', label: 'Our Journey ❤️', icon: Milestone },
    { id: 'notes', label: 'Notes', icon: StickyNote },
    { id: 'achievements', label: 'Achievements', icon: Trophy },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <nav className="bg-slate-50/80 border-b border-slate-200/60 px-4 sm:px-8 py-2 overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-1.5 min-w-max mx-auto max-w-7xl">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/80'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-rose-500' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
