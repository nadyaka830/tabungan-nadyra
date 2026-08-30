export interface User {
  id: string;
  username: string;
  name: string;
  avatar_color: string;
  avatar_initial: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'SAVING' | 'EXPENSE' | 'BOTH';
  icon: string;
  color: string;
}

export interface Goal {
  id: string;
  name: string;
  description: string;
  target_amount: number;
  current_amount: number;
  remaining_amount: number;
  progress_percentage: number;
  deadline: string;
  remaining_days: number;
  required_per_day: number;
  required_per_week: number;
  required_per_month: number;
  image_url?: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  created_by: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
  nadyaka_contribution: number;
  ara_contribution: number;
}

export interface Transaction {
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

export interface SavingPlanData {
  nadyaka: {
    userId: string;
    userName: string;
    weeklyRate: number;
  };
  ara: {
    userId: string;
    userName: string;
    weeklyRate: number;
  };
  totalWeeklyPlan: number;
  totalMonthlyPlan: number;
  primaryGoal: Goal | null;
  isFeasible: boolean;
  warningMessage: string | null;
  remainingWeeksNeeded: number;
  estimatedCompletionDate: string | null;
}

export interface Note {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar_color: string;
  user_initial: string;
  title?: string;
  content: string;
  is_pinned: number;
  created_at: string;
  updated_at: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  date: string;
  amount?: number | null;
  type: 'AUTO_SAVING' | 'AUTO_GOAL' | 'MANUAL';
  image_url?: string | null;
  created_by: string;
  created_by_name: string;
  created_at: string;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  badge_icon: string;
  criteria_type: string;
  criteria_value: number;
  is_unlocked?: boolean;
  unlocked_at?: string | null;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  details?: string | null;
  ip_address?: string | null;
  created_at: string;
}

export interface NotificationLog {
  id: string;
  event_type: string;
  transaction_id?: string | null;
  provider: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  error_message?: string | null;
  payload_preview?: string | null;
  attempts: number;
  sent_at?: string | null;
  created_at: string;
}

export interface DiscordStatus {
  status: 'CONNECTED' | 'NOT_CONFIGURED' | 'ERROR';
  isConfigured: boolean;
  maskedUrl: string;
  name: string;
  updatedAt: string | null;
}

export interface DashboardData {
  balance: number;
  totalSaving: number;
  totalExpense: number;
  contributions: {
    nadyaka: { amount: number; percentage: number };
    ara: { amount: number; percentage: number };
    total: number;
  };
  activeGoal: Goal | null;
  allGoals: Goal[];
  recentTransactions: Transaction[];
  recentActivities: AuditLog[];
  savingPlan: SavingPlanData;
  discordStatus: DiscordStatus;
}
