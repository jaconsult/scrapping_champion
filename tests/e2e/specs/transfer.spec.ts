import { test, expect } from '../fixtures/test-fixtures';

test.describe('Transfer', () => {
  test.beforeEach(async ({ loginPage, testUser }) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
  });

  test('should display transfer form', async ({ transferPage }) => {
    await transferPage.goto();
    
    await expect(transferPage.fromAccountSelect).toBeVisible();
    await expect(transferPage.toAccountSelect).toBeVisible();
    await expect(transferPage.amountInput).toBeVisible();
    await expect(transferPage.submitButton).toBeVisible();
  });

  test('should display recent transfers', async ({ transferPage }) => {
    await transferPage.goto();
    
    await expect(transferPage.recentTransfers).toBeVisible();
  });

  test('should show transfer summary when accounts selected', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.selectFromAccount('acc-1');
    await transferPage.selectToAccount('acc-2');
    await transferPage.enterAmount(100);
    
    await transferPage.expectTransferSummaryVisible();
  });

  test('should complete transfer successfully', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.makeTransfer({
      fromAccountId: 'acc-1',
      toAccountId: 'acc-2',
      amount: 100,
      description: 'Test transfer',
    });
    
    await transferPage.expectTransferSuccess();
  });

  test('should show error for invalid amount', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.selectFromAccount('acc-1');
    await transferPage.selectToAccount('acc-2');
    await transferPage.enterAmount(0);
    await transferPage.submitTransfer();
    
    const errorMessage = transferPage.page.locator('.text-danger-500');
    await expect(errorMessage).toBeVisible();
  });

  test('should show error for missing accounts', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.enterAmount(100);
    await transferPage.submitTransfer();
    
    const errorMessages = transferPage.page.locator('.text-danger-500');
    await expect(errorMessages.first()).toBeVisible();
  });

  test('should show available balance for selected account', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.selectFromAccount('acc-1');
    
    const availableText = transferPage.page.locator('text=Available:');
    await expect(availableText).toBeVisible();
  });

  test('should filter destination accounts', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.selectFromAccount('acc-1');
    
    const toAccountOptions = transferPage.toAccountSelect.locator('option');
    const count = await toAccountOptions.count();
    
    expect(count).toBeGreaterThan(1);
  });

  test('should show loading state during transfer', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.fillTransferForm({
      fromAccountId: 'acc-1',
      toAccountId: 'acc-2',
      amount: 50,
    });
    
    await transferPage.submitButton.click();
    
    expect(await transferPage.isSubmitButtonLoading()).toBe(true);
  });

  test('should allow making another transfer after success', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.makeTransfer({
      fromAccountId: 'acc-1',
      toAccountId: 'acc-2',
      amount: 25,
    });
    
    await transferPage.expectTransferSuccess();
    await transferPage.makeAnotherTransfer();
    
    await expect(transferPage.fromAccountSelect).toBeVisible();
  });

  test('should show transfer summary details', async ({ transferPage }) => {
    await transferPage.goto();
    
    await transferPage.selectFromAccount('acc-1');
    await transferPage.selectToAccount('acc-2');
    await transferPage.enterAmount(100);
    
    const summary = await transferPage.getTransferSummaryDetails();
    
    expect(summary.from.length).toBeGreaterThan(0);
    expect(summary.to.length).toBeGreaterThan(0);
    expect(summary.fee).toContain('Free');
  });

  test('should preserve description in transfer', async ({ transferPage }) => {
    await transferPage.goto();
    
    const description = 'Monthly savings';
    
    await transferPage.fillTransferForm({
      fromAccountId: 'acc-1',
      toAccountId: 'acc-2',
      amount: 500,
      description,
    });
    
    await expect(transferPage.descriptionInput).toHaveValue(description);
  });
});
