import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowDownCircle, ArrowUpCircle, Calendar, Tag, Target, UserCheck, FileText } from 'lucide-react';
import { Category, Goal, Transaction, User } from '../../types/index.ts';
import { formatIDR } from '../../utils/format.ts';
import { api } from '../../api/client.ts';
import { useToast } from '../../context/ToastContext.tsx';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialType?: 'SAVING' | 'EXPENSE';
  editingTransaction?: Transaction | null;
  categories: Category[];
  goals: Goal[];
  users: User[];
  defaultUserId?: string;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialType = 'SAVING',
  editingTransaction,
  categories,
  goals,
  users,
  defaultUserId,
}) => {
  const { success, error } = useToast();
  const [type, setType] = useState<'SAVING' | 'EXPENSE'>(initialType);
  const [userId, setUserId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [goalId, setGoalId] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setUserId(editingTransaction.user_id);
      setAmount(String(editingTransaction.amount));
      setCategoryId(editingTransaction.category_id);
      setGoalId(editingTransaction.goal_id || '');
      setDate(editingTransaction.date);
      setNote(editingTransaction.note || '');
    } else {
      setType(initialType);
      setUserId(defaultUserId || (users[0]?.id || ''));
      setAmount('');
      const defaultCat = categories.find((c) => (initialType === 'SAVING' ? c.type === 'SAVING' || c.type === 'BOTH' : c.type === 'EXPENSE' || c.type === 'BOTH'));
      setCategoryId(defaultCat?.id || (categories[0]?.id || ''));
      setGoalId(goals.find((g) => g.status === 'ACTIVE')?.id || '');
      setDate(new Date().toISOString().split('T')[0]);
      setNote('');
    }
  }, [editingTransaction, initialType, isOpen, defaultUserId, users, categories, goals]);

  if (!isOpen) return null;

  const filteredCategories = categories.filter((c) => {
    if (type === 'SAVING') return c.type === 'SAVING' || c.type === 'BOTH';
    return c.type === 'EXPENSE' || c.type === 'BOTH';
  });

  const parsedAmount = Number(amount) || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedAmount || parsedAmount <= 0) {
      error('Nominal transaksi harus lebih besar dari 0.');
      return;
    }
    if (!userId) {
      error('Pilih siapa yang menabung atau mengeluarkan (Nadyaka atau Ara).');
      return;
    }
    if (!categoryId) {
      error('Kategori transaksi wajib dipilih.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingTransaction) {
        await api.updateTransaction(editingTransaction.id, {
          user_id: userId,
          type,
          amount: parsedAmount,
          category_id: categoryId,
          goal_id: goalId || null,
          date,
          note,
        });
        success('Transaksi berhasil diperbarui!');
      } else {
        await api.createTransaction({
          user_id: userId,
          type,
          amount: parsedAmount,
          category_id: categoryId,
          goal_id: goalId || null,
          date,
          note,
        });
        success(type === 'SAVING' ? 'Tabungan berhasil dicatat! ❤️' : 'Pengeluaran berhasil dicatat!');
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      error(err?.message || 'Gagal menyimpan transaksi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 max-w-lg w-full p-6 sm:p-8 overflow-hidden relative"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                  type === 'SAVING' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                }`}
              >
                {type === 'SAVING' ? <ArrowUpCircle className="w-6 h-6" /> : <ArrowDownCircle className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  {editingTransaction ? 'Edit Transaksi' : type === 'SAVING' ? 'Tambah Tabungan ❤️' : 'Catat Pengeluaran'}
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  {type === 'SAVING' ? 'Menambah saldo bersama' : 'Mengurangi saldo bersama'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Type selector if creating new */}
            {!editingTransaction && (
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setType('SAVING')}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    type === 'SAVING'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <ArrowUpCircle className="w-4 h-4 text-emerald-500" />
                  <span>+ Tabungan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setType('EXPENSE')}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    type === 'EXPENSE'
                      ? 'bg-white text-rose-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <ArrowDownCircle className="w-4 h-4 text-rose-500" />
                  <span>- Pengeluaran</span>
                </button>
              </div>
            )}

            {/* Amount input */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Jumlah Nominal (IDR)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base">
                  Rp
                </span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  placeholder="Contoh: 100000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3 text-lg font-black text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                />
              </div>
              {parsedAmount > 0 && (
                <p className="mt-1 text-xs font-bold text-emerald-600 pl-1">
                  Format: {formatIDR(parsedAmount)}
                </p>
              )}
            </div>

            {/* User Selector (Nadyaka vs Ara) */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Siapa yang melakukan?</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {users.map((u) => {
                  const isSelected = userId === u.id;
                  const isNadyaka = u.username.toLowerCase().includes('nadyaka');
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setUserId(u.id)}
                      className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                        isSelected
                          ? isNadyaka
                            ? 'border-blue-500 bg-blue-50/50 text-blue-900 shadow-sm'
                            : 'border-rose-500 bg-rose-50/50 text-rose-900 shadow-sm'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80 text-slate-600'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs text-white ${
                          isNadyaka ? 'bg-blue-500' : 'bg-rose-500'
                        }`}
                      >
                        {u.avatar_initial || u.name.charAt(0)}
                      </div>
                      <span className="font-bold text-sm">{u.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category & Goal Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Kategori</span>
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500 cursor-pointer"
                >
                  {filteredCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Goal Linker */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Target className="w-3.5 h-3.5" />
                  <span>Hubungkan ke Goal</span>
                </label>
                <select
                  value={goalId}
                  onChange={(e) => setGoalId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500 cursor-pointer"
                >
                  <option value="">-- Tanpa Target / Umum --</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.progress_percentage}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Tanggal</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Note & Quick emoji tags */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                <span>Catatan</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: Nabung minggu ini ❤️"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
              />
              <div className="flex gap-2 mt-2">
                {['Nabung minggu ini ❤️', 'Bonus kerja ✨', 'Dinner bareng 🍽️', 'Tiket liburan 🏖️'].map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setNote(suggestion)}
                      className="text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      {suggestion}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 py-3 rounded-2xl font-bold text-sm transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 text-white py-3 rounded-2xl font-black text-sm shadow-xl active:scale-98 transition-all cursor-pointer ${
                  type === 'SAVING'
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                    : 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/20'
                } ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isSubmitting ? 'Menyimpan...' : editingTransaction ? 'Simpan Perubahan' : type === 'SAVING' ? 'Simpan Tabungan' : 'Simpan Pengeluaran'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
