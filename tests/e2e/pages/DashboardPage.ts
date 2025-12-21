import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly pageTestId = 'dashboard-page';
  readonly url = '/dashboard';

  readonly totalBalanceCard: Locator;
  readonly incomeCard: Locator;
  readonly expensesCard: Locator;
  readonly netChangeCard: Locator;
  readonly balanceChart: Locator;
  readonly spendingChart: Locator;
  readonly accountsSummary: Locator;
  readonly recentTransactions: Locator;
  readonly viewAllAccountsLink: Locator;
  readonly viewAllTransactionsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.totalBalanceCard = page.getByTestId('total-balance-card');
    this.incomeCard = page.getByTestId('income-card');
    this.expensesCard = page.getByTestId('expenses-card');
    this.netChangeCard = page.getByTestId('net-change-card');
    this.balanceChart = page.getByTestId('balance-chart');
    this.spendingChart = page.getByTestId('spending-chart');
    this.accountsSummary = page.getByTestId('accounts-summary');
    this.recentTransactions = page.getByTestId('recent-transactions');
    this.viewAllAccountsLink = page.locator('a[href="/accounts"]').first();
    this.viewAllTransactionsLink = page.locator('a[href="/transactions"]').first();
  }

  async getTotalBalance(): Promise<string> {
    const balanceElement = this.totalBalanceCard.locator('.text-2xl');
    return (await balanceElement.textContent()) || '';
  }

  async getMonthlyIncome(): Promise<string> {
    const incomeElement = this.incomeCard.locator('.text-2xl');
    return (await incomeElement.textContent()) || '';
  }

  async getMonthlyExpenses(): Promise<string> {
    const expensesElement = this.expensesCard.locator('.text-2xl');
    return (await expensesElement.textContent()) || '';
  }

  async getNetChange(): Promise<string> {
    const netChangeElement = this.netChangeCard.locator('.text-2xl');
    return (await netChangeElement.textContent()) || '';
  }

  async getAccountsCount(): Promise<number> {
    const accounts = this.accountsSummary.locator('[data-testid^="account-"]');
    return accounts.count();
  }

  async getRecentTransactionsCount(): Promise<number> {
    const transactions = this.recentTransactions.locator('[data-testid^="transaction-"]');
    return transactions.count();
  }

  async clickAccount(accountId: string): Promise<void> {
    await this.page.getByTestId(`account-${accountId}`).click();
    await this.page.waitForLoadState('networkidle');
  }

  async goToAccounts(): Promise<void> {
    await this.viewAllAccountsLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  async goToTransactions(): Promise<void> {
    await this.viewAllTransactionsLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  async isBalanceChartVisible(): Promise<boolean> {
    return this.balanceChart.isVisible();
  }

  async isSpendingChartVisible(): Promise<boolean> {
    return this.spendingChart.isVisible();
  }

  async expectMetricsToBeVisible(): Promise<void> {
    await expect(this.totalBalanceCard).toBeVisible();
    await expect(this.incomeCard).toBeVisible();
    await expect(this.expensesCard).toBeVisible();
    await expect(this.netChangeCard).toBeVisible();
  }

  async expectChartsToBeVisible(): Promise<void> {
    await expect(this.balanceChart).toBeVisible();
    await expect(this.spendingChart).toBeVisible();
  }

  async expectAccountsSummaryToBeVisible(): Promise<void> {
    await expect(this.accountsSummary).toBeVisible();
  }

  async expectRecentTransactionsToBeVisible(): Promise<void> {
    await expect(this.recentTransactions).toBeVisible();
  }

  async expectDashboardFullyLoaded(): Promise<void> {
    await this.expectMetricsToBeVisible();
    await this.expectChartsToBeVisible();
    await this.expectAccountsSummaryToBeVisible();
    await this.expectRecentTransactionsToBeVisible();
  }

  async getBalanceChangeIndicator(): Promise<'positive' | 'negative'> {
    const trendUp = this.totalBalanceCard.locator('.text-success-600');
    if (await trendUp.isVisible()) {
      return 'positive';
    }
    return 'negative';
  }
}
