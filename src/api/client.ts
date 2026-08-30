import { clientDb, DEFAULT_USERS } from '../services/clientDb.ts';

const API_BASE = '/api';

export function getActiveUserId(): string {
  return localStorage.getItem('tabungan_couple_active_user') || 'usr-nadyaka-001';
}

export function setActiveUserId(id: string) {
  localStorage.setItem('tabungan_couple_active_user', id);
}

function getStoredToken(): string | null {
  return localStorage.getItem('tabungan_couple_token');
}

export function setStoredToken(token: string | null) {
  if (token) {
    localStorage.setItem('tabungan_couple_token', token);
  } else {
    localStorage.removeItem('tabungan_couple_token');
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const activeUserId = getActiveUserId();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'x-user-id': activeUserId,
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type') || '';
    // If response is not JSON (e.g. Netlify HTML SPA rewrite fallback), throw to trigger local db
    if (!contentType.includes('application/json')) {
      throw new Error('NO_BACKEND_JSON');
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Terjadi kesalahan pada server.');
    }

    return data.data !== undefined ? data.data : data;
  } catch (err: any) {
    // If it's a backend business error that returned JSON error, rethrow
    if (err.message && err.message !== 'NO_BACKEND_JSON' && !err.message.includes('Failed to fetch')) {
      throw err;
    }
    // Otherwise, signal that backend is offline / Netlify static mode
    throw new Error('OFFLINE_OR_STATIC');
  }
}

export const api = {
  // Auth & Users
  getUsers: async () => {
    try {
      return await request<any[]>('/auth/users');
    } catch {
      return await clientDb.getUsers();
    }
  },

  getMe: async () => {
    try {
      return await request<{ user: any; allUsers: any[] }>('/auth/me');
    } catch {
      return await clientDb.getMe();
    }
  },

  login: async (username: string, password: string) => {
    try {
      return await request<{ token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
    } catch {
      const all = await clientDb.getUsers();
      const matched = all.find((u) => u.username.toLowerCase() === username.toLowerCase()) || all[0];
      return { token: 'offline-jwt-token', user: matched };
    }
  },

  logout: async () => {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {
      // offline mode
    }
  },

  // Dashboard
  getDashboard: async () => {
    try {
      const res = await request<any>('/dashboard');
      if (res && res.balance !== undefined && res.contributions) {
        return res;
      }
      throw new Error('INVALID_DASHBOARD_STRUCTURE');
    } catch {
      return await clientDb.getDashboard();
    }
  },

  // Transactions
  getTransactions: async (params: Record<string, any> = {}) => {
    try {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') query.append(k, String(v));
      });
      return await request<any>(`/transactions?${query.toString()}`);
    } catch {
      return await clientDb.getTransactions(params);
    }
  },

  getCategories: async () => {
    try {
      return await request<any[]>('/transactions/categories');
    } catch {
      return await clientDb.getCategories();
    }
  },

  createTransaction: async (data: any) => {
    try {
      return await request('/transactions', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch {
      return await clientDb.createTransaction(data);
    }
  },

  updateTransaction: async (id: string, data: any) => {
    try {
      return await request(`/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch {
      return await clientDb.updateTransaction(id, data);
    }
  },

  deleteTransaction: async (id: string) => {
    try {
      return await request(`/transactions/${id}`, {
        method: 'DELETE',
      });
    } catch {
      return await clientDb.deleteTransaction(id);
    }
  },

  // Goals
  getGoals: async () => {
    try {
      return await request<any[]>('/goals');
    } catch {
      return await clientDb.getGoals();
    }
  },

  getGoalById: async (id: string) => {
    try {
      return await request<any>(`/goals/${id}`);
    } catch {
      return await clientDb.getGoalById(id);
    }
  },

  createGoal: async (data: any) => {
    try {
      return await request('/goals', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch {
      return await clientDb.createGoal(data);
    }
  },

  updateGoal: async (id: string, data: any) => {
    try {
      return await request(`/goals/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch {
      return await clientDb.updateGoal(id, data);
    }
  },

  deleteGoal: async (id: string) => {
    try {
      return await request(`/goals/${id}`, {
        method: 'DELETE',
      });
    } catch {
      return await clientDb.deleteGoal(id);
    }
  },

  // Saving Plans
  getSavingPlans: async () => {
    try {
      return await request<any>('/saving-plans');
    } catch {
      return await clientDb.getSavingPlans();
    }
  },

  updateSavingPlans: async (data: { nadyakaWeeklyRate: number; araWeeklyRate: number }) => {
    try {
      return await request('/saving-plans', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch {
      return await clientDb.updateSavingPlans(data);
    }
  },

  // Reports
  getReports: async (params: Record<string, any> = {}) => {
    try {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') query.append(k, String(v));
      });
      return await request<any>(`/reports?${query.toString()}`);
    } catch {
      return await clientDb.getReports();
    }
  },

  // Notes
  getNotes: async () => {
    try {
      return await request<any[]>('/notes');
    } catch {
      return await clientDb.getNotes();
    }
  },

  createNote: async (data: any) => {
    try {
      return await request('/notes', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch {
      return await clientDb.createNote(data);
    }
  },

  updateNote: async (id: string, data: any) => {
    try {
      return await request(`/notes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch {
      return await clientDb.updateNote(id, data);
    }
  },

  deleteNote: async (id: string) => {
    try {
      return await request(`/notes/${id}`, {
        method: 'DELETE',
      });
    } catch {
      return await clientDb.deleteNote(id);
    }
  },

  // Journey / Milestones
  getJourney: async () => {
    try {
      return await request<any[]>('/journey');
    } catch {
      return await clientDb.getJourney();
    }
  },

  addMilestone: async (data: any) => {
    try {
      return await request('/journey', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch {
      return await clientDb.addMilestone(data);
    }
  },

  deleteMilestone: async (id: string) => {
    try {
      return await request(`/journey/${id}`, {
        method: 'DELETE',
      });
    } catch {
      return await clientDb.deleteMilestone(id);
    }
  },

  // Achievements
  getAchievements: async () => {
    try {
      return await request<any[]>('/achievements');
    } catch {
      return await clientDb.getAchievements();
    }
  },

  // Settings & Discord
  getDiscordStatus: async () => {
    try {
      return await request<any>('/settings/discord');
    } catch {
      return await clientDb.getDiscordStatus();
    }
  },

  saveDiscordWebhook: async (url: string, name?: string) => {
    try {
      return await request('/settings/discord', {
        method: 'POST',
        body: JSON.stringify({ url, name }),
      });
    } catch {
      return await clientDb.saveDiscordWebhook(url, name);
    }
  },

  removeDiscordWebhook: async () => {
    try {
      return await request('/settings/discord', {
        method: 'DELETE',
      });
    } catch {
      return await clientDb.removeDiscordWebhook();
    }
  },

  testDiscordWebhook: async () => {
    try {
      return await request('/settings/discord/test', {
        method: 'POST',
      });
    } catch {
      return await clientDb.testDiscordWebhook();
    }
  },

  // Notifications
  getNotifications: async (page = 1, limit = 20) => {
    try {
      return await request<any>(`/notifications?page=${page}&limit=${limit}`);
    } catch {
      return await clientDb.getNotifications();
    }
  },

  retryNotification: async (id: string) => {
    try {
      return await request(`/notifications/${id}/retry`, {
        method: 'POST',
      });
    } catch {
      return await clientDb.retryNotification();
    }
  },

  // Audit Logs
  getAuditLogs: async (page = 1, limit = 25) => {
    try {
      return await request<any>(`/audit-logs?page=${page}&limit=${limit}`);
    } catch {
      return await clientDb.getAuditLogs();
    }
  },
};

