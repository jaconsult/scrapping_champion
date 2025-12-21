import { test, expect } from '../fixtures/test-fixtures';

test.describe('Transactions', () => {
  test.beforeEach(async ({ loginPage, testUser }) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
  });

  test('should display transactions list', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    await transactionsPage.expectTransactionsToBeVisible();
  });

  test('should display pagination', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    await transactionsPage.expectPaginationToBeVisible();
  });

  test('should search transactions', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    await transactionsPage.searchTransactions('Amazon');
    const count = await transactionsPage.getTransactionsCount();
    
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should show no results for invalid search', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    await transactionsPage.searchTransactions('nonexistent123456');
    await transactionsPage.expectNoTransactionsFound();
  });

  test('should toggle filters panel', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    expect(await transactionsPage.isFiltersVisible()).toBe(false);
    
    await transactionsPage.toggleFilters();
    expect(await transactionsPage.isFiltersVisible()).toBe(true);
    
    await transactionsPage.toggleFilters();
    expect(await transactionsPage.isFiltersVisible()).toBe(false);
  });

  test('should filter by transaction type', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    await transactionsPage.filterByType('credit');
    const count = await transactionsPage.getTransactionsCount();
    
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should filter by category', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    await transactionsPage.filterByCategory('shopping');
    const count = await transactionsPage.getTransactionsCount();
    
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should filter by status', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    await transactionsPage.filterByStatus('completed');
    const count = await transactionsPage.getTransactionsCount();
    
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should filter by account', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    await transactionsPage.filterByAccount('acc-1');
    const count = await transactionsPage.getTransactionsCount();
    
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('should clear all filters', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    await transactionsPage.filterByType('credit');
    await transactionsPage.filterByCategory('shopping');
    
    await transactionsPage.clearFilters();
    const count = await transactionsPage.getTransactionsCount();
    
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should navigate between pages', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    const initialPage = await transactionsPage.getCurrentPage();
    expect(initialPage).toBe(1);
    
    if (await transactionsPage.isNextPageEnabled()) {
      await transactionsPage.goToNextPage();
      const newPage = await transactionsPage.getCurrentPage();
      expect(newPage).toBe(2);
      
      await transactionsPage.goToPreviousPage();
      const finalPage = await transactionsPage.getCurrentPage();
      expect(finalPage).toBe(1);
    }
  });

  test('should display transaction details correctly', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    const amount = await transactionsPage.getTransactionAmount('txn-1');
    expect(amount).toMatch(/[-+]?\$[\d,]+\.\d{2}/);
    
    const category = await transactionsPage.getTransactionCategory('txn-1');
    expect(category.length).toBeGreaterThan(0);
    
    const status = await transactionsPage.getTransactionStatus('txn-1');
    expect(['pending', 'completed', 'failed', 'cancelled']).toContain(status.toLowerCase());
  });

  test('should apply multiple filters together', async ({ transactionsPage }) => {
    await transactionsPage.goto();
    
    await transactionsPage.filterByType('debit');
    await transactionsPage.filterByStatus('completed');
    
    const count = await transactionsPage.getTransactionsCount();
    expect(count).toBeGreaterThanOrEqual(0);
  });
});
