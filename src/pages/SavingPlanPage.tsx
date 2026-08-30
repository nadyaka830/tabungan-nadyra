import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CalendarDays, AlertTriangle, CheckCircle, Save, Sparkles, TrendingUp } from 'lucide-react';
import { SavingPlanData } from '../types/index.ts';
import { formatIDR, formatDateIndo } from '../utils/format.ts';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

interface SavingPlanPageProps {
  onRefreshData?: () => void;
}

export const SavingPlanPage: React.FC<SavingPlanPageProps> = ({ onRefreshData }) => {
  const { success, error } = useToast();
  const [plan, setPlan] = useState<SavingPlanData | null>(null);
  const [nadyakaRate, setNadyakaRate] = useState<string>('');
  const [araRate, setAraRate] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchPlan = async () => {
    setIsLoading(true);
    try {
      const res = await api.getSavingPlans();
      setPlan(res);
      setNadyakaRate(String(res?.nadyaka?.weeklyRate ?? 0));
      setAraRate(String(res?.ara?.weeklyRate ?? 0));
    } catch (err: any) {
      error(err?.message || 'Gagal memuat rencana tabungan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const updated = await api.updateSavingPlans({
        nadyakaWeeklyRate: Number(nadyakaRate) || 0,
        araWeeklyRate: Number(araRate) || 0,
      });
      setPlan(updated);
      success('Rencana tabungan mingguan berhasil diperbarui! ❤️');
      if (onRefreshData) onRefreshData();
    } catch (err: any) {
      error(err?.message || 'Gagal menyimpan rencana tabungan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const parsedNadyaka = Number(nadyakaRate) || 0;
  const parsedAra = Number(araRate) || 0;
  const totalWeekly = parsedNadyaka + parsedAra;
  const totalMonthly = Math.round(totalWeekly * 4.33);

  if (isLoading || !plan) {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-8 animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 rounded-xl w-64"></div>
        <div className="h-64 bg-slate-200 rounded-[2rem]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
          Saving Plan Mingguan 📅
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-1">
          Atur komitmen tabungan mingguan antara Nadyaka & Ara untuk mencapai target tepat waktu.
        </p>
      </div>

      <form onSubmit={handleSavePlan} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Bento: Input Komitmen Tabungan */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-6 bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800">Komitmen Tabungan Mingguan</h3>
              <p className="text-xs text-slate-400 font-medium">
                Tentukan target setoran per minggu untuk masing-masing
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Nadyaka Input */}
            <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-blue-500 text-white font-black flex items-center justify-center text-xs">
                    N
                  </div>
                  <span className="font-bold text-sm text-slate-800">Rencana Nadyaka / Minggu</span>
                </div>
                <span className="text-xs font-bold text-blue-600">{formatIDR(parsedNadyaka)}</span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                  Rp
                </span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={nadyakaRate}
                  onChange={(e) => setNadyakaRate(e.target.value)}
                  className="w-full bg-white border border-blue-200 rounded-xl pl-12 pr-4 py-2.5 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Ara Input */}
            <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-rose-500 text-white font-black flex items-center justify-center text-xs">
                    A
                  </div>
                  <span className="font-bold text-sm text-slate-800">Rencana Ara / Minggu</span>
                </div>
                <span className="text-xs font-bold text-rose-600">{formatIDR(parsedAra)}</span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                  Rp
                </span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={araRate}
                  onChange={(e) => setAraRate(e.target.value)}
                  className="w-full bg-white border border-rose-200 rounded-xl pl-12 pr-4 py-2.5 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-2xl font-black text-sm shadow-xl flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4 text-rose-400" />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Komitmen Tabungan'}</span>
            </button>
          </div>
        </motion.div>

        {/* Right Bento: Total Summary & Goal Feasibility */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-6 space-y-6"
        >
          {/* Total Combined Rates Card */}
          <div className="bg-[#1e272e] rounded-[2rem] p-6 sm:p-8 text-white shadow-xl flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                Total Komitmen Bersama
              </p>
              <h4 className="text-3xl font-black text-white">{formatIDR(totalWeekly)} / Minggu</h4>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Estimasi akumulasi bulanan: ~{formatIDR(totalMonthly)} / Bulan
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-700/60">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Nadyaka</p>
                <p className="text-base font-black text-blue-400">{formatIDR(parsedNadyaka)}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Ara</p>
                <p className="text-base font-black text-rose-400">{formatIDR(parsedAra)}</p>
              </div>
            </div>
          </div>

          {/* Goal Feasibility Card */}
          <div className="bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 shadow-sm">
            <h4 className="text-sm font-black text-slate-800 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-rose-500" />
              <span>Analisis Pencapaian Target Aktif</span>
            </h4>

            {plan.primaryGoal ? (
              <div className="space-y-4 text-xs font-semibold text-slate-700">
                <div className="p-3 bg-slate-50 rounded-2xl flex justify-between items-center">
                  <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Target Utama</p>
                    <p className="font-bold text-slate-800">{plan.primaryGoal.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Sisa Nominal</p>
                    <p className="font-black text-rose-600">{formatIDR(plan.primaryGoal.remaining_amount)}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Kebutuhan per minggu:</span>
                    <span className="font-bold">{formatIDR(plan.primaryGoal.required_per_week)} / minggu</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Rencana kalian saat ini:</span>
                    <span className="font-bold text-emerald-600">{formatIDR(totalWeekly)} / minggu</span>
                  </div>
                </div>

                {/* Status Feasibility Message */}
                {plan.isFeasible ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200/80 rounded-2xl flex items-start gap-2.5 text-emerald-800">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Rencana Tabungan Sesuai Deadline! 🎉</p>
                      <p className="text-[11px] font-medium text-emerald-700 mt-0.5">
                        Dengan komitmen ini, target diperkirakan selesai dalam{' '}
                        <span className="font-bold">{plan.remainingWeeksNeeded} minggu</span> (sekitar{' '}
                        {plan.estimatedCompletionDate ? formatDateIndo(plan.estimatedCompletionDate) : '-'}).
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-2xl flex items-start gap-2.5 text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Perlu Penyesuaian Rencana</p>
                      <p className="text-[11px] font-medium text-amber-800 mt-0.5">
                        {plan.warningMessage || 'Rencana tabungan saat ini belum mencukupi deadline target.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Belum ada target aktif untuk dievaluasi.</p>
            )}
          </div>
        </motion.div>
      </form>
    </div>
  );
};
