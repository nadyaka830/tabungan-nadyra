import React from 'react';
import { motion } from 'motion/react';
import { HeartHandshake, Heart, Sparkles, UserCheck } from 'lucide-react';
import { DashboardData } from '../types/index.ts';
import { formatIDR } from '../utils/format.ts';

interface ContributionPageProps {
  data: DashboardData | null;
}

export const ContributionPage: React.FC<ContributionPageProps> = ({ data }) => {
  if (!data) {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-8 animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 rounded-xl w-64"></div>
        <div className="h-64 bg-slate-200 rounded-[2.5rem]"></div>
      </div>
    );
  }

  const {
    contributions = { nadyaka: { amount: 0, percentage: 0 }, ara: { amount: 0, percentage: 0 }, total: 0 },
    totalSaving = 0,
    balance = 0,
  } = data;
  const nadyaka = contributions?.nadyaka ?? { amount: 0, percentage: 0 };
  const ara = contributions?.ara ?? { amount: 0, percentage: 0 };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
          Kontribusi Bersama Nadyaka & Ara ❤️
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-1">
          Melihat kebersamaan dan konsistensi kita berdua dalam membangun masa depan.
        </p>
      </div>

      {/* Main Quote & Hero Bento Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#1e272e] rounded-[2.5rem] p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden text-center"
      >
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 bg-rose-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-rose-500/30">
            <Heart className="w-6 h-6 text-white fill-white animate-pulse" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-200">
            "Kita Sudah Mengumpulkan..."
          </h3>
          <p className="text-4xl sm:text-5xl font-black text-rose-400 tracking-tighter">
            {formatIDR(totalSaving)}
          </p>
          <p className="text-xs text-slate-400 italic">
            "Bukan tentang siapa yang menabung lebih banyak, tapi tentang langkah kecil yang kita lalui bersama setiap hari."
          </p>
        </div>
      </motion.div>

      {/* 2-Column Couple Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Nadyaka Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border-2 border-blue-100 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white font-black flex items-center justify-center text-lg shadow-md shadow-blue-500/20">
                N
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-800">Nadyaka</h4>
                <p className="text-xs text-slate-400 font-bold uppercase">Kontribusi Tabungan</p>
              </div>
            </div>
            <span className="text-2xl font-black text-blue-600">{nadyaka.percentage}%</span>
          </div>

          <div>
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Total Tabungan</p>
            <p className="text-3xl font-black text-slate-900">{formatIDR(nadyaka.amount)}</p>
          </div>

          {/* Progress fill */}
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
            <div
              style={{ width: `${nadyaka.percentage}%` }}
              className="h-full bg-blue-500 rounded-full"
            />
          </div>
        </motion.div>

        {/* Ara Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white border-2 border-rose-100 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white font-black flex items-center justify-center text-lg shadow-md shadow-rose-500/20">
                A
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-800">Ara</h4>
                <p className="text-xs text-slate-400 font-bold uppercase">Kontribusi Tabungan</p>
              </div>
            </div>
            <span className="text-2xl font-black text-rose-500">{ara.percentage}%</span>
          </div>

          <div>
            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Total Tabungan</p>
            <p className="text-3xl font-black text-slate-900">{formatIDR(ara.amount)}</p>
          </div>

          {/* Progress fill */}
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
            <div
              style={{ width: `${ara.percentage}%` }}
              className="h-full bg-rose-500 rounded-full"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
};
