import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export type TransactionType = 'credit' | 'debit';
export type TransactionCategory = 
  | 'income' | 'salary' | 'transfer' | 'payment' | 'shopping' 
  | 'groceries' | 'dining' | 'entertainment' | 'utilities' 
  | 'healthcare' | 'transportation' | 'travel' | 'education' 
  | 'investment' | 'fees' | 'refund' | 'other';
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'cancelled';

export class TransactionsPage extends BasePage {
  readonly pageTestId = 'transactions-page';
  readonly url = '/transactions';

  readonly searchInput: Locator;
  readonly toggleFiltersButton: Locator;
  readonly filterPanel: Locator;
  readonly accountFilter: Locator;
  readonly typeFilter: Locator;
  readonly categoryFilter: Locator;
  readonly statusFilter: Locator;
  readonly clearFiltersButton: Locator;
  readonly exportButton: Locator;
  readonly transactionsList: Locator;
  readonly pagination: Locator;
  readonly prevPageButton: Locator;
  readonly nextPageButton: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByTestId('search-transactions');
    this.toggleFiltersButton = page.getByTestId('toggle-filters');
    this.filterPanel = page.getByTestId('filter-panel');
    this.accountFilter = page.getByTestId('filter-account');
    this.typeFilter = page.getByTestId('filter-type');
    this.categoryFilter = page.getByTestId('filter-category');
    this.statusFilter = page.getByTestId('filter-status');
    this.clearFiltersButton = page.getByTestId('clear-filters');
    this.exportButton = page.getByTestId('export-transactions');
    this.transactionsList = page.getByTestId('transactions-list');
    this.pagination = page.getByTestId('pagination');
    this.prevPageButton = page.getByTestId('prev-page');
    this.nextPageButton = page.getByTestId('next-page');
  }

  async searchTransactions(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.page.waitForTimeout(500);
  }

  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
    await this.page.waitForTimeout(500);
  }

  async toggleFilters(): Promise<void> {
    await this.toggleFiltersButton.click();
    await this.page.waitForTimeout(300);
  }

  async isFiltersVisible(): Promise<boolean> {
    return this.filterPanel.isVisible();
  }

  async filterByAccount(accountId: string): Promise<void> {
    if (!(await this.isFiltersVisible())) {
      await this.toggleFilters();
    }
    await this.accountFilter.selectOption(accountId);
    await this.page.waitForTimeout(500);
  }

  async filterByType(type: TransactionType | ''): Promise<void> {
    if (!(await this.isFiltersVisible())) {
      await this.toggleFilters();
    }
    await this.typeFilter.selectOption(type);
    await this.page.waitForTimeout(500);
  }

  async filterByCategory(category: TransactionCategory | ''): Promise<void> {
    if (!(await this.isFiltersVisible())) {
      await this.toggleFilters();
    }
    await this.categoryFilter.selectOption(category);
    await this.page.waitForTimeout(500);
  }

  async filterByStatus(status: TransactionStatus | ''): Promise<void> {
    if (!(await this.isFiltersVisible())) {
      await this.toggleFilters();
    }
    await this.statusFilter.selectOption(status);
    await this.page.waitForTimeout(500);
  }

  async clearFilters(): Promise<void> {
    if (!(await this.isFiltersVisible())) {
      await this.toggleFilters();
    }
    await this.clearFiltersButton.click();
    await this.page.waitForTimeout(500);
  }

  async exportTransactions(): Promise<void> {
    await this.exportButton.click();
  }

  async getTransactionsCount(): Promise<number> {
    const rows = this.transactionsList.locator('[data-testid^="transaction-row-"]');
    return rows.count();
  }

  async getTransactionRow(txnId: string): Locator {
    return this.page.getByTestId(`transaction-row-${txnId}`);
  }

  async clickTransaction(txnId: string): Promise<void> {
    const row = await this.getTransactionRow(txnId);
    await row.click();
  }

  async getTransactionAmount(txnId: string): Promise<string> {
    const row = await this.getTransactionRow(txnId);
    const amountCell = row.locator('.font-semibold').last();
    return (await amountCell.textContent()) || '';
  }

  async getTransactionCategory(txnId: string): Promise<string> {
    const row = await this.getTransactionRow(txnId);
    const categoryBadge = row.locator('[class*="rounded-full"]');
    return (await categoryBadge.textContent()) || '';
  }

  async getTransactionStatus(txnId: string): Promise<string> {
    const row = await this.getTransactionRow(txnId);
    const statusBadge = row.locator('[class*="badge"]');
    return (await statusBadge.textContent()) || '';
  }

  async goToPage(pageNumber: number): Promise<void> {
    await this.page.getByTestId(`page-${pageNumber}`).click();
    await this.page.waitForTimeout(500);
  }

  async goToPreviousPage(): Promise<void> {
    await this.prevPageButton.click();
    await this.page.waitForTimeout(500);
  }

  async goToNextPage(): Promise<void> {
    await this.nextPageButton.click();
    await this.page.waitForTimeout(500);
  }

  async isPreviousPageEnabled(): Promise<boolean> {
    return this.prevPageButton.isEnabled();
  }

  async isNextPageEnabled(): Promise<boolean> {
    return this.nextPageButton.isEnabled();
  }

  async getCurrentPage(): Promise<number> {
    const activePageButton = this.pagination.locator('.bg-primary-50');
    const text = await activePageButton.textContent();
    return parseInt(text || '1', 10);
  }

  async expectTransactionsToBeVisible(): Promise<void> {
    const count = await this.getTransactionsCount();
    expect(count).toBeGreaterThan(0);
  }

  async expectNoTransactionsFound(): Promise<void> {
    const emptyMessage = this.transactionsList.locator('text=No transactions found');
    await expect(emptyMessage).toBeVisible();
  }

  async expectTransactionInList(txnId: string): Promise<void> {
    const row = await this.getTransactionRow(txnId);
    await expect(row).toBeVisible();
  }

  async expectPaginationToBeVisible(): Promise<void> {
    await expect(this.pagination).toBeVisible();
  }
}
