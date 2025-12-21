import { test, expect } from '../fixtures/test-fixtures';

test.describe('Reports', () => {
  test.beforeEach(async ({ loginPage, testUser }) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
  });

  test('should display report generation form', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    await expect(reportsPage.reportTypeSelect).toBeVisible();
    await expect(reportsPage.reportFormatSelect).toBeVisible();
    await expect(reportsPage.dateFromInput).toBeVisible();
    await expect(reportsPage.dateToInput).toBeVisible();
    await expect(reportsPage.generateReportButton).toBeVisible();
  });

  test('should display quick report options', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    await expect(reportsPage.quickReportMonthly).toBeVisible();
    await expect(reportsPage.quickReportQuarterly).toBeVisible();
    await expect(reportsPage.quickReportYearly).toBeVisible();
  });

  test('should display generated reports list', async ({ reportsPage }) => {
    await reportsPage.goto();
    await reportsPage.expectGeneratedReportsVisible();
  });

  test('should select report type', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    await reportsPage.selectReportType('income');
    
    await expect(reportsPage.reportTypeSelect).toHaveValue('income');
  });

  test('should select report format', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    await reportsPage.selectReportFormat('csv');
    
    await expect(reportsPage.reportFormatSelect).toHaveValue('csv');
  });

  test('should set date range', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    await reportsPage.setDateFrom('2025-01-01');
    await reportsPage.setDateTo('2025-12-31');
    
    await expect(reportsPage.dateFromInput).toHaveValue('2025-01-01');
    await expect(reportsPage.dateToInput).toHaveValue('2025-12-31');
  });

  test('should select accounts for report', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    await reportsPage.selectAccount('acc-1');
    
    const checkbox = reportsPage.accountSelection.locator('input[value="acc-1"]');
    await expect(checkbox).toBeChecked();
  });

  test('should generate report successfully', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    const initialCount = await reportsPage.getGeneratedReportsCount();
    
    await reportsPage.generateReportWithConfig({
      type: 'spending',
      format: 'pdf',
      dateFrom: '2025-11-01',
      dateTo: '2025-11-30',
      accounts: ['acc-1'],
    });
    
    const finalCount = await reportsPage.getGeneratedReportsCount();
    expect(finalCount).toBe(initialCount + 1);
  });

  test('should show loading state during report generation', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    await reportsPage.fillReportForm({
      type: 'income',
      format: 'csv',
      dateFrom: '2025-01-01',
      dateTo: '2025-12-31',
      accounts: ['acc-1', 'acc-5'],
    });
    
    await reportsPage.generateReportButton.click();
    
    expect(await reportsPage.isGenerateButtonLoading()).toBe(true);
  });

  test('should delete report', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    const initialCount = await reportsPage.getGeneratedReportsCount();
    
    if (initialCount > 0) {
      await reportsPage.deleteReport('report-1');
      
      const finalCount = await reportsPage.getGeneratedReportsCount();
      expect(finalCount).toBe(initialCount - 1);
    }
  });

  test('should show download button for ready reports', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    const downloadButton = reportsPage.page.getByTestId('download-report-1');
    await expect(downloadButton).toBeVisible();
  });

  test('should validate required fields', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    await reportsPage.generateReportButton.click();
    
    const errorMessage = reportsPage.page.locator('.text-danger-500');
    await expect(errorMessage.first()).toBeVisible();
  });

  test('should support different report types', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    const reportTypes = ['spending', 'income', 'net_worth', 'tax', 'custom'];
    
    for (const type of reportTypes) {
      await reportsPage.selectReportType(type as any);
      await expect(reportsPage.reportTypeSelect).toHaveValue(type);
    }
  });

  test('should support different export formats', async ({ reportsPage }) => {
    await reportsPage.goto();
    
    const formats = ['pdf', 'csv', 'xlsx'];
    
    for (const format of formats) {
      await reportsPage.selectReportFormat(format as any);
      await expect(reportsPage.reportFormatSelect).toHaveValue(format);
    }
  });
});
