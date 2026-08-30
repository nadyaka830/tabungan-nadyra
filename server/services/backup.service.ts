import { db } from '../database/db.ts';
import { AuditLogService } from './audit.service.ts';
import { TransactionService } from './transaction.service.ts';

export class BackupService {
  public static exportJSON(userId: string, userName: string) {
    const raw = db.schema;
    // Sanitize sensitive credentials from export
    const sanitizedUsers = raw.users.map((u) => ({
      id: u.id,
      username: u.username,
      name: u.name,
      created_at: u.created_at,
    }));

    const exportData = {
      exported_at: new Date().toISOString(),
      system: 'Tabungan Nadyaka & Ara ❤️',
      exported_by: userName,
      data: {
        users: sanitizedUsers,
        categories: raw.transaction_categories,
        goals: raw.goals,
        transactions: raw.transactions.filter((t) => t.is_deleted === 0),
        saving_plans: raw.saving_plans,
        notes: raw.notes,
        milestones: raw.milestones,
        achievements: raw.achievements,
      },
    };

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'EXPORT_DATA_JSON',
      entity_type: 'BACKUP',
      details: { total_transactions: raw.transactions.length },
    });

    return exportData;
  }

  public static exportTransactionsCSV(userId: string, userName: string): string {
    const txs = TransactionService.getTransactions({ limit: 5000 }).items;

    const headers = ['ID', 'Tanggal', 'Pengguna', 'Tipe', 'Kategori', 'Goal', 'Nominal', 'Catatan'];
    const rows = txs.map((t) => [
      t.id,
      t.date,
      `"${t.user_name.replace(/"/g, '""')}"`,
      t.type,
      `"${t.category_name.replace(/"/g, '""')}"`,
      `"${(t.goal_name || '').replace(/"/g, '""')}"`,
      t.amount,
      `"${(t.note || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'EXPORT_DATA_CSV',
      entity_type: 'BACKUP',
      details: { rows_count: txs.length },
    });

    return csvContent;
  }
}
