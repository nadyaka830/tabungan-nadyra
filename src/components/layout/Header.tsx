import React from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { DiscordStatus } from '../../types/index.ts';
import { Plus, Minus, Heart, Check, Users } from 'lucide-react';

interface HeaderProps {
  discordStatus?: DiscordStatus | null;
  onOpenAddSaving: () => void;
  onOpenAddExpense: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  discordStatus,
  onOpenAddSaving,
  onOpenAddExpense,
  onOpenSettings,
}) => {
  const { user, allUsers, switchUser } = useAuth();

  const isDiscordConnected = discordStatus?.status === 'CONNECTED';
  const isDiscordError = discordStatus?.status === 'ERROR';

  return (
    <header className="bg-white/85 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-200/50 transform hover:scale-105 transition-transform">
          <Heart className="w-6 h-6 text-white fill-white animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">
              Tabungan Nadyaka & Ara
            </h1>
            <span className="text-rose-500 text-sm font-bold">❤️</span>
          </div>
          <p className="text-[11px] text-slate-400 font-semibold tracking-wider uppercase">
            Ruang Tabungan Berdua
          </p>
        </div>
      </div>

      {/* Right controls: Profile Switcher, Discord Status, Quick Actions */}
      <div className="flex items-center flex-wrap gap-2.5 sm:gap-3.5">
        {/* Couple Profile Switcher */}
        <div className="flex items-center bg-slate-100/80 p-1 rounded-2xl border border-slate-200/60 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 hidden sm:inline">
            Profil:
          </span>
          {allUsers.map((u) => {
            const isActive = user?.id === u.id;
            const isNadyaka = u.username.toLowerCase().includes('nadyaka');
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => switchUser(u.id)}
                title={`Beralih ke profil ${u.name}`}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? isNadyaka
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'bg-rose-500 text-white shadow-sm shadow-rose-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : isNadyaka
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {u.avatar_initial || u.name.charAt(0)}
                </div>
                <span>{u.name}</span>
                {isActive && <Check className="w-3 h-3 text-white ml-0.5" />}
              </button>
            );
          })}
        </div>

        {/* Discord Status Pill */}
        <button
          onClick={onOpenSettings}
          title="Klik untuk melihat konfigurasi webhook Discord di Settings"
          className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            isDiscordConnected
              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100/80 border border-emerald-200/60'
              : isDiscordError
              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/60'
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200 border border-slate-200/60'
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              isDiscordConnected
                ? 'bg-emerald-500 animate-pulse'
                : isDiscordError
                ? 'bg-rose-500'
                : 'bg-slate-400'
            }`}
          />
          {isDiscordConnected
            ? 'Discord Active'
            : isDiscordError
            ? 'Discord Error'
            : 'Discord Setup'}
        </button>

        {/* Quick Transaction Action Buttons */}
        <button
          onClick={onOpenAddSaving}
          className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-slate-900/10 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>+ Tabungan</span>
        </button>

        <button
          onClick={onOpenAddExpense}
          className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/60 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold active:scale-95 transition-all cursor-pointer"
        >
          <Minus className="w-4 h-4 text-rose-500" />
          <span>- Pengeluaran</span>
        </button>
      </div>
    </header>
  );
};

