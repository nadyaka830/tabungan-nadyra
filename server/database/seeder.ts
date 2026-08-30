import bcrypt from 'bcryptjs';
import { db } from './db.ts';

export async function seedDatabase() {
  const schema = db.schema;

  // 1. Seed Users if not present
  if (schema.users.length === 0) {
    const salt = bcrypt.genSaltSync(10);
    const nadyakaHash = bcrypt.hashSync('nadyaka123', salt);
    const araHash = bcrypt.hashSync('ara123', salt);

    const now = new Date().toISOString();

    const nadyakaId = 'usr-nadyaka-001';
    const araId = 'usr-ara-002';

    schema.users.push(
      {
        id: nadyakaId,
        username: 'nadyaka',
        name: 'Nadyaka',
        avatar_color: 'bg-blue-500 text-white',
        avatar_initial: 'N',
        password_hash: nadyakaHash,
        created_at: now,
        updated_at: now,
      },
      {
        id: araId,
        username: 'ara',
        name: 'Ara',
        avatar_color: 'bg-rose-500 text-white',
        avatar_initial: 'A',
        password_hash: araHash,
        created_at: now,
        updated_at: now,
      }
    );
  }

  const nadyaka = schema.users.find((u) => u.username === 'nadyaka') || schema.users[0];
  const ara = schema.users.find((u) => u.username === 'ara') || schema.users[1];

  // 2. Seed Default Categories
  if (schema.transaction_categories.length === 0) {
    const defaultCategories = [
      { id: 'cat-tabungan-rutin', name: 'Tabungan Rutin', type: 'SAVING' as const, icon: 'PiggyBank', color: '#10B981' },
      { id: 'cat-liburan', name: 'Liburan', type: 'BOTH' as const, icon: 'Palmtree', color: '#3B82F6' },
      { id: 'cat-makanan', name: 'Makanan', type: 'EXPENSE' as const, icon: 'Utensils', color: '#F43F5E' },
      { id: 'cat-transportasi', name: 'Transportasi', type: 'EXPENSE' as const, icon: 'Car', color: '#8B5CF6' },
      { id: 'cat-belanja', name: 'Belanja', type: 'EXPENSE' as const, icon: 'ShoppingBag', color: '#EC4899' },
      { id: 'cat-hadiah', name: 'Hadiah', type: 'EXPENSE' as const, icon: 'Gift', color: '#F59E0B' },
      { id: 'cat-emergency', name: 'Emergency', type: 'BOTH' as const, icon: 'ShieldAlert', color: '#EF4444' },
      { id: 'cat-lainnya', name: 'Lainnya', type: 'BOTH' as const, icon: 'Tag', color: '#6B7280' },
    ];

    for (const cat of defaultCategories) {
      schema.transaction_categories.push({
        ...cat,
        created_at: new Date().toISOString(),
      });
    }
  }

  // 3. Seed Achievements
  if (schema.achievements.length === 0) {
    schema.achievements.push(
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
      }
    );
  }

  // 4. No Initial Goals (user will create their own)
  schema.goals = [];

  // 5. No Initial Transactions (all 0 Rp)
  schema.transactions = [];

  // 6. Seed Initial Saving Plans with 0 Rp
  schema.saving_plans = [
    {
      id: 'plan-nadyaka-001',
      user_id: nadyaka.id,
      goal_id: null,
      frequency: 'WEEKLY',
      target_rate: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'plan-ara-002',
      user_id: ara.id,
      goal_id: null,
      frequency: 'WEEKLY',
      target_rate: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  // 7. No Initial Milestones
  schema.milestones = [];

  // 8. No Initial Notes
  schema.notes = [];

  // 9. No Initial Unlocked Achievements
  schema.user_achievements = [];

  db.save();
}
