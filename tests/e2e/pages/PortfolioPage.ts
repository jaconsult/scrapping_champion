import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PortfolioPage extends BasePage {
  readonly pageTestId = 'portfolio-page';
  readonly url = '/portfolio';

  readonly totalValueCard: Locator;
  readonly totalReturnCard: Locator;
  readonly dayChangeCard: Locator;
  readonly totalCostCard: Locator;
  readonly refreshPricesButton: Locator;
  readonly allocationChart: Locator;
  readonly holdingsChart: Locator;
  readonly holdingsList: Locator;
  readonly viewListButton: Locator;
  readonly viewChartButton: Locator;

  constructor(page: Page) {
    super(page);
    this.totalValueCard = page.getByTestId('total-value-card');
    this.totalReturnCard = page.getByTestId('total-return-card');
    this.dayChangeCard = page.getByTestId('day-change-card');
    this.totalCostCard = page.getByTestId('total-cost-card');
    this.refreshPricesButton = page.getByTestId('refresh-prices');
    this.allocationChart = page.getByTestId('allocation-chart');
    this.holdingsChart = page.getByTestId('holdings-chart');
    this.holdingsList = page.getByTestId('holdings-list');
    this.viewListButton = page.getByTestId('view-list');
    this.viewChartButton = page.getByTestId('view-chart');
  }

  async getTotalValue(): Promise<string> {
    const valueElement = this.totalValueCard.locator('.text-2xl');
    return (await valueElement.textContent()) || '';
  }

  async getTotalReturn(): Promise<string> {
    const returnElement = this.totalReturnCard.locator('.text-2xl');
    return (await returnElement.textContent()) || '';
  }

  async getTotalReturnPercent(): Promise<string> {
    const percentElement = this.totalReturnCard.locator('.text-sm.font-medium');
    return (await percentElement.textContent()) || '';
  }

  async getDayChange(): Promise<string> {
    const changeElement = this.dayChangeCard.locator('.text-2xl');
    return (await changeElement.textContent()) || '';
  }

  async getDayChangePercent(): Promise<string> {
    const percentElement = this.dayChangeCard.locator('.text-sm.font-medium');
    return (await percentElement.textContent()) || '';
  }

  async getTotalCost(): Promise<string> {
    const costElement = this.totalCostCard.locator('.text-2xl');
    return (await costElement.textContent()) || '';
  }

  async refreshPrices(): Promise<void> {
    await this.refreshPricesButton.click();
    await this.page.waitForTimeout(1000);
  }

  async isRefreshButtonLoading(): Promise<boolean> {
    const spinner = this.refreshPricesButton.locator('.animate-spin');
    return spinner.isVisible();
  }

  async switchToListView(): Promise<void> {
    await this.viewListButton.click();
    await this.page.waitForTimeout(300);
  }

  async switchToChartView(): Promise<void> {
    await this.viewChartButton.click();
    await this.page.waitForTimeout(300);
  }

  async getHoldingsCount(): Promise<number> {
    const holdings = this.holdingsList.locator('[data-testid^="holding-"]');
    return holdings.count();
  }

  async getHoldingRow(symbol: string): Locator {
    return this.page.getByTestId(`holding-${symbol}`);
  }

  async getHoldingValue(symbol: string): Promise<string> {
    const row = await this.getHoldingRow(symbol);
    const valueCell = row.locator('.font-semibold').first();
    return (await valueCell.textContent()) || '';
  }

  async getHoldingQuantity(symbol: string): Promise<string> {
    const row = await this.getHoldingRow(symbol);
    const quantityCell = row.locator('.font-medium').first();
    return (await quantityCell.textContent()) || '';
  }

  async getHoldingReturn(symbol: string): Promise<string> {
    const row = await this.getHoldingRow(symbol);
    const returnCell = row.locator('[class*="text-success-"], [class*="text-danger-"]').first();
    return (await returnCell.textContent()) || '';
  }

  async isPositiveReturn(): Promise<boolean> {
    const positiveIndicator = this.totalReturnCard.locator('.text-success-600');
    return positiveIndicator.isVisible();
  }

  async isPositiveDayChange(): Promise<boolean> {
    const positiveIndicator = this.dayChangeCard.locator('.text-success-600');
    return positiveIndicator.isVisible();
  }

  async expectPortfolioMetricsVisible(): Promise<void> {
    await expect(this.totalValueCard).toBeVisible();
    await expect(this.totalReturnCard).toBeVisible();
    await expect(this.dayChangeCard).toBeVisible();
    await expect(this.totalCostCard).toBeVisible();
  }

  async expectChartsVisible(): Promise<void> {
    await expect(this.allocationChart).toBeVisible();
    await expect(this.holdingsChart).toBeVisible();
  }

  async expectHoldingsListVisible(): Promise<void> {
    await expect(this.holdingsList).toBeVisible();
  }

  async expectHoldingInList(symbol: string): Promise<void> {
    const row = await this.getHoldingRow(symbol);
    await expect(row).toBeVisible();
  }
}
