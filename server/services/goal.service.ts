import { db, GoalRow } from '../database/db.ts';
import { AuditLogService } from './audit.service.ts';

export interface GoalDetailDTO {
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

export class GoalService {
  public static calculateGoalProgress(goal: GoalRow): GoalDetailDTO {
    const savings = db.schema.transactions.filter(
      (t) => t.goal_id === goal.id && t.type === 'SAVING' && t.is_deleted === 0
    );

    const nadyakaUser = db.schema.users.find((u) => u.username === 'nadyaka');
    const araUser = db.schema.users.find((u) => u.username === 'ara');

    const nadyakaContribution = savings
      .filter((t) => t.user_id === nadyakaUser?.id)
      .reduce((sum, t) => sum + t.amount, 0);

    const araContribution = savings
      .filter((t) => t.user_id === araUser?.id)
      .reduce((sum, t) => sum + t.amount, 0);

    const currentAmount = nadyakaContribution + araContribution;
    const targetAmount = Math.max(1, goal.target_amount);
    const progressPercentage = Math.min(100, Math.max(0, (currentAmount / targetAmount) * 100));
    const remainingAmount = Math.max(0, targetAmount - currentAmount);

    // Calculate deadline days
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = new Date(goal.deadline);
    deadlineDate.setHours(0, 0, 0, 0);

    const diffTime = deadlineDate.getTime() - today.getTime();
    const remainingDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const requiredPerDay = remainingAmount > 0 ? Math.ceil(remainingAmount / remainingDays) : 0;
    const requiredPerWeek = requiredPerDay * 7;
    const requiredPerMonth = Math.ceil(requiredPerDay * 30.42);

    const creator = db.schema.users.find((u) => u.id === goal.created_by);

    return {
      id: goal.id,
      name: goal.name,
      description: goal.description,
      target_amount: goal.target_amount,
      current_amount: currentAmount,
      remaining_amount: remainingAmount,
      progress_percentage: Number(progressPercentage.toFixed(1)),
      deadline: goal.deadline,
      remaining_days: remainingDays,
      required_per_day: requiredPerDay,
      required_per_week: requiredPerWeek,
      required_per_month: requiredPerMonth,
      image_url: goal.image_url,
      status: goal.status,
      created_by: goal.created_by,
      created_by_name: creator ? creator.name : 'Nadyaka & Ara',
      created_at: goal.created_at,
      updated_at: goal.updated_at,
      nadyaka_contribution: nadyakaContribution,
      ara_contribution: araContribution,
    };
  }

  public static getAllGoals(): GoalDetailDTO[] {
    return db.schema.goals.map((g) => this.calculateGoalProgress(g));
  }

  public static getGoalById(id: string): GoalDetailDTO | null {
    const goal = db.schema.goals.find((g) => g.id === id);
    if (!goal) return null;
    return this.calculateGoalProgress(goal);
  }

  public static createGoal(
    data: {
      name: string;
      description: string;
      target_amount: number;
      deadline: string;
      image_url?: string | null;
    },
    userId: string,
    userName: string
  ): GoalDetailDTO {
    if (!data.name || data.name.trim().length === 0) {
      throw new Error('Nama target tabungan tidak boleh kosong.');
    }
    if (!data.target_amount || data.target_amount <= 0) {
      throw new Error('Nominal target harus lebih besar dari 0.');
    }
    if (!data.deadline) {
      throw new Error('Tanggal deadline target wajib diisi.');
    }

    const now = new Date().toISOString();
    const newGoal: GoalRow = {
      id: db.generateId(),
      name: data.name.trim(),
      description: data.description ? data.description.trim() : '',
      target_amount: Number(data.target_amount),
      deadline: data.deadline,
      image_url: data.image_url || null,
      status: 'ACTIVE',
      created_by: userId,
      created_at: now,
      updated_at: now,
    };

    db.schema.goals.push(newGoal);
    db.save();

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'CREATE_GOAL',
      entity_type: 'GOAL',
      entity_id: newGoal.id,
      details: { name: newGoal.name, target_amount: newGoal.target_amount, deadline: newGoal.deadline },
    });

    return this.calculateGoalProgress(newGoal);
  }

  public static updateGoal(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      target_amount: number;
      deadline: string;
      image_url?: string | null;
      status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
    }>,
    userId: string,
    userName: string
  ): GoalDetailDTO {
    const goal = db.schema.goals.find((g) => g.id === id);
    if (!goal) {
      throw new Error('Target tabungan tidak ditemukan.');
    }

    if (data.name !== undefined) goal.name = data.name.trim();
    if (data.description !== undefined) goal.description = data.description.trim();
    if (data.target_amount !== undefined) {
      if (data.target_amount <= 0) throw new Error('Nominal target harus lebih besar dari 0.');
      goal.target_amount = Number(data.target_amount);
    }
    if (data.deadline !== undefined) goal.deadline = data.deadline;
    if (data.image_url !== undefined) goal.image_url = data.image_url;
    if (data.status !== undefined) goal.status = data.status;

    goal.updated_at = new Date().toISOString();
    db.save();

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'UPDATE_GOAL',
      entity_type: 'GOAL',
      entity_id: goal.id,
      details: { name: goal.name, target_amount: goal.target_amount, status: goal.status },
    });

    return this.calculateGoalProgress(goal);
  }

  public static deleteGoal(id: string, userId: string, userName: string) {
    const index = db.schema.goals.findIndex((g) => g.id === id);
    if (index === -1) {
      throw new Error('Target tabungan tidak ditemukan.');
    }

    const removed = db.schema.goals[index];
    db.schema.goals.splice(index, 1);
    db.save();

    AuditLogService.log({
      user_id: userId,
      user_name: userName,
      action: 'DELETE_GOAL',
      entity_type: 'GOAL',
      entity_id: id,
      details: { deleted_name: removed.name },
    });

    return { success: true, message: 'Target berhasil dihapus.' };
  }
}
