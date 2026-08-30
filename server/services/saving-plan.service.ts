import { db, SavingPlanRow } from '../database/db.ts';
import { GoalService } from './goal.service.ts';
import { AuditLogService } from './audit.service.ts';

export class SavingPlanService {
  public static getSavingPlans() {
    const nadyakaUser = db.schema.users.find((u) => u.username === 'nadyaka');
    const araUser = db.schema.users.find((u) => u.username === 'ara');

    const nadyakaPlan = db.schema.saving_plans.find((p) => p.user_id === nadyakaUser?.id) || {
      id: 'default-nadyaka',
      user_id: nadyakaUser?.id || '',
      frequency: 'WEEKLY' as const,
      target_rate: 100000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const araPlan = db.schema.saving_plans.find((p) => p.user_id === araUser?.id) || {
      id: 'default-ara',
      user_id: araUser?.id || '',
      frequency: 'WEEKLY' as const,
      target_rate: 100000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const totalWeeklyPlan = nadyakaPlan.target_rate + araPlan.target_rate;
    const totalMonthlyPlan = Math.round(totalWeeklyPlan * 4.33);

    // Get active goals to estimate feasibility
    const activeGoals = GoalService.getAllGoals().filter((g) => g.status === 'ACTIVE');
    const primaryGoal = activeGoals[0] || null;

    let isFeasible = true;
    let estimatedCompletionDate: string | null = null;
    let warningMessage: string | null = null;
    let remainingWeeksNeeded = 0;

    if (primaryGoal && primaryGoal.remaining_amount > 0) {
      if (totalWeeklyPlan > 0) {
        remainingWeeksNeeded = Math.ceil(primaryGoal.remaining_amount / totalWeeklyPlan);
        const estimatedDate = new Date();
        estimatedDate.setDate(estimatedDate.getDate() + remainingWeeksNeeded * 7);
        estimatedCompletionDate = estimatedDate.toISOString().split('T')[0];

        const targetDeadlineDate = new Date(primaryGoal.deadline);
        if (estimatedDate > targetDeadlineDate) {
          isFeasible = false;
          const weeklyDeficit = primaryGoal.required_per_week - totalWeeklyPlan;
          warningMessage = `Dengan rencana tabungan Rp${totalWeeklyPlan.toLocaleString('id-ID')}/minggu, target '${primaryGoal.name}' baru akan tercapai pada ${estimatedCompletionDate} (melewati deadline ${primaryGoal.deadline}). Disarankan menambah Rp${Math.max(0, weeklyDeficit).toLocaleString('id-ID')}/minggu.`;
        }
      } else {
        isFeasible = false;
        warningMessage = 'Rencana tabungan mingguan masih 0. Tentukan rencana tabungan untuk mencapai target tepat waktu.';
      }
    }

    return {
      nadyaka: {
        userId: nadyakaUser?.id,
        userName: 'Nadyaka',
        weeklyRate: nadyakaPlan.target_rate,
      },
      ara: {
        userId: araUser?.id,
        userName: 'Ara',
        weeklyRate: araPlan.target_rate,
      },
      totalWeeklyPlan,
      totalMonthlyPlan,
      primaryGoal,
      isFeasible,
      warningMessage,
      remainingWeeksNeeded,
      estimatedCompletionDate,
    };
  }

  public static updateSavingPlans(
    params: { nadyakaWeeklyRate: number; araWeeklyRate: number },
    currentUserId: string,
    currentUserName: string
  ) {
    const nadyakaUser = db.schema.users.find((u) => u.username === 'nadyaka');
    const araUser = db.schema.users.find((u) => u.username === 'ara');

    const now = new Date().toISOString();

    db.transaction(() => {
      // Update or insert Nadyaka plan
      let nPlan = db.schema.saving_plans.find((p) => p.user_id === nadyakaUser?.id);
      if (nPlan) {
        nPlan.target_rate = Math.max(0, Number(params.nadyakaWeeklyRate || 0));
        nPlan.updated_at = now;
      } else if (nadyakaUser) {
        db.schema.saving_plans.push({
          id: db.generateId(),
          user_id: nadyakaUser.id,
          frequency: 'WEEKLY',
          target_rate: Math.max(0, Number(params.nadyakaWeeklyRate || 0)),
          created_at: now,
          updated_at: now,
        });
      }

      // Update or insert Ara plan
      let aPlan = db.schema.saving_plans.find((p) => p.user_id === araUser?.id);
      if (aPlan) {
        aPlan.target_rate = Math.max(0, Number(params.araWeeklyRate || 0));
        aPlan.updated_at = now;
      } else if (araUser) {
        db.schema.saving_plans.push({
          id: db.generateId(),
          user_id: araUser.id,
          frequency: 'WEEKLY',
          target_rate: Math.max(0, Number(params.araWeeklyRate || 0)),
          created_at: now,
          updated_at: now,
        });
      }
    });

    AuditLogService.log({
      user_id: currentUserId,
      user_name: currentUserName,
      action: 'UPDATE_SAVING_PLAN',
      entity_type: 'SAVING_PLAN',
      details: {
        nadyakaWeeklyRate: params.nadyakaWeeklyRate,
        araWeeklyRate: params.araWeeklyRate,
      },
    });

    return this.getSavingPlans();
  }
}
