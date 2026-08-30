import { db } from '../database/db.ts';
import { AuditLogService } from './audit.service.ts';

export class AchievementService {
  public static evaluateAchievements(userId: string, userName: string, transactionId?: string) {
    const activeSavings = db.schema.transactions.filter((t) => t.type === 'SAVING' && t.is_deleted === 0);
    const totalSavingsAmount = activeSavings.reduce((acc, t) => acc + t.amount, 0);
    const totalSavingCount = activeSavings.length;

    // Check goals for halfway or completed
    let maxGoalProgress = 0;
    for (const goal of db.schema.goals) {
      if (goal.status === 'CANCELLED') continue;
      const goalSavings = db.schema.transactions
        .filter((t) => t.goal_id === goal.id && t.type === 'SAVING' && t.is_deleted === 0)
        .reduce((sum, t) => sum + t.amount, 0);
      const progress = goal.target_amount > 0 ? (goalSavings / goal.target_amount) * 100 : 0;
      if (progress > maxGoalProgress) maxGoalProgress = progress;
    }

    const achievements = db.schema.achievements;
    const now = new Date().toISOString();

    for (const ach of achievements) {
      const alreadyUnlocked = db.schema.user_achievements.some((ua) => ua.achievement_id === ach.id);
      if (alreadyUnlocked) continue;

      let shouldUnlock = false;

      if (ach.criteria_type === 'FIRST_SAVING' && totalSavingCount >= 1) {
        shouldUnlock = true;
      } else if (ach.criteria_type === 'FIRST_MILLION' && totalSavingsAmount >= 1000000) {
        shouldUnlock = true;
      } else if (ach.criteria_type === 'HALFWAY_THERE' && maxGoalProgress >= 50) {
        shouldUnlock = true;
      } else if (ach.criteria_type === 'CONSISTENT_SAVING' && totalSavingCount >= 5) {
        shouldUnlock = true;
      } else if (ach.criteria_type === 'GOAL_COMPLETED' && maxGoalProgress >= 100) {
        shouldUnlock = true;
      }

      if (shouldUnlock) {
        db.schema.user_achievements.push({
          id: db.generateId(),
          achievement_id: ach.id,
          user_id: userId,
          unlocked_at: now,
          triggered_by_tx_id: transactionId || null,
        });

        AuditLogService.log({
          user_id: userId,
          user_name: userName,
          action: 'UNLOCK_ACHIEVEMENT',
          entity_type: 'ACHIEVEMENT',
          entity_id: ach.id,
          details: { achievement_title: ach.title, code: ach.code },
        });
      }
    }

    db.save();
  }

  public static getAchievements() {
    const list = db.schema.achievements.map((ach) => {
      const unlock = db.schema.user_achievements.find((ua) => ua.achievement_id === ach.id);
      return {
        ...ach,
        is_unlocked: !!unlock,
        unlocked_at: unlock ? unlock.unlocked_at : null,
      };
    });
    return list;
  }
}
