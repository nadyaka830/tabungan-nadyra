import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Target, Image as ImageIcon, Calendar, FileText } from 'lucide-react';
import { Goal } from '../../types/index.ts';
import { formatIDR } from '../../utils/format.ts';
import { api } from '../../api/client.ts';
import { useToast } from '../../context/ToastContext.tsx';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingGoal?: Goal | null;
}

export const GoalModal: React.FC<GoalModalProps> = ({ isOpen, onClose, onSuccess, editingGoal }) => {
  const { success, error } = useToast();
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [targetAmount, setTargetAmount] = useState<string>('');
  const [deadline, setDeadline] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [status, setStatus] = useState<'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ACTIVE');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (editingGoal) {
      setName(editingGoal.name);
      setDescription(editingGoal.description || '');
      setTargetAmount(String(editingGoal.target_amount));
      setDeadline(editingGoal.deadline);
      setImageUrl(editingGoal.image_url || '');
      setStatus(editingGoal.status);
    } else {
      setName('');
      setDescription('');
      setTargetAmount('');
      // Default deadline: 3 months from today
      const defaultDate = new Date();
      defaultDate.setMonth(defaultDate.getMonth() + 4);
      setDeadline(defaultDate.toISOString().split('T')[0]);
      setImageUrl('https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80');
      setStatus('ACTIVE');
    }
  }, [editingGoal, isOpen]);

  if (!isOpen) return null;

  const parsedAmount = Number(targetAmount) || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      error('Nama target tabungan wajib diisi.');
      return;
    }
    if (!parsedAmount || parsedAmount <= 0) {
      error('Nominal target tabungan harus lebih besar dari 0.');
      return;
    }
    if (!deadline) {
      error('Tanggal deadline target wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingGoal) {
        await api.updateGoal(editingGoal.id, {
          name,
          description,
          target_amount: parsedAmount,
          deadline,
          image_url: imageUrl || null,
          status,
        });
        success('Target tabungan berhasil diperbarui!');
      } else {
        await api.createGoal({
          name,
          description,
          target_amount: parsedAmount,
          deadline,
          image_url: imageUrl || null,
        });
        success('Target tabungan baru berhasil dibuat! 🎯');
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      error(err?.message || 'Gagal menyimpan target tabungan.');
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
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  {editingGoal ? 'Edit Target Tabungan' : 'Buat Target Baru 🎯'}
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Rencanakan impian bersama Nadyaka & Ara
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
            {/* Goal Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Nama Target Impian
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Liburan Bali ❤️"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            {/* Target Amount */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Target Nominal (IDR)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Rp</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  placeholder="Contoh: 10000000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-2.5 text-base font-black text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                />
              </div>
              {parsedAmount > 0 && (
                <p className="mt-1 text-xs font-bold text-rose-600 pl-1">
                  Format: {formatIDR(parsedAmount)}
                </p>
              )}
            </div>

            {/* Deadline & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Target Deadline</span>
                </label>
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                />
              </div>

              {editingGoal && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Status Target
                  </label>
                  <select
                    value={status}
                    onChange={(e: any) => setStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="ACTIVE">ACTIVE (Sedang Berjalan)</option>
                    <option value="COMPLETED">COMPLETED (Tercapai 🏆)</option>
                    <option value="CANCELLED">CANCELLED (Dibatalkan)</option>
                  </select>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                <span>Deskripsi / Rencana</span>
              </label>
              <textarea
                rows={2}
                placeholder="Ceritakan impian atau detail tujuan target ini..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs sm:text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Image URL */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>URL Foto Inspirasi Destinasi</span>
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Submit */}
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
                className="flex-1 bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-2xl font-black text-sm shadow-xl shadow-rose-200/50 active:scale-98 transition-all cursor-pointer"
              >
                {isSubmitting ? 'Menyimpan...' : editingGoal ? 'Simpan Target' : 'Buat Target'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
