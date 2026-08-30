import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { BarChart3, TrendingUp, ArrowUpCircle, ArrowDownCircle, PieChart } from 'lucide-react';
import { formatIDR } from '../utils/format.ts';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

export const ReportsPage: React.FC = () => {
  const { error } = useToast();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const res = await api.getReports();
      setData(res);
    } catch (err: any) {
      error(err?.message || 'Gagal memuat laporan keuangan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  if (isLoading || !data) {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-8 animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 rounded-xl w-64"></div>
        <div className="h-72 bg-slate-200 rounded-[2rem]"></div>
      </div>
    );
  }

  const {
    summary = { netSaving: 0, netSavings: 0, totalSaving: 0, totalExpense: 0 },
    monthlyBreakdown = [],
    categoryBreakdown = [],
    growthTimeline = [],
  } = data || {};

  const netVal = summary?.netSavings ?? summary?.netSaving ?? 0;
  const savingVal = summary?.totalSaving ?? 0;
  const expenseVal = summary?.totalExpense ?? 0;

  const customTooltipFormatter = (value: number) => formatIDR(value);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
          Laporan & Analisis Tabungan 📊
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-1">
          Visualisasi tren pertumbuhan saldo, pemasukan bulanan, dan alokasi pengeluaran.
        </p>
      </div>

      {/* Summary 3-Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Net Balance */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Saldo Bersih Bersama
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-800">
            {formatIDR(netVal)}
          </p>
        </motion.div>

        {/* Total Saving */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-emerald-50/50 border border-emerald-100 rounded-[2rem] p-6"
        >
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpCircle className="w-4 h-4 text-emerald-600" />
            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
              Total Pemasukan Tabungan
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-900">
            {formatIDR(savingVal)}
          </p>
        </motion.div>

        {/* Total Expense */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-rose-50/50 border border-rose-100 rounded-[2rem] p-6"
        >
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownCircle className="w-4 h-4 text-rose-600" />
            <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">
              Total Pengeluaran
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-rose-900">
            {formatIDR(expenseVal)}
          </p>
        </motion.div>
      </div>

      {/* Chart 1: Saldo Growth Timeline (Area Chart) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4"
      >
        <div>
          <h3 className="text-base font-black text-slate-800">Kurva Pertumbuhan Saldo Tabungan</h3>
          <p className="text-xs text-slate-400 font-medium">
            Pergerakan akumulasi saldo dari setiap transaksi
          </p>
        </div>

        <div className="h-64 sm:h-80 w-full pt-4">
          {growthTimeline.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              Belum ada data pertumbuhan saldo.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthTimeline}>
                <defs>
                  <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickLine={false}
                  tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  formatter={(value: any) => [formatIDR(Number(value)), 'Saldo Bersama']}
                  labelFormatter={(label) => `Tanggal: ${label}`}
                  contentStyle={{
                    borderRadius: '16px',
                    backgroundColor: '#1e272e',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#f43f5e"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#balanceGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Chart 2: Monthly Saving vs Expense Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-8 bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4"
        >
          <div>
            <h3 className="text-base font-black text-slate-800">
              Perbandingan Tabungan vs Pengeluaran Bulanan
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Analisis per bulan pemasukan tabungan dan pengeluaran
            </p>
          </div>

          <div className="h-64 sm:h-72 w-full pt-4">
            {monthlyBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Belum ada data bulanan.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickLine={false}
                    tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip
                    formatter={(val: any) => formatIDR(Number(val))}
                    contentStyle={{
                      borderRadius: '16px',
                      backgroundColor: '#1e272e',
                      color: '#fff',
                      border: 'none',
                      fontSize: '12px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="saving" name="Tabungan" fill="#10b981" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expense" name="Pengeluaran" fill="#f43f5e" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Category Breakdown list */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="lg:col-span-4 bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <h3 className="text-base font-black text-slate-800 mb-1">Distribusi Kategori</h3>
            <p className="text-xs text-slate-400 font-medium mb-4">Total alokasi per kategori</p>

            <div className="space-y-3">
              {categoryBreakdown.map((cat: any) => (
                <div
                  key={cat.name}
                  className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat.color || '#6B7280' }}
                    />
                    <span className="text-xs font-bold text-slate-700">{cat.name}</span>
                  </div>
                  <span className="text-xs font-black text-slate-800">{formatIDR(cat.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
