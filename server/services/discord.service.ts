import { db, NotificationLogRow } from '../database/db.ts';
import { encryptString, decryptString, maskWebhookUrl } from '../utils/crypto.ts';
import { formatIDR, formatJakartaDate } from '../utils/formatter.ts';
import { AuditLogService } from './audit.service.ts';

export class DiscordService {
  /**
   * Validates if a URL is a syntactically correct Discord webhook URL.
   */
  public static isValidDiscordWebhook(url: string): boolean {
    if (!url || typeof url !== 'string') return false;
    try {
      const parsed = new URL(url.trim());
      const isDiscordHost = parsed.hostname === 'discord.com' || parsed.hostname === 'discordapp.com';
      const isWebhookPath = parsed.pathname.startsWith('/api/webhooks/');
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && isDiscordHost && isWebhookPath;
    } catch {
      return false;
    }
  }

  /**
   * Retrieves active webhook URL (decrypted for backend use only).
   */
  public static getActiveWebhook(): { id: string; url: string; name: string } | null {
    const active = db.schema.discord_webhooks.find((w) => w.is_active === 1);
    if (!active) return null;

    try {
      const decryptedUrl = decryptString({
        encryptedText: active.encrypted_url,
        iv: active.iv,
        authTag: active.auth_tag,
      });
      return {
        id: active.id,
        url: decryptedUrl,
        name: active.name,
      };
    } catch (err) {
      console.error('Failed to decrypt Discord webhook URL:', err);
      return null;
    }
  }

  /**
   * Get safe webhook status for frontend (masked URL).
   */
  public static getWebhookStatus() {
    const active = db.schema.discord_webhooks.find((w) => w.is_active === 1);
    if (!active) {
      return {
        status: 'NOT_CONFIGURED',
        isConfigured: false,
        maskedUrl: '',
        name: '',
        updatedAt: null,
      };
    }

    try {
      const decryptedUrl = decryptString({
        encryptedText: active.encrypted_url,
        iv: active.iv,
        authTag: active.auth_tag,
      });
      return {
        status: 'CONNECTED',
        isConfigured: true,
        maskedUrl: maskWebhookUrl(decryptedUrl),
        name: active.name,
        updatedAt: active.updated_at,
      };
    } catch {
      return {
        status: 'ERROR',
        isConfigured: true,
        maskedUrl: '••••••••••••••••••••••••',
        name: active.name,
        updatedAt: active.updated_at,
      };
    }
  }

  /**
   * Saves or replaces Discord webhook with AES-256 encryption.
   */
  public static saveWebhook(url: string, userId: string, userName: string, name: string = 'Primary Discord Channel') {
    const cleanUrl = url.trim();
    if (!this.isValidDiscordWebhook(cleanUrl)) {
      throw new Error('URL Discord Webhook tidak valid. Pastikan format https://discord.com/api/webhooks/...');
    }

    const encrypted = encryptString(cleanUrl);
    const now = new Date().toISOString();

    db.transaction(() => {
      // Deactivate existing active webhooks
      for (const hook of db.schema.discord_webhooks) {
        hook.is_active = 0;
        hook.updated_at = now;
      }

      // Add new active webhook
      const newHook = {
        id: db.generateId(),
        name,
        encrypted_url: encrypted.encryptedText,
        iv: encrypted.iv,
        auth_tag: encrypted.authTag,
        is_active: 1,
        created_by: userId,
        created_at: now,
        updated_at: now,
      };

      db.schema.discord_webhooks.push(newHook);
    });

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'REPLACE_DISCORD_WEBHOOK',
      entity_type: 'DISCORD_WEBHOOK',
      details: { masked_url: maskWebhookUrl(cleanUrl), name },
    });

    return this.getWebhookStatus();
  }

  /**
   * Disables/removes active webhook.
   */
  public static removeWebhook(userId: string, userName: string) {
    const now = new Date().toISOString();
    db.transaction(() => {
      for (const hook of db.schema.discord_webhooks) {
        hook.is_active = 0;
        hook.updated_at = now;
      }
    });

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'REMOVE_DISCORD_WEBHOOK',
      entity_type: 'DISCORD_WEBHOOK',
      details: { action: 'disabled_all_webhooks' },
    });

    return this.getWebhookStatus();
  }

  /**
   * Helper to execute HTTP request to Discord.
   */
  private static async postToDiscord(webhookUrl: string, payload: any): Promise<void> {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Discord API error (${response.status}): ${errText || response.statusText}`);
    }
  }

  /**
   * Sends test notification.
   */
  public static async sendTestNotification(userId: string, userName: string) {
    const active = this.getActiveWebhook();
    if (!active) {
      throw new Error('Discord webhook belum dikonfigurasi.');
    }

    const payload = {
      username: 'Tabungan Nadyaka & Ara ❤️',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/833/833472.png',
      embeds: [
        {
          title: '🔔 Uji Coba Koneksi Discord Webhook',
          description: `Halo! Koneksi notifikasi **Tabungan Nadyaka & Ara ❤️** berhasil terhubung dengan sempurna.\nSetiap transaksi tabungan & pengeluaran akan otomatis terkirim ke sini. ✨`,
          color: 0xf43f5e, // Rose pink
          fields: [
            { name: 'Diuji Oleh', value: `👤 ${userName}`, inline: true },
            { name: 'Waktu', value: `🕒 ${formatJakartaDate()}`, inline: true },
            { name: 'Status', value: '🟢 Active & Ready', inline: true },
          ],
          footer: {
            text: 'Tabungan Nadyaka & Ara • Bersama Mencapai Impian ❤️',
          },
          timestamp: new Date().toISOString(),
        },
      ],
    };

    const logEntry: NotificationLogRow = {
      id: db.generateId(),
      event_type: 'TEST_WEBHOOK',
      transaction_id: null,
      provider: 'DISCORD',
      status: 'PENDING',
      attempts: 1,
      payload_preview: JSON.stringify(payload.embeds[0]),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      await this.postToDiscord(active.url, payload);
      logEntry.status = 'SENT';
      logEntry.sent_at = new Date().toISOString();
      db.schema.notification_logs.unshift(logEntry);
      db.save();

      AuditLogService.log({
        user_id: userId,
        user_name: userName,
        action: 'TEST_DISCORD_WEBHOOK',
        entity_type: 'DISCORD_WEBHOOK',
        details: { result: 'SUCCESS' },
      });

      return { success: true, message: 'Discord connection successful.' };
    } catch (err: any) {
      logEntry.status = 'FAILED';
      logEntry.error_message = err?.message || 'Discord webhook could not be reached.';
      db.schema.notification_logs.unshift(logEntry);
      db.save();

      AuditLogService.log({
        user_id: userId,
        user_name: userName,
        action: 'TEST_DISCORD_WEBHOOK',
        entity_type: 'DISCORD_WEBHOOK',
        details: { result: 'FAILED', error: err?.message },
      });

      throw new Error('Discord webhook could not be reached.');
    }
  }

  /**
   * Sends Saving notification embed to Discord asynchronously.
   */
  public static async sendSavingNotification(params: {
    transactionId: string;
    userName: string;
    amount: number;
    goalName?: string | null;
    categoryName: string;
    currentBalance: number;
    goalProgress?: number | null;
    note: string;
    date: string;
  }) {
    const active = this.getActiveWebhook();
    if (!active) return;

    const embedFields: Array<{ name: string; value: string; inline?: boolean }> = [
      { name: '👤 Siapa', value: `**${params.userName}**`, inline: true },
      { name: '💵 Jumlah', value: `**+${formatIDR(params.amount)}**`, inline: true },
      { name: '🏷️ Kategori', value: params.categoryName || 'Tabungan', inline: true },
    ];

    if (params.goalName) {
      embedFields.push({
        name: '🎯 Goal',
        value: `${params.goalName} ${params.goalProgress != null ? `(${params.goalProgress.toFixed(1)}%)` : ''}`,
        inline: true,
      });
    }

    embedFields.push(
      { name: '💳 Saldo Sekarang', value: `**${formatIDR(params.currentBalance)}**`, inline: true },
      { name: '📅 Tanggal', value: params.date, inline: true }
    );

    if (params.note) {
      embedFields.push({ name: '📝 Catatan', value: `*${params.note}*`, inline: false });
    }

    const payload = {
      username: 'Tabungan Nadyaka & Ara ❤️',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/833/833472.png',
      embeds: [
        {
          title: '💰 TABUNGAN BARU',
          description: `Yeay! **${params.userName}** baru saja menambahkan tabungan sebesar **+${formatIDR(params.amount)}**! 🎉`,
          color: 0x10b981, // Emerald Green
          fields: embedFields,
          footer: {
            text: 'Tabungan Nadyaka & Ara ❤️',
          },
          timestamp: new Date().toISOString(),
        },
      ],
    };

    const logEntry: NotificationLogRow = {
      id: db.generateId(),
      event_type: 'SAVING_CREATED',
      transaction_id: params.transactionId,
      provider: 'DISCORD',
      status: 'PENDING',
      attempts: 1,
      payload_preview: JSON.stringify(payload.embeds[0]),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      await this.postToDiscord(active.url, payload);
      logEntry.status = 'SENT';
      logEntry.sent_at = new Date().toISOString();
      db.schema.notification_logs.unshift(logEntry);
      db.save();
    } catch (err: any) {
      logEntry.status = 'FAILED';
      logEntry.error_message = err?.message || 'Discord notification error';
      db.schema.notification_logs.unshift(logEntry);
      db.save();
    }
  }

  /**
   * Sends Expense notification embed to Discord asynchronously.
   */
  public static async sendExpenseNotification(params: {
    transactionId: string;
    userName: string;
    amount: number;
    categoryName: string;
    currentBalance: number;
    note: string;
    date: string;
  }) {
    const active = this.getActiveWebhook();
    if (!active) return;

    const embedFields: Array<{ name: string; value: string; inline?: boolean }> = [
      { name: '👤 Siapa', value: `**${params.userName}**`, inline: true },
      { name: '💵 Jumlah', value: `**-${formatIDR(params.amount)}**`, inline: true },
      { name: '🏷️ Kategori', value: params.categoryName || 'Pengeluaran', inline: true },
      { name: '💳 Saldo Sekarang', value: `**${formatIDR(params.currentBalance)}**`, inline: true },
      { name: '📅 Tanggal', value: params.date, inline: true },
    ];

    if (params.note) {
      embedFields.push({ name: '📝 Catatan', value: `*${params.note}*`, inline: false });
    }

    const payload = {
      username: 'Tabungan Nadyaka & Ara ❤️',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/833/833472.png',
      embeds: [
        {
          title: '💸 PENGELUARAN',
          description: `Catatan pengeluaran baru dari **${params.userName}** sebesar **-${formatIDR(params.amount)}**.`,
          color: 0xf43f5e, // Rose / Red
          fields: embedFields,
          footer: {
            text: 'Tabungan Nadyaka & Ara ❤️',
          },
          timestamp: new Date().toISOString(),
        },
      ],
    };

    const logEntry: NotificationLogRow = {
      id: db.generateId(),
      event_type: 'EXPENSE_CREATED',
      transaction_id: params.transactionId,
      provider: 'DISCORD',
      status: 'PENDING',
      attempts: 1,
      payload_preview: JSON.stringify(payload.embeds[0]),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      await this.postToDiscord(active.url, payload);
      logEntry.status = 'SENT';
      logEntry.sent_at = new Date().toISOString();
      db.schema.notification_logs.unshift(logEntry);
      db.save();
    } catch (err: any) {
      logEntry.status = 'FAILED';
      logEntry.error_message = err?.message || 'Discord notification error';
      db.schema.notification_logs.unshift(logEntry);
      db.save();
    }
  }

  /**
   * Retry a failed notification log.
   */
  public static async retryNotification(logId: string, userId: string, userName: string) {
    const log = db.schema.notification_logs.find((l) => l.id === logId);
    if (!log) {
      throw new Error('Log notifikasi tidak ditemukan.');
    }

    const active = this.getActiveWebhook();
    if (!active) {
      throw new Error('Discord webhook belum dikonfigurasi.');
    }

    let embedData: any = null;
    try {
      if (log.payload_preview) {
        embedData = JSON.parse(log.payload_preview);
      }
    } catch {
      // ignore
    }

    const payload = {
      username: 'Tabungan Nadyaka & Ara ❤️',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/833/833472.png',
      embeds: embedData ? [embedData] : [
        {
          title: `🔁 Notifikasi Ulang (${log.event_type})`,
          description: `Pengiriman ulang notifikasi transaksi #${log.transaction_id || ''}`,
          color: 0x3b82f6,
          timestamp: new Date().toISOString(),
        },
      ],
    };

    log.attempts = (log.attempts || 1) + 1;
    log.updated_at = new Date().toISOString();

    try {
      await this.postToDiscord(active.url, payload);
      log.status = 'SENT';
      log.sent_at = new Date().toISOString();
      log.error_message = null;
      db.save();

      AuditLogService.log({
        user_id: userId,
        user_name: userName,
        action: 'RETRY_NOTIFICATION',
        entity_type: 'NOTIFICATION_LOG',
        entity_id: logId,
        details: { status: 'SUCCESS' },
      });

      return { success: true, message: 'Notifikasi berhasil dikirim ulang ke Discord.' };
    } catch (err: any) {
      log.status = 'FAILED';
      log.error_message = err?.message || 'Gagal mengirim ulang notifikasi';
      db.save();

      AuditLogService.log({
        user_id: userId,
        user_name: userName,
        action: 'RETRY_NOTIFICATION',
        entity_type: 'NOTIFICATION_LOG',
        entity_id: logId,
        details: { status: 'FAILED', error: err?.message },
      });

      throw new Error('Gagal mengirim ulang notifikasi ke Discord.');
    }
  }

  public static getNotificationLogs(page: number = 1, limit: number = 20) {
    const all = db.schema.notification_logs;
    const total = all.length;
    const startIndex = (page - 1) * limit;
    const items = all.slice(startIndex, startIndex + limit);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }
}
