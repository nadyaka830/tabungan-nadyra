import React from 'react';
import { motion } from 'motion/react';
import { Plus, Minus, ArrowRight, Sparkles, Calendar, Trophy, Heart, Target, ChevronRight } from 'lucide-react';
import { DashboardData } from '../types/index.ts';
import { formatIDR, formatDateIndo } from '../utils/format.ts';
import { NavTab } from '../components/layout/Navbar.tsx';

interface DashboardPageProps {
  data: DashboardData | null;
  isLoading: boolean;
  onOpenAddSaving: () => void;
  onOpenAddExpense: () => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  data,
  isLoading,
  onOpenAddSaving,
  onOpenAddExpense,
  onNavigateTab,
}) => {
  if (isLoading || !data) {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-8 animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 rounded-xl w-64"></div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-4 h-64 bg-slate-200 rounded-[2rem]"></div>
          <div className="md:col-span-4 h-64 bg-slate-200 rounded-[2rem]"></div>
          <div className="md:col-span-4 h-64 bg-slate-200 rounded-[2rem]"></div>
        </div>
      </div>
    );
  }

  const {
    balance = 0,
    totalSaving = 0,
    totalExpense = 0,
    contributions = { nadyaka: { amount: 0, percentage: 0 }, ara: { amount: 0, percentage: 0 }, total: 0 },
    activeGoal = null,
    recentTransactions = [],
    savingPlan = null,
  } = data || {};

  const nadyakaPct = contributions?.nadyaka?.percentage ?? 0;
  const araPct = contributions?.ara?.percentage ?? 0;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Bento Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 1. Main Balance Card (lg:col-span-4) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-4 bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 shadow-sm flex flex-col justify-between relative overflow-hidden group"
        >
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-rose-50 rounded-full opacity-50 group-hover:scale-110 transition-transform duration-500 pointer-events-none" />
          
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Total Saldo Bersama
              </p>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-800 tracking-tighter">
              {formatIDR(balance)}
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Sumber: Total Tabungan - Total Pengeluaran
            </p>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={onOpenAddSaving}
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-3 px-3 rounded-xl font-bold text-xs sm:text-sm shadow-xl shadow-slate-200 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>+ Tabungan</span>
            </button>
            <button
              onClick={onOpenAddExpense}
              className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-700 py-3 px-3 rounded-xl font-bold text-xs sm:text-sm active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Minus className="w-4 h-4 text-rose-500" />
              <span>- Pengeluaran</span>
            </button>
          </div>
        </motion.div>

        {/* 2. Mini Stats Grid: Total Saving & Total Expense (lg:col-span-8) */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-emerald-50/50 border border-emerald-100/80 rounded-[2rem] p-6 flex flex-col justify-center"
          >
            <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Total Tabungan
            </p>
            <p className="text-2xl sm:text-3xl font-black text-emerald-900 tracking-tight">
              {formatIDR(totalSaving)}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">
              Akumulasi pemasukan tabungan Nadyaka & Ara
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-rose-50/50 border border-rose-100/80 rounded-[2rem] p-6 flex flex-col justify-center"
          >
            <p className="text-xs font-bold text-rose-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Total Pengeluaran
            </p>
            <p className="text-2xl sm:text-3xl font-black text-rose-900 tracking-tight">
              {formatIDR(totalExpense)}
            </p>
            <p className="text-[11px] text-rose-600 font-semibold mt-1">
              Pengeluaran bersama yang telah tercatat
            </p>
          </motion.div>

          {/* 3. Active Goal Card (Spans full width of right col) */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="sm:col-span-2 bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 shadow-sm relative overflow-hidden"
          >
            {activeGoal ? (
              <>
                <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="bg-rose-100 text-rose-600 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        Active Goal 🎯
                      </span>
                      <span className="text-slate-300 text-xs">•</span>
                      <span className="text-slate-500 text-xs font-semibold">
                        Deadline: {formatDateIndo(activeGoal.deadline)} ({activeGoal.remaining_days} hari lagi)
                      </span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-800">
                      {activeGoal.name}
                    </h3>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl sm:text-3xl font-black text-rose-500">
                      {activeGoal.progress_percentage}%
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Progress Tercapai
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden mb-6 p-0.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${activeGoal.progress_percentage}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full bg-rose-500 rounded-full"
                  />
                </div>

                {/* Metric items */}
                <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-2 border-t border-slate-100">
                  <div className="border-r border-slate-100 pr-2">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">
                      Terkumpul
                    </p>
                    <p className="text-sm sm:text-base font-black text-slate-800">
                      {formatIDR(activeGoal.current_amount)}
                    </p>
                  </div>
                  <div className="border-r border-slate-100 pr-2">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">
                      Sisa Target
                    </p>
                    <p className="text-sm sm:text-base font-black text-slate-800">
                      {formatIDR(activeGoal.remaining_amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">
                      Per Hari
                    </p>
                    <p className="text-sm sm:text-base font-black text-blue-600">
                      {formatIDR(activeGoal.required_per_day)}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-6">
                <Target className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-600">Belum ada target aktif.</p>
                <p className="text-xs text-slate-400 mb-3">Yuk buat target pertama kalian ❤️</p>
                <button
                  onClick={() => onNavigateTab('goals')}
                  className="bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  + Buat Target
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Row 2: Contribution Card (4 cols) + Recent Activities (5 cols) + Mini Bento Cards (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 4. Contribution Card (Dark Bento theme) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-4 bg-[#1e272e] rounded-[2rem] p-6 sm:p-8 shadow-2xl text-white flex flex-col justify-between"
        >
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-6 text-slate-400 italic underline underline-offset-8">
              Kita Sudah Mengumpulkan...
            </h4>

            <div className="space-y-6">
              {/* Nadyaka */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 bg-blue-500 rounded-full border-4 border-blue-900/30 flex items-center justify-center font-black text-white text-sm shadow-xs">
                    N
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                      Nadyaka
                    </p>
                    <p className="text-lg font-black text-white">
                      {formatIDR(contributions.nadyaka.amount)}
                    </p>
                  </div>
                </div>
                <div className="text-blue-400 font-black text-base">{nadyakaPct}%</div>
              </div>

              {/* Ara */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 bg-rose-500 rounded-full border-4 border-rose-900/30 flex items-center justify-center font-black text-white text-sm shadow-xs">
                    A
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                      Ara
                    </p>
                    <p className="text-lg font-black text-white">
                      {formatIDR(contributions.ara.amount)}
                    </p>
                  </div>
                </div>
                <div className="text-rose-400 font-black text-base">{araPct}%</div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-700/50 text-center">
            <p className="text-xs italic text-slate-400 font-medium">
              "Sama-sama nabung buat masa depan kita berdua ❤️"
            </p>
          </div>
        </motion.div>

        {/* 5. Recent Transactions List */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="lg:col-span-5 bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-slate-800 uppercase text-xs tracking-widest">
                Aktivitas Terakhir
              </h4>
              <button
                onClick={() => onNavigateTab('transactions')}
                className="text-[10px] font-bold text-blue-500 hover:text-blue-700 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>LIHAT SEMUA</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {recentTransactions.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">
                Belum ada transaksi tabungan.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentTransactions.map((tx) => {
                  const isSaving = tx.type === 'SAVING';
                  const isNadyaka = tx.user_name.toLowerCase().includes('nadyaka');
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100/80 rounded-2xl transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white ${
                            isNadyaka ? 'bg-blue-500' : 'bg-rose-500'
                          }`}
                        >
                          {tx.user_initial}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 line-clamp-1">
                            {tx.note || (isSaving ? 'Setoran Tabungan' : 'Pengeluaran')}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {formatDateIndo(tx.date)} • {tx.category_name}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`font-black text-xs sm:text-sm shrink-0 ml-2 ${
                          isSaving ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isSaving ? `+${formatIDR(tx.amount)}` : `-${formatIDR(tx.amount)}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>

        {/* 6. Mini Bento Cards (3 cards stacked) */}
        <div className="lg:col-span-3 flex flex-col gap-3.5">
          {/* Saving Plan Mini */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={() => onNavigateTab('saving-plan')}
            className="bg-white border border-slate-100 hover:border-amber-200 rounded-[2rem] p-5 shadow-sm flex items-center justify-between cursor-pointer transition-all hover:shadow-md"
          >
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">
                Saving Plan
              </p>
              <p className="text-sm font-black text-slate-800">
                {formatIDR(savingPlan.totalWeeklyPlan)} / Minggu
              </p>
            </div>
            <div className="w-10 h-10 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
          </motion.div>

          {/* Our Journey Mini */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            onClick={() => onNavigateTab('journey')}
            className="bg-white border border-slate-100 hover:border-rose-200 rounded-[2rem] p-5 shadow-sm flex items-center justify-between cursor-pointer transition-all hover:shadow-md"
          >
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">
                Our Journey ❤️
              </p>
              <p className="text-sm font-black text-slate-800">Timeline & Kenangan</p>
            </div>
            <div className="w-10 h-10 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </motion.div>

          {/* Achievements Mini */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            onClick={() => onNavigateTab('achievements')}
            className="bg-white border border-slate-100 hover:border-blue-200 rounded-[2rem] p-5 shadow-sm flex items-center justify-between cursor-pointer transition-all hover:shadow-md"
          >
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">
                Achievements
              </p>
              <p className="text-sm font-black text-slate-800">Lencana Pencapaian</p>
            </div>
            <div className="w-10 h-10 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
