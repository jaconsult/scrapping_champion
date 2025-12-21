import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export type AccountType = 'checking' | 'savings' | 'investment' | 'credit' | 'loan';
export type AccountStatus = 'active' | 'inactive' | 'frozen' | 'closed';

export class AccountsPage extends BasePage {
  readonly pageTestId = 'accounts-page';
  readonly url = '/accounts';

  readonly createAccountButton: Locator;
  readonly searchInput: Locator;
  readonly typeFilter: Locator;
  readonly statusFilter: Locator;
  readonly accountsList: Locator;
  readonly totalBalanceSummary: Locator;
  readonly availableBalanceSummary: Locator;
  readonly accountsCountSummary: Locator;

  constructor(page: Page) {
    super(page);
    this.createAccountButton = page.getByTestId('create-account-button');
    this.searchInput = page.getByTestId('search-accounts');
    this.typeFilter = page.getByTestId('filter-type');
    this.statusFilter = page.getByTestId('filter-status');
    this.accountsList = page.getByTestId('accounts-list');
    this.totalBalanceSummary = page.getByTestId('total-balance-summary');
    this.availableBalanceSummary = page.getByTestId('available-balance-summary');
    this.accountsCountSummary = page.getByTestId('accounts-count-summary');
  }

  async searchAccounts(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.page.waitForTimeout(500);
  }

  async filterByType(type: AccountType | ''): Promise<void> {
    await this.typeFilter.selectOption(type);
    await this.page.waitForTimeout(500);
  }

  async filterByStatus(status: AccountStatus | ''): Promise<void> {
    await this.statusFilter.selectOption(status);
    await this.page.waitForTimeout(500);
  }

  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
    await this.page.waitForTimeout(500);
  }

  async clearFilters(): Promise<void> {
    await this.filterByType('');
    await this.filterByStatus('');
    await this.clearSearch();
  }

  async getAccountsCount(): Promise<number> {
    const accounts = this.accountsList.locator('[data-testid^="account-card-"]');
    return accounts.count();
  }

  async getAccountCard(accountId: string): Locator {
    return this.page.getByTestId(`account-card-${accountId}`);
  }

  async clickAccountMenu(accountId: string): Promise<void> {
    await this.page.getByTestId(`account-menu-${accountId}`).click();
  }

  async viewAccountDetails(accountId: string): Promise<void> {
    await this.clickAccountMenu(accountId);
    await this.page.getByTestId(`view-account-${accountId}`).click();
    await this.page.waitForLoadState('networkidle');
  }

  async editAccount(accountId: string): Promise<void> {
    await this.clickAccountMenu(accountId);
    await this.page.getByTestId(`edit-account-${accountId}`).click();
  }

  async closeAccount(accountId: string): Promise<void> {
    await this.clickAccountMenu(accountId);
    
    this.page.on('dialog', async (dialog) => {
      await dialog.accept();
    });
    
    await this.page.getByTestId(`close-account-${accountId}`).click();
    await this.page.waitForTimeout(1000);
  }

  async clickCreateAccount(): Promise<void> {
    await this.createAccountButton.click();
  }

  async getTotalBalance(): Promise<string> {
    const balanceElement = this.totalBalanceSummary.locator('.text-2xl');
    return (await balanceElement.textContent()) || '';
  }

  async getAvailableBalance(): Promise<string> {
    const balanceElement = this.availableBalanceSummary.locator('.text-2xl');
    return (await balanceElement.textContent()) || '';
  }

  async isAccountVisible(accountId: string): Promise<boolean> {
    const accountCard = await this.getAccountCard(accountId);
    return accountCard.isVisible();
  }

  async getAccountBalance(accountId: string): Promise<string> {
    const accountCard = await this.getAccountCard(accountId);
    const balanceElement = accountCard.locator('.text-xl');
    return (await balanceElement.textContent()) || '';
  }

  async getAccountStatus(accountId: string): Promise<string> {
    const accountCard = await this.getAccountCard(accountId);
    const statusBadge = accountCard.locator('[class*="badge"]');
    return (await statusBadge.textContent()) || '';
  }

  async expectAccountsToBeVisible(): Promise<void> {
    const count = await this.getAccountsCount();
    expect(count).toBeGreaterThan(0);
  }

  async expectNoAccountsFound(): Promise<void> {
    const emptyMessage = this.accountsList.locator('text=No accounts found');
    await expect(emptyMessage).toBeVisible();
  }

  async expectAccountInList(accountId: string): Promise<void> {
    const accountCard = await this.getAccountCard(accountId);
    await expect(accountCard).toBeVisible();
  }

  async expectAccountNotInList(accountId: string): Promise<void> {
    const accountCard = await this.getAccountCard(accountId);
    await expect(accountCard).not.toBeVisible();
  }
}
