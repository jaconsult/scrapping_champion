import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class AccountDetailPage extends BasePage {
  readonly pageTestId = 'account-detail-page';
  readonly url = '/accounts';

  readonly backButton: Locator;
  readonly accountInfoCard: Locator;
  readonly interestRateCard: Locator;
  readonly creditLimitCard: Locator;
  readonly accountOpenedCard: Locator;
  readonly transferButton: Locator;
  readonly viewTransactionsButton: Locator;
  readonly accountTransactions: Locator;
  readonly notFoundMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.backButton = page.getByTestId('back-button');
    this.accountInfoCard = page.getByTestId('account-info-card');
    this.interestRateCard = page.getByTestId('interest-rate-card');
    this.creditLimitCard = page.getByTestId('credit-limit-card');
    this.accountOpenedCard = page.getByTestId('account-opened-card');
    this.transferButton = page.getByTestId('transfer-button');
    this.viewTransactionsButton = page.getByTestId('view-transactions-button');
    this.accountTransactions = page.getByTestId('account-transactions');
    this.notFoundMessage = page.getByTestId('account-not-found');
  }

  async gotoAccount(accountId: string): Promise<void> {
    await this.page.goto(`/accounts/${accountId}`);
    await this.waitForLoad();
  }

  override async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  override getPageContainer(): Locator {
    return this.page.getByTestId(this.pageTestId);
  }

  async goBack(): Promise<void> {
    await this.backButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async getAccountBalance(): Promise<string> {
    const balanceElement = this.accountInfoCard.locator('.text-4xl');
    return (await balanceElement.textContent()) || '';
  }

  async getAvailableBalance(): Promise<string> {
    const availableElement = this.accountInfoCard.locator('.text-primary-200').nth(1);
    return (await availableElement.textContent()) || '';
  }

  async getAccountNumber(): Promise<string> {
    const infoItems = this.accountInfoCard.locator('.font-medium');
    return (await infoItems.first().textContent()) || '';
  }

  async getAccountType(): Promise<string> {
    const typeElement = this.accountInfoCard.locator('.font-medium').nth(2);
    return (await typeElement.textContent()) || '';
  }

  async getAccountStatus(): Promise<string> {
    const statusElement = this.accountInfoCard.locator('.font-medium').nth(3);
    return (await statusElement.textContent()) || '';
  }

  async hasInterestRate(): Promise<boolean> {
    return this.interestRateCard.isVisible();
  }

  async getInterestRate(): Promise<string> {
    const rateElement = this.interestRateCard.locator('.text-lg');
    return (await rateElement.textContent()) || '';
  }

  async hasCreditLimit(): Promise<boolean> {
    return this.creditLimitCard.isVisible();
  }

  async getCreditLimit(): Promise<string> {
    const limitElement = this.creditLimitCard.locator('.text-lg');
    return (await limitElement.textContent()) || '';
  }

  async goToTransfer(): Promise<void> {
    await this.transferButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async goToAllTransactions(): Promise<void> {
    await this.viewTransactionsButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async getTransactionsCount(): Promise<number> {
    const transactions = this.accountTransactions.locator('[data-testid^="txn-"]');
    return transactions.count();
  }

  async getTransactionAmount(txnId: string): Promise<string> {
    const txnRow = this.page.getByTestId(`txn-${txnId}`);
    const amountElement = txnRow.locator('.font-semibold').last();
    return (await amountElement.textContent()) || '';
  }

  async isAccountNotFound(): Promise<boolean> {
    return this.notFoundMessage.isVisible();
  }

  async expectAccountInfoToBeVisible(): Promise<void> {
    await expect(this.accountInfoCard).toBeVisible();
  }

  async expectTransactionsToBeVisible(): Promise<void> {
    await expect(this.accountTransactions).toBeVisible();
  }

  async expectAccountNotFound(): Promise<void> {
    await expect(this.notFoundMessage).toBeVisible();
  }
}
