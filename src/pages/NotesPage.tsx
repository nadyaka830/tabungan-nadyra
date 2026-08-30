import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StickyNote, Plus, Pin, Trash2, Edit2, X, Sparkles } from 'lucide-react';
import { Note } from '../types/index.ts';
import { formatDateIndo } from '../utils/format.ts';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

export const NotesPage: React.FC = () => {
  const { success, error } = useToast();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Form
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [isPinned, setIsPinned] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const fetchNotes = async () => {
    setIsLoading(true);
    try {
      const res = await api.getNotes();
      setNotes(res || []);
    } catch (err: any) {
      error(err?.message || 'Gagal memuat catatan bersama.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleOpenAdd = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setIsPinned(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (n: Note) => {
    setEditingNote(n);
    setTitle(n.title || '');
    setContent(n.content);
    setIsPinned(Boolean(n.is_pinned));
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      error('Isi catatan tidak boleh kosong.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingNote) {
        await api.updateNote(editingNote.id, {
          title,
          content,
          is_pinned: isPinned,
        });
        success('Catatan berhasil diperbarui!');
      } else {
        await api.createNote({
          title,
          content,
          is_pinned: isPinned,
        });
        success('Catatan baru berhasil ditambahkan! 📝');
      }
      setIsModalOpen(false);
      fetchNotes();
    } catch (err: any) {
      error(err?.message || 'Gagal menyimpan catatan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, noteTitle: string) => {
    if (!window.confirm(`Yakin ingin menghapus catatan "${noteTitle || 'ini'}"?`)) return;

    try {
      await api.deleteNote(id);
      success('Catatan berhasil dihapus.');
      fetchNotes();
    } catch (err: any) {
      error(err?.message || 'Gagal menghapus catatan.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
            Catatan Bersama 📝
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Tempat menyimpan ide liburan, checklist kebutuhan, dan pesan manis untuk Nadyaka & Ara.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shadow-xl active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-rose-400" />
          <span>+ Tulis Catatan Baru</span>
        </button>
      </div>

      {/* Notes Grid */}
      {isLoading ? (
        <div className="py-16 text-center text-slate-400 font-medium animate-pulse">
          Memuat catatan bersama...
        </div>
      ) : notes.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-[2rem] p-12 text-center shadow-sm">
          <StickyNote className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">Belum ada catatan</h3>
          <p className="text-xs text-slate-400 mt-1 mb-5">
            Tulis wishlist liburan atau catatan keuangan pertama kalian berdua.
          </p>
          <button
            onClick={handleOpenAdd}
            className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-800 cursor-pointer"
          >
            + Tulis Catatan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map((n) => {
            const isNadyaka = n.user_name.toLowerCase().includes('nadyaka');
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`rounded-[2rem] p-6 shadow-sm border flex flex-col justify-between transition-all hover:shadow-md ${
                  n.is_pinned
                    ? 'bg-amber-50/60 border-amber-200/80 shadow-amber-500/5'
                    : 'bg-white border-slate-100'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black text-white ${
                          isNadyaka ? 'bg-blue-500' : 'bg-rose-500'
                        }`}
                      >
                        {n.user_initial}
                      </div>
                      <span className="text-xs font-bold text-slate-700">{n.user_name}</span>
                    </div>

                    {n.is_pinned ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-md">
                        <Pin className="w-3 h-3 fill-amber-600" />
                        <span>Pinned</span>
                      </span>
                    ) : null}
                  </div>

                  {n.title && (
                    <h4 className="text-base font-black text-slate-800 mb-2">{n.title}</h4>
                  )}

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {n.content}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100/80 text-xs">
                  <span className="text-[10px] text-slate-400 font-medium">
                    {formatDateIndo(n.created_at)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(n)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(n.id, n.title || 'Catatan')}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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

      {/* Modal Add / Edit Note */}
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
                <h3 className="text-lg font-black text-slate-800">
                  {editingNote ? 'Edit Catatan' : 'Tulis Catatan Baru 📝'}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Judul (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Wishlist Kuliner Bali 🍽️"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Isi Catatan
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tulis pesan, catatan keuangan, atau daftar belanja bersama..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="pinCheckbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="w-4 h-4 text-rose-600 rounded border-slate-300 focus:ring-rose-500"
                  />
                  <label htmlFor="pinCheckbox" className="text-xs font-bold text-slate-700 cursor-pointer">
                    Sematkan / Pin di bagian paling atas
                  </label>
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
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-2xl font-black text-sm shadow-xl active:scale-98 transition-all cursor-pointer"
                  >
                    {isSubmitting ? 'Menyimpan...' : editingNote ? 'Simpan Catatan' : 'Tambah Catatan'}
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
