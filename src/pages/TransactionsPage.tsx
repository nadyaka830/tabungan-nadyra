import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Plus,
  Minus,
  Edit2,
  Trash2,
  Filter,
  Calendar,
  Tag,
  Target,
  ArrowUpCircle,
  ArrowDownCircle,
  Download,
} from 'lucide-react';
import { Transaction, Category, Goal, User } from '../types/index.ts';
import { formatIDR, formatDateIndo } from '../utils/format.ts';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

interface TransactionsPageProps {
  categories: Category[];
  goals: Goal[];
  users: User[];
  onOpenAddSaving: () => void;
  onOpenAddExpense: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  categories,
  goals,
  users,
  onOpenAddSaving,
  onOpenAddExpense,
  onEditTransaction,
}) => {
  const { success, error } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters
  const [search, setSearch] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterUserId, setFilterUserId] = useState<string>('ALL');
  const [filterCategoryId, setFilterCategoryId] = useState<string>('ALL');
  const [filterGoalId, setFilterGoalId] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const res = await api.getTransactions({
        search,
        type: filterType,
        userId: filterUserId,
        categoryId: filterCategoryId,
        goalId: filterGoalId,
        startDate,
        endDate,
        page,
        limit: 10,
      });
      const items = Array.isArray(res) ? res : res?.items || res?.data || [];
      const totalCount = Array.isArray(res) ? res.length : res?.total || items.length;
      const totalP = Array.isArray(res) ? Math.max(1, Math.ceil(res.length / 10)) : res?.totalPages || 1;
      setTransactions(items);
      setTotal(totalCount);
      setTotalPages(totalP);
    } catch (err: any) {
      error(err?.message || 'Gagal memuat daftar transaksi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, filterType, filterUserId, filterCategoryId, filterGoalId, startDate, endDate]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTransactions();
  };

  const handleDelete = async (id: string, note: string) => {
    if (!window.confirm(`Yakin ingin menghapus transaksi "${note || 'ini'}"?`)) return;

    try {
      await api.deleteTransaction(id);
      success('Transaksi berhasil dihapus.');
      fetchTransactions();
    } catch (err: any) {
      error(err?.message || 'Gagal menghapus transaksi.');
    }
  };

  const handleExportCSV = () => {
    window.open('/api/backup/export/csv', '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Riwayat Transaksi Tabungan
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Total {total} catatan transaksi tersimpan secara aman di database.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onOpenAddSaving}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>+ Tabungan</span>
          </button>
          <button
            onClick={onOpenAddExpense}
            className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold active:scale-95 transition-all cursor-pointer"
          >
            <Minus className="w-4 h-4 text-rose-500" />
            <span>- Pengeluaran</span>
          </button>
        </div>
      </div>

      {/* Filter Bento Card */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-4">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari transaksi berdasarkan catatan atau nominal..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
            />
          </div>
          <button
            type="submit"
            className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold cursor-pointer"
          >
            Cari
          </button>
        </form>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
          {/* Type Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Tipe Transaksi
            </label>
            <select
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua Tipe</option>
              <option value="SAVING">Tabungan (+)</option>
              <option value="EXPENSE">Pengeluaran (-)</option>
            </select>
          </div>

          {/* User Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Pengguna
            </label>
            <select
              value={filterUserId}
              onChange={(e) => {
                setFilterUserId(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua (Nadyaka & Ara)</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Kategori
            </label>
            <select
              value={filterCategoryId}
              onChange={(e) => {
                setFilterCategoryId(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Goal Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Target Goal
            </label>
            <select
              value={filterGoalId}
              onChange={(e) => {
                setFilterGoalId(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua Target</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          {/* Reset button */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearch('');
                setFilterType('ALL');
                setFilterUserId('ALL');
                setFilterCategoryId('ALL');
                setFilterGoalId('ALL');
                setStartDate('');
                setEndDate('');
                setPage(1);
              }}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2 rounded-xl transition-colors cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Table / List */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-slate-400 font-medium animate-pulse">
            Memuat data transaksi...
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-bold text-slate-600">Tidak ada transaksi ditemukan.</p>
            <p className="text-xs text-slate-400 mt-1">Coba sesuaikan kata kunci pencarian atau filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <th className="pb-3 px-3">Tanggal</th>
                  <th className="pb-3 px-3">Pengguna</th>
                  <th className="pb-3 px-3">Kategori</th>
                  <th className="pb-3 px-3">Target Goal</th>
                  <th className="pb-3 px-3">Catatan</th>
                  <th className="pb-3 px-3 text-right">Nominal</th>
                  <th className="pb-3 px-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-semibold text-slate-700">
                {transactions.map((tx) => {
                  const isSaving = tx.type === 'SAVING';
                  const isNadyaka = tx.user_name.toLowerCase().includes('nadyaka');

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Date */}
                      <td className="py-4 px-3 text-slate-500 whitespace-nowrap text-xs">
                        {formatDateIndo(tx.date)}
                      </td>

                      {/* User */}
                      <td className="py-4 px-3">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white ${
                              isNadyaka ? 'bg-blue-500' : 'bg-rose-500'
                            }`}
                          >
                            {tx.user_initial}
                          </div>
                          <span className="font-bold text-slate-800">{tx.user_name}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700">
                          {tx.category_name}
                        </span>
                      </td>

                      {/* Goal */}
                      <td className="py-4 px-3 text-slate-500 text-xs">
                        {tx.goal_name ? (
                          <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-md">
                            🎯 {tx.goal_name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Umum</span>
                        )}
                      </td>

                      {/* Note */}
                      <td className="py-4 px-3 text-slate-800 max-w-xs truncate">
                        {tx.note || '-'}
                      </td>

                      {/* Amount */}
                      <td className="py-4 px-3 text-right whitespace-nowrap">
                        <span
                          className={`font-black text-sm ${
                            isSaving ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {isSaving ? `+${formatIDR(tx.amount)}` : `-${formatIDR(tx.amount)}`}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onEditTransaction(tx)}
                            title="Edit Transaksi"
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(tx.id, tx.note)}
                            title="Hapus Transaksi"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-6 border-t border-slate-100 text-xs font-bold text-slate-500">
            <span>
              Halaman {page} dari {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
