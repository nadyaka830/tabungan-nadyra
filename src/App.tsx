import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';
import { Header } from './components/layout/Header.tsx';
import { Navbar, NavTab } from './components/layout/Navbar.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { TransactionsPage } from './pages/TransactionsPage.tsx';
import { GoalsPage } from './pages/GoalsPage.tsx';
import { SavingPlanPage } from './pages/SavingPlanPage.tsx';
import { ReportsPage } from './pages/ReportsPage.tsx';
import { ContributionPage } from './pages/ContributionPage.tsx';
import { JourneyPage } from './pages/JourneyPage.tsx';
import { NotesPage } from './pages/NotesPage.tsx';
import { AchievementsPage } from './pages/AchievementsPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import { TransactionModal } from './components/modals/TransactionModal.tsx';
import { GoalModal } from './components/modals/GoalModal.tsx';
import { Category, Goal, Transaction, DashboardData } from './types/index.ts';
import { api } from './api/client.ts';
import { ErrorBoundary } from './components/common/ErrorBoundary.tsx';

const MainApp: React.FC = () => {
  const { user, allUsers, isLoading: authLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');

  // Core Data
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);

  // Modals state
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState<boolean>(false);
  const [transactionModalType, setTransactionModalType] = useState<'SAVING' | 'EXPENSE'>('SAVING');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const [isGoalModalOpen, setIsGoalModalOpen] = useState<boolean>(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const loadAppData = useCallback(async () => {
    if (!user) return;
    try {
      const [dashRes, catRes, goalRes] = await Promise.all([
        api.getDashboard(),
        api.getCategories(),
        api.getGoals(),
      ]);
      setDashboardData(dashRes);
      setCategories(catRes || []);
      setGoals(goalRes || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadAppData();
    }
  }, [user, loadAppData]);

  // Quick action triggers
  const handleOpenAddSaving = () => {
    setEditingTransaction(null);
    setTransactionModalType('SAVING');
    setIsTransactionModalOpen(true);
  };

  const handleOpenAddExpense = () => {
    setEditingTransaction(null);
    setTransactionModalType('EXPENSE');
    setIsTransactionModalOpen(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setTransactionModalType(tx.type);
    setIsTransactionModalOpen(true);
  };

  const handleOpenAddGoal = () => {
    setEditingGoal(null);
    setIsGoalModalOpen(true);
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setIsGoalModalOpen(true);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#fdfcfc] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-rose-200 border-t-rose-500 animate-spin" />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Tabungan Nadyaka & Ara ❤️
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans selection:bg-rose-100 selection:text-rose-900">
      {/* Header */}
      <Header
        discordStatus={dashboardData?.discordStatus}
        onOpenAddSaving={handleOpenAddSaving}
        onOpenAddExpense={handleOpenAddExpense}
        onOpenSettings={() => setCurrentTab('settings')}
      />

      {/* Navbar Tabs */}
      <Navbar currentTab={currentTab} onSelectTab={(t) => setCurrentTab(t)} />

      {/* Main Tab View */}
      <main className="flex-1 pb-16">
        {currentTab === 'dashboard' && (
          <DashboardPage
            data={dashboardData}
            isLoading={isDataLoading}
            onOpenAddSaving={handleOpenAddSaving}
            onOpenAddExpense={handleOpenAddExpense}
            onNavigateTab={(t) => setCurrentTab(t)}
          />
        )}

        {currentTab === 'transactions' && (
          <TransactionsPage
            categories={categories}
            goals={goals}
            users={allUsers}
            onOpenAddSaving={handleOpenAddSaving}
            onOpenAddExpense={handleOpenAddExpense}
            onEditTransaction={handleEditTransaction}
          />
        )}

        {currentTab === 'goals' && (
          <GoalsPage
            goals={goals}
            onOpenAddGoal={handleOpenAddGoal}
            onEditGoal={handleEditGoal}
            onRefreshGoals={loadAppData}
          />
        )}

        {currentTab === 'saving-plan' && <SavingPlanPage onRefreshData={loadAppData} />}

        {currentTab === 'reports' && <ReportsPage />}

        {currentTab === 'contribution' && <ContributionPage data={dashboardData} />}

        {currentTab === 'journey' && <JourneyPage />}

        {currentTab === 'notes' && <NotesPage />}

        {currentTab === 'achievements' && <AchievementsPage />}

        {currentTab === 'settings' && <SettingsPage onRefreshDiscordStatus={loadAppData} />}
      </main>

      {/* Global Modals */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        onSuccess={loadAppData}
        initialType={transactionModalType}
        editingTransaction={editingTransaction}
        categories={categories}
        goals={goals}
        users={allUsers}
        defaultUserId={user?.id}
      />

      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSuccess={loadAppData}
        editingGoal={editingGoal}
      />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <MainApp />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
