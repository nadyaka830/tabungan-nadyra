import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface UserRow {
  id: string;
  username: string; // 'nadyaka' | 'ara'
  name: string; // 'Nadyaka' | 'Ara'
  avatar_color: string;
  avatar_initial: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

export interface CategoryRow {
  id: string;
  name: string;
  type: 'SAVING' | 'EXPENSE' | 'BOTH';
  icon: string;
  color: string;
  created_at: string;
}

export interface GoalRow {
  id: string;
  name: string;
  description: string;
  target_amount: number;
  deadline: string; // YYYY-MM-DD
  image_url?: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  created_by: string; // user_id
  created_at: string;
  updated_at: string;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  type: 'SAVING' | 'EXPENSE';
  amount: number;
  category_id: string;
  goal_id?: string | null;
  date: string; // YYYY-MM-DD
  note: string;
  is_deleted: number; // 0 or 1 for soft delete
  deleted_at?: string | null;
  deleted_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavingPlanRow {
  id: string;
  user_id: string;
  goal_id?: string | null;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  target_rate: number;
  created_at: string;
  updated_at: string;
}

export interface NoteRow {
  id: string;
  user_id: string;
  title?: string;
  content: string;
  is_pinned: number;
  created_at: string;
  updated_at: string;
}

export interface MilestoneRow {
  id: string;
  title: string;
  description: string;
  date: string;
  amount?: number | null;
  type: 'AUTO_SAVING' | 'AUTO_GOAL' | 'MANUAL';
  image_url?: string | null;
  created_by: string;
  created_at: string;
}

export interface AchievementRow {
  id: string;
  code: string;
  title: string;
  description: string;
  badge_icon: string;
  criteria_type: 'FIRST_SAVING' | 'FIRST_MILLION' | 'HALFWAY_THERE' | 'CONSISTENT_SAVING' | 'GOAL_COMPLETED';
  criteria_value: number;
  is_unlocked?: boolean;
  unlocked_at?: string | null;
}

export interface UserAchievementRow {
  id: string;
  achievement_id: string;
  user_id?: string | null;
  unlocked_at: string;
  triggered_by_tx_id?: string | null;
}

export interface DiscordWebhookRow {
  id: string;
  name: string;
  encrypted_url: string;
  iv: string;
  auth_tag: string;
  is_active: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationLogRow {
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
  updated_at: string;
}

export interface AuditLogRow {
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

export interface AppSettingsRow {
  key: string;
  value: string;
  updated_by?: string | null;
  updated_at: string;
}

export interface DatabaseSchema {
  users: UserRow[];
  transaction_categories: CategoryRow[];
  goals: GoalRow[];
  transactions: TransactionRow[];
  saving_plans: SavingPlanRow[];
  notes: NoteRow[];
  milestones: MilestoneRow[];
  achievements: AchievementRow[];
  user_achievements: UserAchievementRow[];
  discord_webhooks: DiscordWebhookRow[];
  notification_logs: NotificationLogRow[];
  audit_logs: AuditLogRow[];
  app_settings: AppSettingsRow[];
}

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.join(DATA_DIR, 'tabungan_couple_db.json');

class DatabaseEngine {
  private data: DatabaseSchema = {
    users: [],
    transaction_categories: [],
    goals: [],
    transactions: [],
    saving_plans: [],
    notes: [],
    milestones: [],
    achievements: [],
    user_achievements: [],
    discord_webhooks: [],
    notification_logs: [],
    audit_logs: [],
    app_settings: [],
  };

  private isLoaded = false;

  constructor() {
    this.ensureDataDir();
    this.load();
  }

  private ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  public load(): DatabaseSchema {
    this.ensureDataDir();
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        this.isLoaded = true;
      } catch (err) {
        console.error('Failed to parse db.json, initializing fresh schema', err);
      }
    }
    return this.data;
  }

  public save() {
    this.ensureDataDir();
    const tempFile = `${DB_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(this.data, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  }

  public get schema(): DatabaseSchema {
    return this.data;
  }

  /**
   * ACID Transaction helper: performs atomic modifications with automatic rollback on error.
   */
  public transaction<T>(callback: () => T): T {
    const snapshot = JSON.parse(JSON.stringify(this.data));
    try {
      const result = callback();
      this.save();
      return result;
    } catch (error) {
      // Rollback memory state
      this.data = snapshot;
      throw error;
    }
  }

  public generateId(): string {
    return crypto.randomUUID();
  }
}

export const db = new DatabaseEngine();
