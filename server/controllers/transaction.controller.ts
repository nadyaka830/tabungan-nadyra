import { Router, Response, NextFunction } from 'express';
import { AuthenticatedRequest, authMiddleware } from '../middlewares/auth.middleware.ts';
import { TransactionService } from '../services/transaction.service.ts';
import { db } from '../database/db.ts';

export const transactionRouter = Router();

transactionRouter.use(authMiddleware);

transactionRouter.get('/categories', (req: AuthenticatedRequest, res: Response) => {
  res.json({
    success: true,
    data: db.schema.transaction_categories,
  });
});

transactionRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const { type, userId, categoryId, goalId, startDate, endDate, search, page, limit } = req.query;

  const result = TransactionService.getTransactions({
    type: type as string,
    userId: userId as string,
    categoryId: categoryId as string,
    goalId: goalId as string,
    startDate: startDate as string,
    endDate: endDate as string,
    search: search as string,
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 10,
  });

  res.json({
    success: true,
    data: result,
  });
});

transactionRouter.post('/', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { user_id, type, amount, category_id, goal_id, date, note } = req.body;

    const created = TransactionService.createTransaction(
      {
        user_id,
        type,
        amount: Number(amount),
        category_id,
        goal_id,
        date,
        note,
      },
      req.user!.id,
      req.user!.name
    );

    res.status(201).json({
      success: true,
      message: `${type === 'SAVING' ? 'Tabungan' : 'Pengeluaran'} berhasil disimpan.`,
      data: created,
    });
  } catch (err: any) {
    next(err);
  }
});

transactionRouter.put('/:id', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { user_id, type, amount, category_id, goal_id, date, note } = req.body;

    const updated = TransactionService.updateTransaction(
      id,
      {
        user_id,
        type,
        amount: amount !== undefined ? Number(amount) : undefined,
        category_id,
        goal_id,
        date,
        note,
      },
      req.user!.id,
      req.user!.name
    );

    res.json({
      success: true,
      message: 'Transaksi berhasil diperbarui.',
      data: updated,
    });
  } catch (err: any) {
    next(err);
  }
});

transactionRouter.delete('/:id', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = TransactionService.deleteTransaction(id, req.user!.id, req.user!.name);
    res.json(result);
  } catch (err: any) {
    next(err);
  }
});
