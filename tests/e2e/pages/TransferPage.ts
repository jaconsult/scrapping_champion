import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface TransferData {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description?: string;
}

export class TransferPage extends BasePage {
  readonly pageTestId = 'transfer-page';
  readonly url = '/transfer';

  readonly fromAccountSelect: Locator;
  readonly toAccountSelect: Locator;
  readonly amountInput: Locator;
  readonly descriptionInput: Locator;
  readonly transferSummary: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  readonly successMessage: Locator;
  readonly recentTransfers: Locator;

  constructor(page: Page) {
    super(page);
    this.fromAccountSelect = page.getByTestId('from-account');
    this.toAccountSelect = page.getByTestId('to-account');
    this.amountInput = page.getByTestId('transfer-amount');
    this.descriptionInput = page.getByTestId('transfer-description');
    this.transferSummary = page.getByTestId('transfer-summary');
    this.submitButton = page.getByTestId('submit-transfer');
    this.errorMessage = page.getByTestId('transfer-error');
    this.successMessage = page.getByTestId('transfer-success');
    this.recentTransfers = page.getByTestId('recent-transfers');
  }

  async selectFromAccount(accountId: string): Promise<void> {
    await this.fromAccountSelect.selectOption(accountId);
  }

  async selectToAccount(accountId: string): Promise<void> {
    await this.toAccountSelect.selectOption(accountId);
  }

  async enterAmount(amount: number): Promise<void> {
    await this.amountInput.fill(amount.toString());
  }

  async enterDescription(description: string): Promise<void> {
    await this.descriptionInput.fill(description);
  }

  async fillTransferForm(data: TransferData): Promise<void> {
    await this.selectFromAccount(data.fromAccountId);
    await this.selectToAccount(data.toAccountId);
    await this.enterAmount(data.amount);
    if (data.description) {
      await this.enterDescription(data.description);
    }
  }

  async submitTransfer(): Promise<void> {
    await this.submitButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async makeTransfer(data: TransferData): Promise<void> {
    await this.fillTransferForm(data);
    await this.submitTransfer();
  }

  async isTransferSummaryVisible(): Promise<boolean> {
    return this.transferSummary.isVisible();
  }

  async hasError(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }

  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) || '';
  }

  async isTransferSuccessful(): Promise<boolean> {
    return this.successMessage.isVisible();
  }

  async isSubmitButtonEnabled(): Promise<boolean> {
    return this.submitButton.isEnabled();
  }

  async isSubmitButtonLoading(): Promise<boolean> {
    const text = await this.submitButton.textContent();
    return text?.includes('Processing') || false;
  }

  async getRecentTransfersCount(): Promise<number> {
    const transfers = this.recentTransfers.locator('.p-3');
    return transfers.count();
  }

  async makeAnotherTransfer(): Promise<void> {
    const newTransferButton = this.successMessage.locator('button:has-text("Make Another Transfer")');
    await newTransferButton.click();
    await this.page.waitForTimeout(300);
  }

  async getTransferSummaryDetails(): Promise<{ from: string; to: string; fee: string }> {
    const fromElement = this.transferSummary.locator('.font-medium').first();
    const toElement = this.transferSummary.locator('.font-medium').nth(1);
    const feeElement = this.transferSummary.locator('.font-medium').nth(2);
    
    return {
      from: (await fromElement.textContent()) || '',
      to: (await toElement.textContent()) || '',
      fee: (await feeElement.textContent()) || '',
    };
  }

  async expectTransferSuccess(): Promise<void> {
    await expect(this.successMessage).toBeVisible();
  }

  async expectTransferError(message: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(message);
  }

  async expectTransferSummaryVisible(): Promise<void> {
    await expect(this.transferSummary).toBeVisible();
  }
}
