import { Router, Response } from 'express';
import { AuthenticatedRequest, authMiddleware } from '../middlewares/auth.middleware.ts';
import { TransactionService } from '../services/transaction.service.ts';
import { GoalService } from '../services/goal.service.ts';
import { SavingPlanService } from '../services/saving-plan.service.ts';
import { DiscordService } from '../services/discord.service.ts';
import { AuditLogService } from '../services/audit.service.ts';

export const dashboardRouter = Router();

dashboardRouter.get('/', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const balance = TransactionService.calculateBalance();
  const contributions = TransactionService.calculateContributions();
  const goals = GoalService.getAllGoals();
  const activeGoal = goals.find((g) => g.status === 'ACTIVE') || null;
  const recentTransactions = TransactionService.getTransactions({ limit: 5 }).items;
  const savingPlan = SavingPlanService.getSavingPlans();
  const discordStatus = DiscordService.getWebhookStatus();
  const recentActivities = AuditLogService.getLogs(1, 5).items;

  res.json({
    success: true,
    data: {
      balance: balance.currentBalance,
      totalSaving: balance.totalSaving,
      totalExpense: balance.totalExpense,
      contributions: {
        nadyaka: contributions.nadyaka,
        ara: contributions.ara,
        total: contributions.total,
      },
      activeGoal,
      allGoals: goals,
      recentTransactions,
      recentActivities,
      savingPlan,
      discordStatus,
    },
  });
});
