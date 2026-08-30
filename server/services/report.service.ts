import { db } from '../database/db.ts';
import { TransactionService } from './transaction.service.ts';
import { GoalService } from './goal.service.ts';

export class ReportService {
  public static getFinancialSummary(filter: { period?: 'ALL' | 'YEAR' | 'MONTH' | 'WEEK'; year?: number }) {
    const active = db.schema.transactions.filter((t) => t.is_deleted === 0);
    const balance = TransactionService.calculateBalance();
    const contributions = TransactionService.calculateContributions();
    const goals = GoalService.getAllGoals();

    // Group transactions by month (YYYY-MM)
    const monthlyMap: { [month: string]: { month: string; saving: number; expense: number; net: number } } = {};
    const categoryMap: { [catName: string]: { name: string; amount: number; color: string; type: string } } = {};

    // Sort ascending for growth curve
    const sortedAsc = [...active].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let cumulativeBalance = 0;
    const growthTimeline: Array<{ date: string; balance: number; note?: string }> = [];

    for (const tx of sortedAsc) {
      if (tx.type === 'SAVING') {
        cumulativeBalance += tx.amount;
      } else {
        cumulativeBalance -= tx.amount;
      }
      growthTimeline.push({
        date: tx.date,
        balance: cumulativeBalance,
        note: tx.note,
      });

      // Monthly aggregation
      const monthKey = tx.date.substring(0, 7); // e.g. "2026-08"
      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = { month: monthKey, saving: 0, expense: 0, net: 0 };
      }
      if (tx.type === 'SAVING') {
        monthlyMap[monthKey].saving += tx.amount;
        monthlyMap[monthKey].net += tx.amount;
      } else {
        monthlyMap[monthKey].expense += tx.amount;
        monthlyMap[monthKey].net -= tx.amount;
      }

      // Category aggregation
      const cat = db.schema.transaction_categories.find((c) => c.id === tx.category_id);
      const catName = cat ? cat.name : 'Lainnya';
      const catColor = cat ? cat.color : '#6B7280';
      if (!categoryMap[catName]) {
        categoryMap[catName] = { name: catName, amount: 0, color: catColor, type: tx.type };
      }
      categoryMap[catName].amount += tx.amount;
    }

    const monthlyBreakdown = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));
    const categoryBreakdown = Object.values(categoryMap);

    return {
      summary: {
        totalSaving: balance.totalSaving,
        totalExpense: balance.totalExpense,
        netSaving: balance.currentBalance,
        nadyakaContribution: contributions.nadyaka,
        araContribution: contributions.ara,
      },
      monthlyBreakdown,
      categoryBreakdown,
      growthTimeline,
      activeGoals: goals,
    };
  }
}
