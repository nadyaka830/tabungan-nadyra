import {
  User,
  Category,
  Goal,
  Transaction,
  DashboardData,
  SavingPlanData,
  Note,
  Milestone,
  Achievement,
  DiscordStatus,
} from '../types/index.ts';

const STORAGE_KEY = 'tabungan_couple_offline_data_v1';

export const DEFAULT_USERS: User[] = [
  {
    id: 'usr-nadyaka-001',
    username: 'nadyaka',
    name: 'Nadyaka',
    avatar_color: 'bg-blue-500 text-white',
    avatar_initial: 'N',
  },
  {
    id: 'usr-ara-002',
    username: 'ara',
    name: 'Ara',
    avatar_color: 'bg-rose-500 text-white',
    avatar_initial: 'A',
  },
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-tabungan-rutin', name: 'Tabungan Rutin', type: 'SAVING', icon: 'PiggyBank', color: '#10B981' },
  { id: 'cat-liburan', name: 'Liburan', type: 'BOTH', icon: 'Palmtree', color: '#3B82F6' },
  { id: 'cat-makanan', name: 'Makanan', type: 'EXPENSE', icon: 'Utensils', color: '#F43F5E' },
  { id: 'cat-transportasi', name: 'Transportasi', type: 'EXPENSE', icon: 'Car', color: '#8B5CF6' },
  { id: 'cat-belanja', name: 'Belanja', type: 'EXPENSE', icon: 'ShoppingBag', color: '#EC4899' },
  { id: 'cat-hadiah', name: 'Hadiah', type: 'EXPENSE', icon: 'Gift', color: '#F59E0B' },
  { id: 'cat-emergency', name: 'Emergency', type: 'BOTH', icon: 'ShieldAlert', color: '#EF4444' },
  { id: 'cat-lainnya', name: 'Lainnya', type: 'BOTH', icon: 'Tag', color: '#6B7280' },
];

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-first-saving',
    code: 'FIRST_SAVING',
    title: 'First Step Together',
    description: 'Menyimpan tabungan pertama kali bersama ❤️',
    badge_icon: 'Sprout',
    criteria_type: 'FIRST_SAVING',
    criteria_value: 1,
  },
  {
    id: 'ach-first-million',
    code: 'FIRST_MILLION',
    title: 'First Million Reach',
    description: 'Total tabungan bersama berhasil menembus Rp1.000.000! 💰',
    badge_icon: 'Award',
    criteria_type: 'FIRST_MILLION',
    criteria_value: 1000000,
  },
  {
    id: 'ach-halfway-there',
    code: 'HALFWAY_THERE',
    title: 'Halfway There!',
    description: 'Berhasil mencapai 50% dari target tabungan aktif 🎯',
    badge_icon: 'Sparkles',
    criteria_type: 'HALFWAY_THERE',
    criteria_value: 50,
  },
  {
    id: 'ach-consistent-saving',
    code: 'CONSISTENT_SAVING',
    title: 'Consistent Savers',
    description: 'Telah mencatatkan lebih dari 5 transaksi tabungan bersama ✨',
    badge_icon: 'Flame',
    criteria_type: 'CONSISTENT_SAVING',
    criteria_value: 5,
  },
  {
    id: 'ach-goal-completed',
    code: 'GOAL_COMPLETED',
    title: 'Dream Accomplished',
    description: 'Target tabungan impian berhasil terkumpul 100% 🏆',
    badge_icon: 'Trophy',
    criteria_type: 'GOAL_COMPLETED',
    criteria_value: 100,
  },
];

interface OfflineState {
  users: User[];
  categories: Category[];
  goals: any[];
  transactions: any[];
  savingPlans: {
    nadyakaWeeklyRate: number;
    araWeeklyRate: number;
  };
  notes: Note[];
  milestones: Milestone[];
  discordWebhookUrl: string | null;
  discordWebhookName: string;
  auditLogs: any[];
}

function getInitialState(): OfflineState {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // ignore
    }
  }

  const initial: OfflineState = {
    users: DEFAULT_USERS,
    categories: DEFAULT_CATEGORIES,
    goals: [],
    transactions: [],
    savingPlans: {
      nadyakaWeeklyRate: 0,
      araWeeklyRate: 0,
    },
    notes: [],
    milestones: [],
    discordWebhookUrl: null,
    discordWebhookName: 'Tabungan Nadyaka & Ara ❤️',
    auditLogs: [],
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveState(state: OfflineState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save local state:', err);
  }
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
}

// Send Discord notification directly from browser if webhook is configured
async function notifyDiscordDirectly(state: OfflineState, embed: {
  title: string;
  description: string;
  color: number;
  fields: { name: string; value: string; inline?: boolean }[];
}) {
  if (!state.discordWebhookUrl) return;

  try {
    const payload = {
      username: state.discordWebhookName || 'Tabungan Nadyaka & Ara ❤️',
      avatar_url: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=256&q=80',
      embeds: [
        {
          ...embed,
          footer: { text: 'Tabungan Nadyaka & Ara ❤️ • Netlify Ready' },
          timestamp: new Date().toISOString(),
        },
      ],
    };

    await fetch(state.discordWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.warn('Could not send Discord webhook:', err);
  }
}

export const clientDb = {
  getUsers: async (): Promise<User[]> => {
    const state = getInitialState();
    return state.users || DEFAULT_USERS;
  },

  getMe: async (): Promise<{ user: User; allUsers: User[] }> => {
    const state = getInitialState();
    const activeId = localStorage.getItem('tabungan_couple_active_user') || 'usr-nadyaka-001';
    const activeUser = state.users.find((u) => u.id === activeId) || state.users[0] || DEFAULT_USERS[0];
    return {
      user: activeUser,
      allUsers: state.users || DEFAULT_USERS,
    };
  },

  getCategories: async (): Promise<Category[]> => {
    const state = getInitialState();
    return state.categories || DEFAULT_CATEGORIES;
  },

  getDashboard: async (): Promise<DashboardData> => {
    const state = getInitialState();
    const txs = state.transactions || [];

    let totalSaving = 0;
    let totalExpense = 0;
    let nadyakaSaving = 0;
    let araSaving = 0;

    txs.forEach((t) => {
      if (t.is_deleted) return;
      const amt = Number(t.amount) || 0;
      if (t.type === 'SAVING') {
        totalSaving += amt;
        if (t.user_id === 'usr-nadyaka-001' || t.user_name === 'Nadyaka') {
          nadyakaSaving += amt;
        } else {
          araSaving += amt;
        }
      } else if (t.type === 'EXPENSE') {
        totalExpense += amt;
      }
    });

    const balance = Math.max(0, totalSaving - totalExpense);
    const sumSaving = nadyakaSaving + araSaving;
    const nadyakaPct = sumSaving > 0 ? Math.round((nadyakaSaving / sumSaving) * 100) : 0;
    const araPct = sumSaving > 0 ? Math.round((araSaving / sumSaving) * 100) : 0;

    // Enriched Goals
    const enrichedGoals: Goal[] = (state.goals || []).map((g) => {
      const goalTxs = txs.filter((t) => !t.is_deleted && t.goal_id === g.id);
      let gCurrent = 0;
      let gNad = 0;
      let gAra = 0;
      goalTxs.forEach((t) => {
        const a = Number(t.amount) || 0;
        if (t.type === 'SAVING') {
          gCurrent += a;
          if (t.user_id === 'usr-nadyaka-001') gNad += a;
          else gAra += a;
        } else {
          gCurrent = Math.max(0, gCurrent - a);
        }
      });

      const target = Number(g.target_amount) || 1;
      const progress = Math.min(100, Math.round((gCurrent / target) * 100));
      const remaining = Math.max(0, target - gCurrent);

      // Deadline calculations
      let remainingDays = 0;
      if (g.deadline) {
        const diff = new Date(g.deadline).getTime() - Date.now();
        remainingDays = Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
      }
      const reqPerDay = remainingDays > 0 ? Math.round(remaining / remainingDays) : 0;
      const reqPerWeek = reqPerDay * 7;
      const reqPerMonth = reqPerDay * 30;

      return {
        ...g,
        current_amount: gCurrent,
        remaining_amount: remaining,
        progress_percentage: progress,
        remaining_days: remainingDays,
        required_per_day: reqPerDay,
        required_per_week: reqPerWeek,
        required_per_month: reqPerMonth,
        nadyaka_contribution: gNad,
        ara_contribution: gAra,
        created_by_name: g.created_by === 'usr-ara-002' ? 'Ara' : 'Nadyaka',
      };
    });

    const activeGoal = enrichedGoals.find((g) => g.status === 'ACTIVE') || null;

    // Recent formatted transactions
    const sortedTxs = [...txs]
      .filter((t) => !t.is_deleted)
      .sort((a, b) => new Date(b.date || b.created_at).getTime() - new Date(a.date || a.created_at).getTime())
      .slice(0, 10)
      .map((t) => {
        const cat = state.categories.find((c) => c.id === t.category_id);
        const goal = state.goals.find((g) => g.id === t.goal_id);
        const isNad = t.user_id === 'usr-nadyaka-001';
        return {
          id: t.id,
          user_id: t.user_id,
          user_name: isNad ? 'Nadyaka' : 'Ara',
          user_initial: isNad ? 'N' : 'A',
          user_avatar_color: isNad ? 'bg-blue-500 text-white' : 'bg-rose-500 text-white',
          type: t.type,
          amount: Number(t.amount),
          category_id: t.category_id,
          category_name: cat ? cat.name : 'Umum',
          category_color: cat ? cat.color : '#6B7280',
          category_icon: cat ? cat.icon : 'Tag',
          goal_id: t.goal_id,
          goal_name: goal ? goal.name : null,
          date: t.date || new Date().toISOString().split('T')[0],
          note: t.note || '',
          created_at: t.created_at || new Date().toISOString(),
          updated_at: t.updated_at || new Date().toISOString(),
        };
      });

    // Saving plan calculation
    const nadRate = Number(state.savingPlans?.nadyakaWeeklyRate) || 0;
    const araRate = Number(state.savingPlans?.araWeeklyRate) || 0;
    const totalWeekly = nadRate + araRate;
    const totalMonthly = totalWeekly * 4;

    let remainingWeeksNeeded = 0;
    let estDate: string | null = null;
    let isFeasible = true;
    let warningMsg: string | null = null;

    if (activeGoal && activeGoal.remaining_amount > 0) {
      if (totalWeekly > 0) {
        remainingWeeksNeeded = Math.ceil(activeGoal.remaining_amount / totalWeekly);
        const targetDays = remainingWeeksNeeded * 7;
        const targetDateObj = new Date(Date.now() + targetDays * 24 * 60 * 60 * 1000);
        estDate = targetDateObj.toISOString().split('T')[0];

        if (activeGoal.deadline && new Date(estDate).getTime() > new Date(activeGoal.deadline).getTime()) {
          isFeasible = false;
          warningMsg = `Dengan laju saat ini, target baru selesai ${estDate}. Perlu menambah nominal tabungan mingguan.`;
        }
      } else {
        isFeasible = false;
        warningMsg = 'Komitmen mingguan masih Rp 0. Tentukan nominal tabungan untuk mencapai target impian.';
      }
    }

    const savingPlan: SavingPlanData = {
      nadyaka: { userId: 'usr-nadyaka-001', userName: 'Nadyaka', weeklyRate: nadRate },
      ara: { userId: 'usr-ara-002', userName: 'Ara', weeklyRate: araRate },
      totalWeeklyPlan: totalWeekly,
      totalMonthlyPlan: totalMonthly,
      primaryGoal: activeGoal,
      isFeasible,
      warningMessage: warningMsg,
      remainingWeeksNeeded,
      estimatedCompletionDate: estDate,
    };

    const discordStatus: DiscordStatus = {
      status: state.discordWebhookUrl ? 'CONNECTED' : 'NOT_CONFIGURED',
      isConfigured: !!state.discordWebhookUrl,
      maskedUrl: state.discordWebhookUrl
        ? state.discordWebhookUrl.replace(/(discord\.com\/api\/webhooks\/\d+\/)(.+)/, '$1••••••••')
        : '',
      name: state.discordWebhookName || 'Tabungan Nadyaka & Ara ❤️',
      updatedAt: state.discordWebhookUrl ? new Date().toISOString() : null,
    };

    return {
      balance,
      totalSaving,
      totalExpense,
      contributions: {
        nadyaka: { amount: nadyakaSaving, percentage: nadyakaPct },
        ara: { amount: araSaving, percentage: araPct },
        total: sumSaving,
      },
      activeGoal,
      allGoals: enrichedGoals,
      recentTransactions: sortedTxs,
      recentActivities: state.auditLogs || [],
      savingPlan,
      discordStatus,
    };
  },

  getTransactions: async (params: Record<string, any> = {}): Promise<Transaction[]> => {
    const state = getInitialState();
    let txs = (state.transactions || []).filter((t) => !t.is_deleted);

    if (params.type) {
      txs = txs.filter((t) => t.type === params.type);
    }
    if (params.user_id) {
      txs = txs.filter((t) => t.user_id === params.user_id);
    }
    if (params.category_id) {
      txs = txs.filter((t) => t.category_id === params.category_id);
    }
    if (params.goal_id) {
      txs = txs.filter((t) => t.goal_id === params.goal_id);
    }
    if (params.search) {
      const q = String(params.search).toLowerCase();
      txs = txs.filter((t) => (t.note || '').toLowerCase().includes(q));
    }

    return txs
      .sort((a, b) => new Date(b.date || b.created_at).getTime() - new Date(a.date || a.created_at).getTime())
      .map((t) => {
        const cat = state.categories.find((c) => c.id === t.category_id);
        const goal = state.goals.find((g) => g.id === t.goal_id);
        const isNad = t.user_id === 'usr-nadyaka-001';
        return {
          id: t.id,
          user_id: t.user_id,
          user_name: isNad ? 'Nadyaka' : 'Ara',
          user_initial: isNad ? 'N' : 'A',
          user_avatar_color: isNad ? 'bg-blue-500 text-white' : 'bg-rose-500 text-white',
          type: t.type,
          amount: Number(t.amount),
          category_id: t.category_id,
          category_name: cat ? cat.name : 'Umum',
          category_color: cat ? cat.color : '#6B7280',
          category_icon: cat ? cat.icon : 'Tag',
          goal_id: t.goal_id,
          goal_name: goal ? goal.name : null,
          date: t.date || new Date().toISOString().split('T')[0],
          note: t.note || '',
          created_at: t.created_at || new Date().toISOString(),
          updated_at: t.updated_at || new Date().toISOString(),
        };
      });
  },

  createTransaction: async (data: any): Promise<Transaction> => {
    const state = getInitialState();
    const id = generateId('tx');
    const now = new Date().toISOString();
    const newTx = {
      id,
      user_id: data.user_id || 'usr-nadyaka-001',
      type: data.type || 'SAVING',
      amount: Number(data.amount) || 0,
      category_id: data.category_id || 'cat-tabungan-rutin',
      goal_id: data.goal_id || null,
      date: data.date || now.split('T')[0],
      note: data.note || '',
      is_deleted: 0,
      created_at: now,
      updated_at: now,
    };

    state.transactions.push(newTx);

    // Audit log
    state.auditLogs.unshift({
      id: generateId('audit'),
      user_id: newTx.user_id,
      user_name: newTx.user_id === 'usr-ara-002' ? 'Ara' : 'Nadyaka',
      action: newTx.type === 'SAVING' ? 'CREATE_SAVING' : 'CREATE_EXPENSE',
      entity_type: 'TRANSACTION',
      entity_id: id,
      created_at: now,
    });

    saveState(state);

    // Format currency helper
    const formattedAmt = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(newTx.amount);
    const userName = newTx.user_id === 'usr-ara-002' ? 'Ara' : 'Nadyaka';

    // Direct Discord Notification
    notifyDiscordDirectly(state, {
      title: newTx.type === 'SAVING' ? '💰 TABUNGAN BARU' : '💸 PENGELUARAN TERCATAT',
      description: `**${userName}** baru saja mencatatkan ${newTx.type === 'SAVING' ? 'tabungan' : 'pengeluaran'} sebesar **${formattedAmt}**! 🎉`,
      color: newTx.type === 'SAVING' ? 0x10b981 : 0xf43f5e,
      fields: [
        { name: '👤 Siapa', value: `**${userName}**`, inline: true },
        { name: '💵 Jumlah', value: `**${formattedAmt}**`, inline: true },
        { name: '📅 Tanggal', value: newTx.date, inline: true },
        { name: '📝 Catatan', value: newTx.note || '-', inline: false },
      ],
    });

    const cat = state.categories.find((c) => c.id === newTx.category_id);
    const goal = state.goals.find((g) => g.id === newTx.goal_id);
    return {
      ...newTx,
      user_name: userName,
      user_initial: userName.charAt(0),
      user_avatar_color: newTx.user_id === 'usr-ara-002' ? 'bg-rose-500 text-white' : 'bg-blue-500 text-white',
      category_name: cat?.name || 'Umum',
      category_color: cat?.color || '#10B981',
      category_icon: cat?.icon || 'PiggyBank',
      goal_name: goal?.name || null,
    };
  },

  updateTransaction: async (id: string, data: any): Promise<any> => {
    const state = getInitialState();
    const idx = state.transactions.findIndex((t) => t.id === id);
    if (idx !== -1) {
      state.transactions[idx] = {
        ...state.transactions[idx],
        ...data,
        updated_at: new Date().toISOString(),
      };
      saveState(state);
      return state.transactions[idx];
    }
    throw new Error('Transaksi tidak ditemukan.');
  },

  deleteTransaction: async (id: string): Promise<any> => {
    const state = getInitialState();
    const idx = state.transactions.findIndex((t) => t.id === id);
    if (idx !== -1) {
      state.transactions[idx].is_deleted = 1;
      saveState(state);
      return { success: true };
    }
    throw new Error('Transaksi tidak ditemukan.');
  },

  getGoals: async (): Promise<Goal[]> => {
    const dashboard = await clientDb.getDashboard();
    return dashboard.allGoals;
  },

  getGoalById: async (id: string): Promise<Goal> => {
    const goals = await clientDb.getGoals();
    const found = goals.find((g) => g.id === id);
    if (!found) throw new Error('Target tidak ditemukan.');
    return found;
  },

  createGoal: async (data: any): Promise<Goal> => {
    const state = getInitialState();
    const id = generateId('goal');
    const now = new Date().toISOString();
    const activeUserId = localStorage.getItem('tabungan_couple_active_user') || 'usr-nadyaka-001';

    const newGoal = {
      id,
      name: data.name,
      description: data.description || '',
      target_amount: Number(data.target_amount) || 0,
      deadline: data.deadline || '',
      image_url: data.image_url || null,
      status: 'ACTIVE',
      created_by: activeUserId,
      created_at: now,
      updated_at: now,
    };

    state.goals.push(newGoal);
    saveState(state);

    return clientDb.getGoalById(id);
  },

  updateGoal: async (id: string, data: any): Promise<Goal> => {
    const state = getInitialState();
    const idx = state.goals.findIndex((g) => g.id === id);
    if (idx !== -1) {
      state.goals[idx] = {
        ...state.goals[idx],
        ...data,
        updated_at: new Date().toISOString(),
      };
      saveState(state);
      return clientDb.getGoalById(id);
    }
    throw new Error('Target tidak ditemukan.');
  },

  deleteGoal: async (id: string): Promise<any> => {
    const state = getInitialState();
    state.goals = state.goals.filter((g) => g.id !== id);
    saveState(state);
    return { success: true };
  },

  getSavingPlans: async (): Promise<SavingPlanData> => {
    const dashboard = await clientDb.getDashboard();
    return dashboard.savingPlan;
  },

  updateSavingPlans: async (data: { nadyakaWeeklyRate: number; araWeeklyRate: number }): Promise<any> => {
    const state = getInitialState();
    state.savingPlans = {
      nadyakaWeeklyRate: Number(data.nadyakaWeeklyRate) || 0,
      araWeeklyRate: Number(data.araWeeklyRate) || 0,
    };
    saveState(state);
    return clientDb.getSavingPlans();
  },

  getReports: async (): Promise<any> => {
    const state = getInitialState();
    const txs = state.transactions.filter((t) => !t.is_deleted);

    let totalSaving = 0;
    let totalExpense = 0;

    const monthlyMap: Record<string, { month: string; saving: number; expense: number }> = {};
    const categoryMap: Record<string, { name: string; amount: number; count: number; color: string }> = {};

    txs.forEach((t) => {
      const amt = Number(t.amount) || 0;
      const dateStr = t.date || t.created_at;
      const monthKey = dateStr.substring(0, 7); // YYYY-MM

      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = { month: monthKey, saving: 0, expense: 0 };
      }

      const cat = state.categories.find((c) => c.id === t.category_id) || { name: 'Umum', color: '#6B7280' };
      if (!categoryMap[cat.name]) {
        categoryMap[cat.name] = { name: cat.name, amount: 0, count: 0, color: cat.color };
      }

      categoryMap[cat.name].amount += amt;
      categoryMap[cat.name].count += 1;

      if (t.type === 'SAVING') {
        totalSaving += amt;
        monthlyMap[monthKey].saving += amt;
      } else {
        totalExpense += amt;
        monthlyMap[monthKey].expense += amt;
      }
    });

    const monthlyBreakdown = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));
    const categoryBreakdown = Object.values(categoryMap);

    return {
      summary: {
        totalSaving,
        totalExpense,
        netSavings: Math.max(0, totalSaving - totalExpense),
        avgMonthlySaving: monthlyBreakdown.length > 0 ? Math.round(totalSaving / monthlyBreakdown.length) : totalSaving,
      },
      monthlyBreakdown,
      categoryBreakdown,
      growthTimeline: monthlyBreakdown,
    };
  },

  getNotes: async (): Promise<Note[]> => {
    const state = getInitialState();
    return (state.notes || []).map((n) => {
      const isNad = n.user_id === 'usr-nadyaka-001';
      return {
        ...n,
        user_name: isNad ? 'Nadyaka' : 'Ara',
        user_initial: isNad ? 'N' : 'A',
        user_avatar_color: isNad ? 'bg-blue-500 text-white' : 'bg-rose-500 text-white',
      };
    });
  },

  createNote: async (data: any): Promise<Note> => {
    const state = getInitialState();
    const id = generateId('note');
    const now = new Date().toISOString();
    const activeUserId = localStorage.getItem('tabungan_couple_active_user') || 'usr-nadyaka-001';

    const newNote = {
      id,
      user_id: activeUserId,
      title: data.title || '',
      content: data.content || '',
      is_pinned: data.is_pinned ? 1 : 0,
      created_at: now,
      updated_at: now,
    };

    state.notes.unshift(newNote as any);
    saveState(state);
    return newNote as any;
  },

  updateNote: async (id: string, data: any): Promise<any> => {
    const state = getInitialState();
    const idx = state.notes.findIndex((n) => n.id === id);
    if (idx !== -1) {
      state.notes[idx] = { ...state.notes[idx], ...data, updated_at: new Date().toISOString() };
      saveState(state);
      return state.notes[idx];
    }
    throw new Error('Catatan tidak ditemukan.');
  },

  deleteNote: async (id: string): Promise<any> => {
    const state = getInitialState();
    state.notes = state.notes.filter((n) => n.id !== id);
    saveState(state);
    return { success: true };
  },

  getJourney: async (): Promise<Milestone[]> => {
    const state = getInitialState();
    return state.milestones || [];
  },

  addMilestone: async (data: any): Promise<Milestone> => {
    const state = getInitialState();
    const id = generateId('ms');
    const now = new Date().toISOString();
    const activeUserId = localStorage.getItem('tabungan_couple_active_user') || 'usr-nadyaka-001';

    const newMs: Milestone = {
      id,
      title: data.title,
      description: data.description || '',
      date: data.date || now.split('T')[0],
      amount: data.amount ? Number(data.amount) : null,
      type: data.type || 'MANUAL',
      image_url: data.image_url || null,
      created_by: activeUserId,
      created_by_name: activeUserId === 'usr-ara-002' ? 'Ara' : 'Nadyaka',
      created_at: now,
    };

    state.milestones.unshift(newMs);
    saveState(state);
    return newMs;
  },

  deleteMilestone: async (id: string): Promise<any> => {
    const state = getInitialState();
    state.milestones = state.milestones.filter((m) => m.id !== id);
    saveState(state);
    return { success: true };
  },

  getAchievements: async (): Promise<Achievement[]> => {
    const state = getInitialState();
    const txs = state.transactions.filter((t) => !t.is_deleted && t.type === 'SAVING');
    const totalSaving = txs.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

    return DEFAULT_ACHIEVEMENTS.map((ach) => {
      let isUnlocked = false;
      if (ach.criteria_type === 'FIRST_SAVING' && txs.length >= 1) isUnlocked = true;
      if (ach.criteria_type === 'FIRST_MILLION' && totalSaving >= 1000000) isUnlocked = true;
      if (ach.criteria_type === 'CONSISTENT_SAVING' && txs.length >= 5) isUnlocked = true;

      return {
        ...ach,
        is_unlocked: isUnlocked,
        unlocked_at: isUnlocked ? new Date().toISOString() : null,
      };
    });
  },

  getDiscordStatus: async (): Promise<DiscordStatus> => {
    const state = getInitialState();
    return {
      status: state.discordWebhookUrl ? 'CONNECTED' : 'NOT_CONFIGURED',
      isConfigured: !!state.discordWebhookUrl,
      maskedUrl: state.discordWebhookUrl
        ? state.discordWebhookUrl.replace(/(discord\.com\/api\/webhooks\/\d+\/)(.+)/, '$1••••••••')
        : '',
      name: state.discordWebhookName || 'Tabungan Nadyaka & Ara ❤️',
      updatedAt: state.discordWebhookUrl ? new Date().toISOString() : null,
    };
  },

  saveDiscordWebhook: async (url: string, name?: string): Promise<any> => {
    const state = getInitialState();
    state.discordWebhookUrl = url.trim();
    if (name) state.discordWebhookName = name.trim();
    saveState(state);

    // Send a test message immediately
    await notifyDiscordDirectly(state, {
      title: '🎉 DISCORD WEBHOOK BERHASIL TERHUBUNG',
      description: 'Tabungan Nadyaka & Ara ❤️ kini resmi terhubung dengan channel Discord ini!',
      color: 0x3b82f6,
      fields: [
        { name: '✨ Status', value: '🟢 Terhubung & Siap Menerima Notifikasi Tabungan', inline: false },
        { name: '🚀 Platform', value: 'Netlify / Web App', inline: true },
      ],
    });

    return { success: true };
  },

  removeDiscordWebhook: async (): Promise<any> => {
    const state = getInitialState();
    state.discordWebhookUrl = null;
    saveState(state);
    return { success: true };
  },

  testDiscordWebhook: async (): Promise<any> => {
    const state = getInitialState();
    if (!state.discordWebhookUrl) throw new Error('Webhook Discord belum dikonfigurasi.');

    await notifyDiscordDirectly(state, {
      title: '🔔 UJI COBA NOTIFIKASI DISCORD',
      description: 'Pesan tes dari Tabungan Nadyaka & Ara ❤️ berhasil dikirimkan!',
      color: 0x10b981,
      fields: [
        { name: '❤️ Pengguna', value: 'Nadyaka & Ara', inline: true },
        { name: '⏰ Waktu', value: new Date().toLocaleString('id-ID'), inline: true },
      ],
    });

    return { success: true };
  },

  getNotifications: async () => {
    return { data: [], total: 0 };
  },

  retryNotification: async () => {
    return { success: true };
  },

  getAuditLogs: async () => {
    const state = getInitialState();
    return { data: state.auditLogs || [], total: (state.auditLogs || []).length };
  },
};
