import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export type ReportType = 'spending' | 'income' | 'net_worth' | 'tax' | 'custom';
export type ReportFormat = 'pdf' | 'csv' | 'xlsx';

export interface ReportConfig {
  type: ReportType;
  dateFrom: string;
  dateTo: string;
  accounts: string[];
  format: ReportFormat;
}

export class ReportsPage extends BasePage {
  readonly pageTestId = 'reports-page';
  readonly url = '/reports';

  readonly reportTypeSelect: Locator;
  readonly reportFormatSelect: Locator;
  readonly dateFromInput: Locator;
  readonly dateToInput: Locator;
  readonly accountSelection: Locator;
  readonly generateReportButton: Locator;
  readonly generatedReports: Locator;
  readonly quickReportMonthly: Locator;
  readonly quickReportQuarterly: Locator;
  readonly quickReportYearly: Locator;

  constructor(page: Page) {
    super(page);
    this.reportTypeSelect = page.getByTestId('report-type');
    this.reportFormatSelect = page.getByTestId('report-format');
    this.dateFromInput = page.getByTestId('date-from');
    this.dateToInput = page.getByTestId('date-to');
    this.accountSelection = page.getByTestId('account-selection');
    this.generateReportButton = page.getByTestId('generate-report');
    this.generatedReports = page.getByTestId('generated-reports');
    this.quickReportMonthly = page.getByTestId('quick-report-monthly');
    this.quickReportQuarterly = page.getByTestId('quick-report-quarterly');
    this.quickReportYearly = page.getByTestId('quick-report-yearly');
  }

  async selectReportType(type: ReportType): Promise<void> {
    await this.reportTypeSelect.selectOption(type);
  }

  async selectReportFormat(format: ReportFormat): Promise<void> {
    await this.reportFormatSelect.selectOption(format);
  }

  async setDateFrom(date: string): Promise<void> {
    await this.dateFromInput.fill(date);
  }

  async setDateTo(date: string): Promise<void> {
    await this.dateToInput.fill(date);
  }

  async selectAccount(accountId: string): Promise<void> {
    const checkbox = this.accountSelection.locator(`input[value="${accountId}"]`);
    await checkbox.check();
  }

  async selectAccounts(accountIds: string[]): Promise<void> {
    for (const id of accountIds) {
      await this.selectAccount(id);
    }
  }

  async deselectAccount(accountId: string): Promise<void> {
    const checkbox = this.accountSelection.locator(`input[value="${accountId}"]`);
    await checkbox.uncheck();
  }

  async fillReportForm(config: ReportConfig): Promise<void> {
    await this.selectReportType(config.type);
    await this.selectReportFormat(config.format);
    await this.setDateFrom(config.dateFrom);
    await this.setDateTo(config.dateTo);
    await this.selectAccounts(config.accounts);
  }

  async generateReport(): Promise<void> {
    await this.generateReportButton.click();
    await this.page.waitForTimeout(2500);
  }

  async generateReportWithConfig(config: ReportConfig): Promise<void> {
    await this.fillReportForm(config);
    await this.generateReport();
  }

  async isGenerateButtonEnabled(): Promise<boolean> {
    return this.generateReportButton.isEnabled();
  }

  async isGenerateButtonLoading(): Promise<boolean> {
    const text = await this.generateReportButton.textContent();
    return text?.includes('Generating') || false;
  }

  async clickQuickReportMonthly(): Promise<void> {
    await this.quickReportMonthly.click();
  }

  async clickQuickReportQuarterly(): Promise<void> {
    await this.quickReportQuarterly.click();
  }

  async clickQuickReportYearly(): Promise<void> {
    await this.quickReportYearly.click();
  }

  async getGeneratedReportsCount(): Promise<number> {
    const reports = this.generatedReports.locator('[data-testid^="report-"]');
    return reports.count();
  }

  async downloadReport(reportId: string): Promise<void> {
    await this.page.getByTestId(`download-${reportId}`).click();
  }

  async deleteReport(reportId: string): Promise<void> {
    await this.page.getByTestId(`delete-${reportId}`).click();
    await this.page.waitForTimeout(300);
  }

  async getReportStatus(reportId: string): Promise<string> {
    const reportRow = this.page.getByTestId(`report-${reportId}`);
    const statusElement = reportRow.locator('.capitalize');
    return (await statusElement.textContent()) || '';
  }

  async isReportReady(reportId: string): Promise<boolean> {
    const status = await this.getReportStatus(reportId);
    return status.toLowerCase() === 'ready';
  }

  async expectReportGenerated(): Promise<void> {
    const count = await this.getGeneratedReportsCount();
    expect(count).toBeGreaterThan(0);
  }

  async expectGeneratedReportsVisible(): Promise<void> {
    await expect(this.generatedReports).toBeVisible();
  }

  async expectReportInList(reportId: string): Promise<void> {
    const report = this.page.getByTestId(`report-${reportId}`);
    await expect(report).toBeVisible();
  }
}
