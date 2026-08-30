import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, Award, Lock, Sparkles, CheckCircle2 } from 'lucide-react';
import { Achievement } from '../types/index.ts';
import { formatDateIndo } from '../utils/format.ts';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

export const AchievementsPage: React.FC = () => {
  const { error } = useToast();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchAchievements = async () => {
    setIsLoading(true);
    try {
      const res = await api.getAchievements();
      setAchievements(res || []);
    } catch (err: any) {
      error(err?.message || 'Gagal memuat daftar pencapaian.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  const handleCelebrate = (item: Achievement) => {
    if (!item.is_unlocked) return;

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const unlockedCount = achievements.filter((a) => a.is_unlocked).length;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Pencapaian & Lencana 🏆
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Membuka lencana spesial setiap kali kalian mencapai milestone tabungan baru.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200/80 px-4 py-2 rounded-2xl flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-black text-amber-900">
            {unlockedCount} dari {achievements.length} Terbuka
          </span>
        </div>
      </div>

      {/* Achievements Grid */}
      {isLoading ? (
        <div className="py-16 text-center text-slate-400 font-medium animate-pulse">
          Memuat lencana pencapaian...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map((item, idx) => {
            const isUnlocked = Boolean(item.is_unlocked);

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => handleCelebrate(item)}
                className={`rounded-[2rem] p-6 border transition-all relative overflow-hidden ${
                  isUnlocked
                    ? 'bg-white border-amber-200/80 shadow-md shadow-amber-500/5 cursor-pointer hover:scale-102'
                    : 'bg-slate-50/80 border-slate-200/60 opacity-60'
                }`}
              >
                {/* Top Badge icon */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm ${
                      isUnlocked
                        ? 'bg-amber-100/80 border border-amber-200 text-amber-600'
                        : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {isUnlocked ? (
                      item.badge_icon || '🏆'
                    ) : (
                      <Lock className="w-6 h-6 text-slate-400" />
                    )}
                  </div>

                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                      isUnlocked
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isUnlocked ? 'Tercapai 🏆' : 'Terkunci 🔒'}
                  </span>
                </div>

                <h4 className="text-base font-black text-slate-800 mb-1">{item.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">{item.description}</p>

                {isUnlocked && item.unlocked_at && (
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] font-semibold text-emerald-600">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Terbuka pada {formatDateIndo(item.unlocked_at)}</span>
                    </span>
                    <span className="text-slate-400 italic">Klik untuk selebrasi 🎉</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
