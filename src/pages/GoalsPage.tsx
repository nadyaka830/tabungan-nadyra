import React from 'react';
import { motion } from 'motion/react';
import { Plus, Target, Calendar, CheckCircle2, Trash2, Edit2, Clock, Sparkles } from 'lucide-react';
import { Goal } from '../types/index.ts';
import { formatIDR, formatDateIndo } from '../utils/format.ts';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

interface GoalsPageProps {
  goals: Goal[];
  onOpenAddGoal: () => void;
  onEditGoal: (goal: Goal) => void;
  onRefreshGoals: () => void;
}

export const GoalsPage: React.FC<GoalsPageProps> = ({
  goals,
  onOpenAddGoal,
  onEditGoal,
  onRefreshGoals,
}) => {
  const { success, error } = useToast();

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Yakin ingin menghapus target impian "${name}"?`)) return;

    try {
      await api.deleteGoal(id);
      success('Target tabungan berhasil dihapus.');
      onRefreshGoals();
    } catch (err: any) {
      error(err?.message || 'Gagal menghapus target.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Target & Impian Bersama 🎯
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Wujudkan mimpi Nadyaka & Ara selangkah demi selangkah.
          </p>
        </div>

        <button
          onClick={onOpenAddGoal}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shadow-lg shadow-rose-200/50 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Buat Target Impian</span>
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-[2rem] p-12 text-center shadow-sm">
          <Target className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">Belum ada target impian</h3>
          <p className="text-xs text-slate-400 mt-1 mb-5">
            Mulai rencanakan liburan, tabungan pernikahan, atau dana impian kalian berdua sekarang.
          </p>
          <button
            onClick={onOpenAddGoal}
            className="bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-rose-600 transition-colors cursor-pointer"
          >
            + Buat Target Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((g) => {
            const isCompleted = g.status === 'COMPLETED' || g.progress_percentage >= 100;
            return (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm flex flex-col justify-between overflow-hidden relative group hover:shadow-md transition-all"
              >
                {/* Background image preview if present */}
                {g.image_url && (
                  <div className="h-32 -mx-6 -mt-6 mb-4 overflow-hidden relative">
                    <img
                      src={g.image_url}
                      alt={g.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                    <div className="absolute bottom-3 left-4 text-white">
                      <span className="text-[10px] font-black uppercase bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-md">
                        {isCompleted ? 'Tercapai 🏆' : `${g.remaining_days} Hari Lagi`}
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span
                        className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {isCompleted ? 'COMPLETED' : 'ACTIVE'}
                      </span>
                      <h3 className="text-xl font-black text-slate-800 mt-1.5">{g.name}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-rose-500">{g.progress_percentage}%</p>
                    </div>
                  </div>

                  {g.description && (
                    <p className="text-xs text-slate-500 font-medium line-clamp-2 mb-4">
                      {g.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-4 p-0.5">
                    <div
                      style={{ width: `${Math.min(100, g.progress_percentage)}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                  </div>

                  {/* Target amounts info */}
                  <div className="space-y-2 py-3 border-y border-slate-100 text-xs">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-400">Target Total:</span>
                      <span className="font-bold text-slate-800">{formatIDR(g.target_amount)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-400">Terkumpul:</span>
                      <span className="font-bold text-emerald-600">{formatIDR(g.current_amount)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-400">Sisa Target:</span>
                      <span className="font-bold text-rose-600">{formatIDR(g.remaining_amount)}</span>
                    </div>
                  </div>

                  {/* Savings Demand Estimates */}
                  {!isCompleted && g.remaining_amount > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-3 pt-1 text-[11px]">
                      <div className="bg-slate-50 p-2 rounded-xl text-center">
                        <p className="text-slate-400 font-bold uppercase text-[9px]">Per Hari</p>
                        <p className="font-black text-blue-600">{formatIDR(g.required_per_day)}</p>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-xl text-center">
                        <p className="text-slate-400 font-bold uppercase text-[9px]">Per Minggu</p>
                        <p className="font-black text-purple-600">{formatIDR(g.required_per_week)}</p>
                      </div>
                    </div>
                  )}

                  {/* Couple contribution breakdown */}
                  <div className="mt-3 pt-2 text-[10px] text-slate-500 flex justify-between">
                    <span>N: {formatIDR(g.nadyaka_contribution)}</span>
                    <span>A: {formatIDR(g.ara_contribution)}</span>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 text-xs">
                  <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDateIndo(g.deadline)}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditGoal(g)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Edit Goal"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(g.id, g.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Hapus Goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
