import { test, expect } from '../fixtures/test-fixtures';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ loginPage, testUser }) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
  });

  test('should display all dashboard components', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    await dashboardPage.expectDashboardFullyLoaded();
  });

  test('should display financial metrics', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    
    const totalBalance = await dashboardPage.getTotalBalance();
    expect(totalBalance).toMatch(/\$[\d,]+\.\d{2}/);
    
    const monthlyIncome = await dashboardPage.getMonthlyIncome();
    expect(monthlyIncome).toMatch(/\$[\d,]+\.\d{2}/);
    
    const monthlyExpenses = await dashboardPage.getMonthlyExpenses();
    expect(monthlyExpenses).toMatch(/\$[\d,]+\.\d{2}/);
    
    const netChange = await dashboardPage.getNetChange();
    expect(netChange).toMatch(/\$[\d,]+\.\d{2}/);
  });

  test('should show balance trend indicator', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    
    const indicator = await dashboardPage.getBalanceChangeIndicator();
    expect(['positive', 'negative']).toContain(indicator);
  });

  test('should display accounts summary', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    
    const accountsCount = await dashboardPage.getAccountsCount();
    expect(accountsCount).toBeGreaterThan(0);
  });

  test('should display recent transactions', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    
    const transactionsCount = await dashboardPage.getRecentTransactionsCount();
    expect(transactionsCount).toBeGreaterThan(0);
  });

  test('should display charts', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    
    expect(await dashboardPage.isBalanceChartVisible()).toBe(true);
    expect(await dashboardPage.isSpendingChartVisible()).toBe(true);
  });

  test('should navigate to accounts page from accounts summary', async ({ dashboardPage, page }) => {
    await dashboardPage.goto();
    await dashboardPage.goToAccounts();
    
    await expect(page).toHaveURL(/\/accounts/);
  });

  test('should navigate to transactions page from recent transactions', async ({ dashboardPage, page }) => {
    await dashboardPage.goto();
    await dashboardPage.goToTransactions();
    
    await expect(page).toHaveURL(/\/transactions/);
  });

  test('should navigate to account detail when clicking account', async ({ dashboardPage, page }) => {
    await dashboardPage.goto();
    await dashboardPage.clickAccount('acc-1');
    
    await expect(page).toHaveURL(/\/accounts\/acc-1/);
  });
});
