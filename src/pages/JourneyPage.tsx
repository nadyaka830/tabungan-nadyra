import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Milestone as MilestoneIcon, Plus, Sparkles, Trash2, Calendar, Image as ImageIcon, X } from 'lucide-react';
import { Milestone } from '../types/index.ts';
import { formatIDR, formatDateIndo } from '../utils/format.ts';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

export const JourneyPage: React.FC = () => {
  const { success, error } = useToast();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Form State
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const fetchMilestones = async () => {
    setIsLoading(true);
    try {
      const res = await api.getJourney();
      setMilestones(res || []);
    } catch (err: any) {
      error(err?.message || 'Gagal memuat perjalanan tabungan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMilestones();
  }, []);

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      error('Judul momen perjalanan wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.addMilestone({
        title,
        description,
        date,
        amount: amount ? Number(amount) : null,
        image_url: imageUrl || null,
      });
      success('Momen kenangan perjalanan berhasil ditambahkan! ❤️');
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      setAmount('');
      setImageUrl('');
      fetchMilestones();
    } catch (err: any) {
      error(err?.message || 'Gagal menambahkan momen perjalanan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (!window.confirm(`Yakin ingin menghapus momen "${itemTitle}"?`)) return;

    try {
      await api.deleteMilestone(id);
      success('Momen perjalanan berhasil dihapus.');
      fetchMilestones();
    } catch (err: any) {
      error(err?.message || 'Gagal menghapus momen.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Our Journey ❤️
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Timeline jejak kenangan dan pencapaian tabungan Nadyaka & Ara.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shadow-lg shadow-rose-200/50 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Momen Kenangan</span>
        </button>
      </div>

      {/* Timeline list */}
      {isLoading ? (
        <div className="py-16 text-center text-slate-400 font-medium animate-pulse">
          Memuat perjalanan kenangan...
        </div>
      ) : milestones.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-[2rem] p-12 text-center shadow-sm">
          <Sparkles className="w-12 h-12 text-rose-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">Belum ada momen perjalanan tercatat</h3>
          <p className="text-xs text-slate-400 mt-1 mb-5">
            Abadikan kenangan pertama kalian saat mulai menabung bersama.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-rose-600 cursor-pointer"
          >
            + Tambah Momen Pertama
          </button>
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 border-l-2 border-rose-200/80 space-y-8 my-6">
          {milestones.map((m, idx) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="relative group"
            >
              {/* Marker dot */}
              <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-rose-500 border-4 border-white shadow-md flex items-center justify-center text-white text-[10px]">
                ❤️
              </div>

              {/* Bento Content Card */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm hover:shadow-md transition-all space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {formatDateIndo(m.date)}
                    </span>
                    <h3 className="text-lg font-black text-slate-800 mt-1.5">{m.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {m.amount && (
                      <span className="font-black text-sm text-emerald-600 bg-emerald-50 px-3 py-1 rounded-xl">
                        {formatIDR(m.amount)}
                      </span>
                    )}
                    <button
                      onClick={() => handleDelete(m.id, m.title)}
                      className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Hapus Momen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {m.description && (
                  <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                    {m.description}
                  </p>
                )}

                {/* Photo preview if available */}
                {m.image_url && (
                  <div className="rounded-2xl overflow-hidden max-h-64 mt-3">
                    <img
                      src={m.image_url}
                      alt={m.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="pt-2 text-[10px] font-semibold text-slate-400">
                  Dicatat oleh: {m.created_by_name || 'Nadyaka & Ara'}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal Add Milestone */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 max-w-lg w-full p-6 sm:p-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800">Tambah Momen Perjalanan ❤️</h3>
                    <p className="text-xs text-slate-400 font-medium">Abadikan kenangan indah kalian berdua</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddMilestone} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Judul Kenangan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pertama kali tabungan tembus 5 Juta!"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                      Nominal Tabungan (Opsional)
                    </label>
                    <input
                      type="number"
                      placeholder="Contoh: 5000000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Cerita Kenangan
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ceritakan momen bahagia atau alasan di balik pencapaian ini..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>URL Foto Kenangan (Opsional)</span>
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    disabled={isSubmitting}
                    className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 py-3 rounded-2xl font-bold text-sm cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-2xl font-black text-sm shadow-xl active:scale-98 transition-all cursor-pointer"
                  >
                    {isSubmitting ? 'Menyimpan...' : 'Simpan Kenangan ❤️'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
