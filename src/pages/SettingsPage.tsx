import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Settings,
  Bell,
  ShieldCheck,
  Download,
  RotateCw,
  Trash2,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  Database,
  Lock,
} from 'lucide-react';
import { DiscordStatus, NotificationLog, AuditLog } from '../types/index.ts';
import { formatDateIndo, formatDateTimeIndo } from '../utils/format.ts';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

interface SettingsPageProps {
  onRefreshDiscordStatus?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onRefreshDiscordStatus }) => {
  const { success, error } = useToast();

  // Discord State
  const [discordStatus, setDiscordStatus] = useState<DiscordStatus | null>(null);
  const [webhookUrl, setWebhookUrl] = useState<string>('');
  const [webhookName, setWebhookName] = useState<string>('Tabungan Nadyaka & Ara ❤️');
  const [isSavingDiscord, setIsSavingDiscord] = useState<boolean>(false);
  const [isTestingDiscord, setIsTestingDiscord] = useState<boolean>(false);

  // Notification Logs State
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>([]);
  const [isRetrying, setIsRetrying] = useState<string | null>(null);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchAllSettingsData = async () => {
    setIsLoading(true);
    try {
      const [discordRes, notifRes, auditRes] = await Promise.all([
        api.getDiscordStatus(),
        api.getNotifications(1, 10),
        api.getAuditLogs(1, 15),
      ]);
      setDiscordStatus(discordRes);
      setNotificationLogs(notifRes?.items || notifRes?.data || []);
      setAuditLogs(auditRes?.items || auditRes?.data || []);
    } catch (err: any) {
      error(err?.message || 'Gagal memuat pengaturan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllSettingsData();
  }, []);

  const handleSaveDiscord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webhookUrl.trim() || !webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      error('Format URL Discord webhook tidak valid. Pastikan diawali dengan https://discord.com/api/webhooks/');
      return;
    }

    setIsSavingDiscord(true);
    try {
      const res = await api.saveDiscordWebhook(webhookUrl.trim(), webhookName.trim());
      setDiscordStatus(res);
      setWebhookUrl('');
      success('Webhook Discord berhasil disimpan dan dienkripsi AES-256!');
      if (onRefreshDiscordStatus) onRefreshDiscordStatus();
      fetchAllSettingsData();
    } catch (err: any) {
      error(err?.message || 'Gagal menyimpan webhook Discord.');
    } finally {
      setIsSavingDiscord(false);
    }
  };

  const handleTestDiscord = async () => {
    setIsTestingDiscord(true);
    try {
      await api.testDiscordWebhook();
      success('Pesan uji coba berhasil terkirim ke Discord channel! 🔔');
      fetchAllSettingsData();
    } catch (err: any) {
      error(err?.message || 'Gagal mengirim pesan test ke Discord.');
    } finally {
      setIsTestingDiscord(false);
    }
  };

  const handleRemoveDiscord = async () => {
    if (!window.confirm('Yakin ingin menonaktifkan dan menghapus webhook Discord?')) return;

    try {
      const res = await api.removeDiscordWebhook();
      setDiscordStatus(res);
      success('Webhook Discord dinonaktifkan.');
      if (onRefreshDiscordStatus) onRefreshDiscordStatus();
      fetchAllSettingsData();
    } catch (err: any) {
      error(err?.message || 'Gagal menghapus webhook Discord.');
    }
  };

  const handleRetryNotif = async (id: string) => {
    setIsRetrying(id);
    try {
      await api.retryNotification(id);
      success('Notifikasi berhasil dikirim ulang ke Discord.');
      fetchAllSettingsData();
    } catch (err: any) {
      error(err?.message || 'Gagal mengirim ulang notifikasi.');
    } finally {
      setIsRetrying(null);
    }
  };

  const handleExportJSON = () => {
    window.open('/api/backup/export/json', '_blank');
  };

  const handleExportCSV = () => {
    window.open('/api/backup/export/csv', '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
          Pengaturan & Integrasi ⚙️
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-1">
          Konfigurasi notifikasi Discord terenkripsi, riwayat audit log, dan backup data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Discord Webhook Integration (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Discord Webhook Bento Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                  <Bell className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800">Discord Notification Webhook</h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Notifikasi otomatis saat Nadyaka / Ara menambah tabungan atau pengeluaran
                  </p>
                </div>
              </div>

              {/* Status Pill */}
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  discordStatus?.status === 'CONNECTED'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    discordStatus?.status === 'CONNECTED' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                <span>
                  {discordStatus?.status === 'CONNECTED' ? 'Connected' : 'Not Configured'}
                </span>
              </div>
            </div>

            {/* Current Config or Form */}
            {discordStatus?.isConfigured ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-500">Nama Bot / Channel:</span>
                  <span className="font-bold text-slate-800">{discordStatus.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-500 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Webhook URL (Terenkripsi AES-256):</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {discordStatus.maskedUrl}
                  </span>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    onClick={handleTestDiscord}
                    disabled={isTestingDiscord}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isTestingDiscord ? 'Mengirim Test...' : 'Kirim Pesan Uji Coba'}</span>
                  </button>

                  <button
                    onClick={handleRemoveDiscord}
                    className="border border-rose-200 hover:bg-rose-50 text-rose-600 font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Nonaktifkan</span>
                  </button>
                </div>
              </div>
            ) : null}

            {/* Save / Update Webhook Form */}
            <form onSubmit={handleSaveDiscord} className="space-y-4 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {discordStatus?.isConfigured ? 'Perbarui Webhook URL' : 'Hubungkan Webhook Baru'}
              </h4>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Discord Webhook URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://discord.com/api/webhooks/..."
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-mono text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Nama Webhook / Deskripsi
                </label>
                <input
                  type="text"
                  placeholder="Tabungan Nadyaka & Ara ❤️"
                  value={webhookName}
                  onChange={(e) => setWebhookName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingDiscord}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-2xl text-xs sm:text-sm shadow-xl active:scale-98 transition-all cursor-pointer"
              >
                {isSavingDiscord ? 'Menyimpan...' : 'Simpan & Aktifkan Webhook'}
              </button>
            </form>
          </motion.div>

          {/* Notification Logs */}
          <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-black text-slate-800">Riwayat Antrean Notifikasi Discord</h3>
            {notificationLogs.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4">Belum ada riwayat pengiriman notifikasi.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {notificationLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-50 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-black text-[10px] uppercase px-2 py-0.5 rounded-md ${
                            log.status === 'SENT'
                              ? 'bg-emerald-100 text-emerald-700'
                              : log.status === 'FAILED'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {log.status}
                        </span>
                        <span className="font-bold text-slate-800">{log.event_type}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {formatDateTimeIndo(log.created_at)} • Percobaan: {log.attempts}
                        {log.error_message ? ` • Error: ${log.error_message}` : ''}
                      </p>
                    </div>

                    {log.status === 'FAILED' && (
                      <button
                        onClick={() => handleRetryNotif(log.id)}
                        disabled={isRetrying === log.id}
                        className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-blue-600 hover:bg-blue-50 cursor-pointer"
                      >
                        {isRetrying === log.id ? 'Mengirim...' : 'Retry'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Backup Data & Audit Logs (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Data Backup & Export Bento Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border border-slate-100 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-800">Backup & Export Data</h3>
                <p className="text-xs text-slate-400 font-medium">Download cadangan data tabungan bersama</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <button
                onClick={handleExportCSV}
                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold p-3.5 rounded-2xl flex items-center justify-between text-xs transition-colors cursor-pointer"
              >
                <div className="text-left">
                  <p className="font-black text-slate-800">Export Transaksi (CSV)</p>
                  <p className="text-[10px] text-slate-400">Untuk dibuka di Microsoft Excel atau Google Sheets</p>
                </div>
                <Download className="w-4 h-4 text-slate-500" />
              </button>

              <button
                onClick={handleExportJSON}
                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold p-3.5 rounded-2xl flex items-center justify-between text-xs transition-colors cursor-pointer"
              >
                <div className="text-left">
                  <p className="font-black text-slate-800">Full Database Backup (JSON)</p>
                  <p className="text-[10px] text-slate-400">Cadangan seluruh tabel, target, kenangan, & catatan</p>
                </div>
                <Download className="w-4 h-4 text-slate-500" />
              </button>
            </div>
          </motion.div>

          {/* Audit Logs Bento Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-500" />
                <h3 className="text-base font-black text-slate-800">Audit Log Transaksi</h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Live Logs</span>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 bg-slate-50 rounded-xl text-xs space-y-1 hover:bg-slate-100/80 transition-colors"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-800">{log.user_name}</span>
                    <span className="text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {log.action}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 line-clamp-1">{log.details || log.entity_type}</p>
                  <p className="text-[9px] text-slate-400">{formatDateTimeIndo(log.created_at)}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
