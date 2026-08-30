import { db, TransactionRow } from '../database/db.ts';
import { AuditLogService } from './audit.service.ts';
import { AchievementService } from './achievement.service.ts';
import { DiscordService } from './discord.service.ts';
import { GoalService } from './goal.service.ts';

export interface CreateTransactionParams {
  user_id: string;
  type: 'SAVING' | 'EXPENSE';
  amount: number;
  category_id: string;
  goal_id?: string | null;
  date: string;
  note: string;
}

export interface TransactionDetailDTO {
  id: string;
  user_id: string;
  user_name: string;
  user_initial: string;
  user_avatar_color: string;
  type: 'SAVING' | 'EXPENSE';
  amount: number;
  category_id: string;
  category_name: string;
  category_color: string;
  category_icon: string;
  goal_id?: string | null;
  goal_name?: string | null;
  date: string;
  note: string;
  created_at: string;
  updated_at: string;
}

export class TransactionService {
  public static calculateBalance(): {
    totalSaving: number;
    totalExpense: number;
    currentBalance: number;
  } {
    const active = db.schema.transactions.filter((t) => t.is_deleted === 0);
    const totalSaving = active
      .filter((t) => t.type === 'SAVING')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const totalExpense = active
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const currentBalance = totalSaving - totalExpense;

    return {
      totalSaving,
      totalExpense,
      currentBalance,
    };
  }

  public static calculateContributions(): {
    nadyaka: { amount: number; percentage: number };
    ara: { amount: number; percentage: number };
    total: number;
  } {
    const nadyakaUser = db.schema.users.find((u) => u.username === 'nadyaka');
    const araUser = db.schema.users.find((u) => u.username === 'ara');

    const activeSavings = db.schema.transactions.filter((t) => t.type === 'SAVING' && t.is_deleted === 0);

    const nadyakaTotal = activeSavings
      .filter((t) => t.user_id === nadyakaUser?.id)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const araTotal = activeSavings
      .filter((t) => t.user_id === araUser?.id)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const total = nadyakaTotal + araTotal;

    const nadyakaPercentage = total > 0 ? (nadyakaTotal / total) * 100 : 0;
    const araPercentage = total > 0 ? (araTotal / total) * 100 : 0;

    return {
      nadyaka: {
        amount: nadyakaTotal,
        percentage: Number(nadyakaPercentage.toFixed(1)),
      },
      ara: {
        amount: araTotal,
        percentage: Number(araPercentage.toFixed(1)),
      },
      total,
    };
  }

  public static toDTO(tx: TransactionRow): TransactionDetailDTO {
    const user = db.schema.users.find((u) => u.id === tx.user_id);
    const category = db.schema.transaction_categories.find((c) => c.id === tx.category_id);
    const goal = tx.goal_id ? db.schema.goals.find((g) => g.id === tx.goal_id) : null;

    return {
      id: tx.id,
      user_id: tx.user_id,
      user_name: user ? user.name : 'Unknown',
      user_initial: user ? user.avatar_initial : '?',
      user_avatar_color: user ? user.avatar_color : 'bg-slate-400 text-white',
      type: tx.type,
      amount: tx.amount,
      category_id: tx.category_id,
      category_name: category ? category.name : 'Umum',
      category_color: category ? category.color : '#6B7280',
      category_icon: category ? category.icon : 'Tag',
      goal_id: tx.goal_id,
      goal_name: goal ? goal.name : null,
      date: tx.date,
      note: tx.note,
      created_at: tx.created_at,
      updated_at: tx.updated_at,
    };
  }

  public static getTransactions(filter: {
    type?: string;
    userId?: string;
    categoryId?: string;
    goalId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    let list = db.schema.transactions.filter((t) => t.is_deleted === 0);

    if (filter.type && filter.type !== 'ALL') {
      list = list.filter((t) => t.type === filter.type);
    }
    if (filter.userId && filter.userId !== 'ALL') {
      list = list.filter((t) => t.user_id === filter.userId);
    }
    if (filter.categoryId && filter.categoryId !== 'ALL') {
      list = list.filter((t) => t.category_id === filter.categoryId);
    }
    if (filter.goalId && filter.goalId !== 'ALL') {
      list = list.filter((t) => t.goal_id === filter.goalId);
    }
    if (filter.startDate) {
      list = list.filter((t) => t.date >= filter.startDate!);
    }
    if (filter.endDate) {
      list = list.filter((t) => t.date <= filter.endDate!);
    }
    if (filter.search) {
      const q = filter.search.toLowerCase();
      list = list.filter((t) => (t.note && t.note.toLowerCase().includes(q)) || String(t.amount).includes(q));
    }

    // Sort by date DESC, then created_at DESC
    list.sort((a, b) => {
      const d1 = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (d1 !== 0) return d1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    const total = list.length;
    const page = Math.max(1, Number(filter.page) || 1);
    const limit = Math.max(1, Number(filter.limit) || 10);
    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit);

    return {
      items: paginated.map((t) => this.toDTO(t)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  public static createTransaction(params: CreateTransactionParams, currentUserId: string, currentUserName: string) {
    if (!params.amount || params.amount <= 0) {
      throw new Error('Nominal transaksi harus lebih besar dari 0.');
    }
    if (!params.user_id) {
      throw new Error('User harus dipilih (Nadyaka atau Ara).');
    }
    if (!params.category_id) {
      throw new Error('Kategori transaksi wajib dipilih.');
    }
    if (!params.date) {
      throw new Error('Tanggal transaksi wajib diisi.');
    }

    const targetUser = db.schema.users.find((u) => u.id === params.user_id);
    if (!targetUser) {
      throw new Error('User tidak ditemukan.');
    }

    const category = db.schema.transaction_categories.find((c) => c.id === params.category_id);
    if (!category) {
      throw new Error('Kategori tidak valid.');
    }

    if (params.goal_id) {
      const goal = db.schema.goals.find((g) => g.id === params.goal_id);
      if (!goal) {
        throw new Error('Goal tidak ditemukan.');
      }
    }

    const now = new Date().toISOString();
    const newTx: TransactionRow = {
      id: db.generateId(),
      user_id: params.user_id,
      type: params.type,
      amount: Number(params.amount),
      category_id: params.category_id,
      goal_id: params.goal_id || null,
      date: params.date,
      note: params.note ? params.note.trim() : '',
      is_deleted: 0,
      created_at: now,
      updated_at: now,
    };

    // 1. ACID DB Transaction
    db.transaction(() => {
      db.schema.transactions.push(newTx);
    });

    // 2. Audit Log
    AuditLogService.log({
      user_id: currentUserId,
      user_name: currentUserName,
      action: params.type === 'SAVING' ? 'CREATE_SAVING' : 'CREATE_EXPENSE',
      entity_type: 'TRANSACTION',
      entity_id: newTx.id,
      details: {
        for_user: targetUser.name,
        type: newTx.type,
        amount: newTx.amount,
        note: newTx.note,
        date: newTx.date,
      },
    });

    // 3. Evaluate Achievements
    AchievementService.evaluateAchievements(targetUser.id, targetUser.name, newTx.id);

    // 4. Asynchronous Discord Notification Trigger (Never rolls back DB on failure)
    const { currentBalance } = this.calculateBalance();
    let goalProgress: number | null = null;
    let goalName: string | null = null;

    if (newTx.goal_id) {
      const goalDetails = GoalService.getGoalById(newTx.goal_id);
      if (goalDetails) {
        goalProgress = goalDetails.progress_percentage;
        goalName = goalDetails.name;
      }
    }

    if (newTx.type === 'SAVING') {
      DiscordService.sendSavingNotification({
        transactionId: newTx.id,
        userName: targetUser.name,
        amount: newTx.amount,
        goalName,
        categoryName: category.name,
        currentBalance,
        goalProgress,
        note: newTx.note,
        date: newTx.date,
      }).catch((err) => console.error('Discord saving notification error:', err));
    } else {
      DiscordService.sendExpenseNotification({
        transactionId: newTx.id,
        userName: targetUser.name,
        amount: newTx.amount,
        categoryName: category.name,
        currentBalance,
        note: newTx.note,
        date: newTx.date,
      }).catch((err) => console.error('Discord expense notification error:', err));
    }

    return this.toDTO(newTx);
  }

  public static updateTransaction(
    id: string,
    params: Partial<CreateTransactionParams>,
    currentUserId: string,
    currentUserName: string
  ) {
    const tx = db.schema.transactions.find((t) => t.id === id && t.is_deleted === 0);
    if (!tx) {
      throw new Error('Transaksi tidak ditemukan.');
    }

    if (params.amount !== undefined) {
      if (params.amount <= 0) throw new Error('Nominal transaksi harus lebih besar dari 0.');
      tx.amount = Number(params.amount);
    }
    if (params.user_id !== undefined) tx.user_id = params.user_id;
    if (params.type !== undefined) tx.type = params.type;
    if (params.category_id !== undefined) tx.category_id = params.category_id;
    if (params.goal_id !== undefined) tx.goal_id = params.goal_id || null;
    if (params.date !== undefined) tx.date = params.date;
    if (params.note !== undefined) tx.note = params.note.trim();

    tx.updated_at = new Date().toISOString();
    db.save();

    AuditLogService.log({
      user_id: currentUserId,
      user_name: currentUserName,
      action: 'EDIT_TRANSACTION',
      entity_type: 'TRANSACTION',
      entity_id: tx.id,
      details: { amount: tx.amount, type: tx.type, date: tx.date },
    });

    return this.toDTO(tx);
  }

  public static deleteTransaction(id: string, currentUserId: string, currentUserName: string) {
    const tx = db.schema.transactions.find((t) => t.id === id && t.is_deleted === 0);
    if (!tx) {
      throw new Error('Transaksi tidak ditemukan.');
    }

    // Soft delete
    tx.is_deleted = 1;
    tx.deleted_at = new Date().toISOString();
    tx.deleted_by = currentUserId;
    db.save();

    AuditLogService.log({
      user_id: currentUserId,
      user_name: currentUserName,
      action: 'DELETE_TRANSACTION',
      entity_type: 'TRANSACTION',
      entity_id: tx.id,
      details: { deleted_amount: tx.amount, type: tx.type },
    });

    return { success: true, message: 'Transaksi berhasil dihapus.' };
  }
}
