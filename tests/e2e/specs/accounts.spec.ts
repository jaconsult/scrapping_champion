import { test, expect } from '../fixtures/test-fixtures';

test.describe('Accounts', () => {
  test.beforeEach(async ({ loginPage, testUser }) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
  });

  test.describe('Accounts List', () => {
    test('should display accounts list', async ({ accountsPage }) => {
      await accountsPage.goto();
      await accountsPage.expectAccountsToBeVisible();
    });

    test('should display account summary cards', async ({ accountsPage }) => {
      await accountsPage.goto();
      
      const totalBalance = await accountsPage.getTotalBalance();
      expect(totalBalance).toMatch(/\$[\d,]+\.\d{2}/);
      
      const availableBalance = await accountsPage.getAvailableBalance();
      expect(availableBalance).toMatch(/\$[\d,]+\.\d{2}/);
    });

    test('should filter accounts by type', async ({ accountsPage }) => {
      await accountsPage.goto();
      
      const initialCount = await accountsPage.getAccountsCount();
      
      await accountsPage.filterByType('checking');
      const filteredCount = await accountsPage.getAccountsCount();
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
    });

    test('should filter accounts by status', async ({ accountsPage }) => {
      await accountsPage.goto();
      
      await accountsPage.filterByStatus('active');
      const accountsCount = await accountsPage.getAccountsCount();
      
      expect(accountsCount).toBeGreaterThan(0);
    });

    test('should search accounts by name', async ({ accountsPage }) => {
      await accountsPage.goto();
      
      await accountsPage.searchAccounts('Primary');
      const accountsCount = await accountsPage.getAccountsCount();
      
      expect(accountsCount).toBeGreaterThanOrEqual(1);
    });

    test('should show no results for invalid search', async ({ accountsPage }) => {
      await accountsPage.goto();
      
      await accountsPage.searchAccounts('nonexistentaccount12345');
      await accountsPage.expectNoAccountsFound();
    });

    test('should clear filters', async ({ accountsPage }) => {
      await accountsPage.goto();
      
      await accountsPage.filterByType('checking');
      await accountsPage.searchAccounts('test');
      
      await accountsPage.clearFilters();
      
      const accountsCount = await accountsPage.getAccountsCount();
      expect(accountsCount).toBeGreaterThan(0);
    });

    test('should display account menu', async ({ accountsPage }) => {
      await accountsPage.goto();
      await accountsPage.clickAccountMenu('acc-1');
      
      const viewButton = accountsPage.page.getByTestId('view-account-acc-1');
      await expect(viewButton).toBeVisible();
    });

    test('should navigate to account details', async ({ accountsPage, page }) => {
      await accountsPage.goto();
      await accountsPage.viewAccountDetails('acc-1');
      
      await expect(page).toHaveURL(/\/accounts\/acc-1/);
    });
  });

  test.describe('Account Details', () => {
    test('should display account information', async ({ accountDetailPage }) => {
      await accountDetailPage.gotoAccount('acc-1');
      await accountDetailPage.expectAccountInfoToBeVisible();
    });

    test('should display account balance', async ({ accountDetailPage }) => {
      await accountDetailPage.gotoAccount('acc-1');
      
      const balance = await accountDetailPage.getAccountBalance();
      expect(balance).toMatch(/\$[\d,]+\.\d{2}/);
    });

    test('should display account transactions', async ({ accountDetailPage }) => {
      await accountDetailPage.gotoAccount('acc-1');
      await accountDetailPage.expectTransactionsToBeVisible();
      
      const txnCount = await accountDetailPage.getTransactionsCount();
      expect(txnCount).toBeGreaterThanOrEqual(0);
    });

    test('should display interest rate for savings account', async ({ accountDetailPage }) => {
      await accountDetailPage.gotoAccount('acc-2');
      
      expect(await accountDetailPage.hasInterestRate()).toBe(true);
      const rate = await accountDetailPage.getInterestRate();
      expect(rate).toMatch(/[\d.]+%/);
    });

    test('should display credit limit for credit account', async ({ accountDetailPage }) => {
      await accountDetailPage.gotoAccount('acc-4');
      
      expect(await accountDetailPage.hasCreditLimit()).toBe(true);
      const limit = await accountDetailPage.getCreditLimit();
      expect(limit).toMatch(/\$[\d,]+\.\d{2}/);
    });

    test('should navigate back to accounts list', async ({ accountDetailPage, page }) => {
      await accountDetailPage.gotoAccount('acc-1');
      await accountDetailPage.goBack();
      
      await expect(page).toHaveURL(/\/accounts$/);
    });

    test('should navigate to transfer page', async ({ accountDetailPage, page }) => {
      await accountDetailPage.gotoAccount('acc-1');
      await accountDetailPage.goToTransfer();
      
      await expect(page).toHaveURL(/\/transfer/);
    });

    test('should show not found for invalid account', async ({ accountDetailPage }) => {
      await accountDetailPage.gotoAccount('invalid-id');
      await accountDetailPage.expectAccountNotFound();
    });
  });
});
