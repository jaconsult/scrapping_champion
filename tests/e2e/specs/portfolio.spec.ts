import { test, expect } from '../fixtures/test-fixtures';

test.describe('Portfolio', () => {
  test.beforeEach(async ({ loginPage, testUser }) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
  });

  test('should display portfolio metrics', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    await portfolioPage.expectPortfolioMetricsVisible();
  });

  test('should display total portfolio value', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    const totalValue = await portfolioPage.getTotalValue();
    expect(totalValue).toMatch(/\$[\d,]+\.\d{2}/);
  });

  test('should display total return with percentage', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    const totalReturn = await portfolioPage.getTotalReturn();
    expect(totalReturn).toMatch(/[-+]?\$[\d,]+\.\d{2}/);
    
    const returnPercent = await portfolioPage.getTotalReturnPercent();
    expect(returnPercent).toMatch(/[-+]?[\d.]+%/);
  });

  test('should display day change with percentage', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    const dayChange = await portfolioPage.getDayChange();
    expect(dayChange).toMatch(/[-+]?\$[\d,]+\.\d{2}/);
    
    const dayChangePercent = await portfolioPage.getDayChangePercent();
    expect(dayChangePercent).toMatch(/[-+]?[\d.]+%/);
  });

  test('should display total cost basis', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    const totalCost = await portfolioPage.getTotalCost();
    expect(totalCost).toMatch(/\$[\d,]+\.\d{2}/);
  });

  test('should display allocation and holdings charts', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    await portfolioPage.expectChartsVisible();
  });

  test('should display holdings list', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    await portfolioPage.expectHoldingsListVisible();
    
    const holdingsCount = await portfolioPage.getHoldingsCount();
    expect(holdingsCount).toBeGreaterThan(0);
  });

  test('should display individual holding details', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    await portfolioPage.expectHoldingInList('AAPL');
    
    const appleQuantity = await portfolioPage.getHoldingQuantity('AAPL');
    expect(parseInt(appleQuantity)).toBeGreaterThan(0);
  });

  test('should refresh prices', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    await portfolioPage.refreshPrices();
    
    expect(await portfolioPage.isRefreshButtonLoading()).toBe(false);
  });

  test('should show positive or negative return indicators', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    const isPositiveReturn = await portfolioPage.isPositiveReturn();
    const isPositiveDayChange = await portfolioPage.isPositiveDayChange();
    
    expect(typeof isPositiveReturn).toBe('boolean');
    expect(typeof isPositiveDayChange).toBe('boolean');
  });

  test('should switch between list and chart views', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    await portfolioPage.switchToChartView();
    await portfolioPage.switchToListView();
    
    await portfolioPage.expectHoldingsListVisible();
  });

  test('should display multiple holding types', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    await portfolioPage.expectHoldingInList('AAPL');
    await portfolioPage.expectHoldingInList('VOO');
    await portfolioPage.expectHoldingInList('BTC');
  });

  test('should show holding returns', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    const aaplReturn = await portfolioPage.getHoldingReturn('AAPL');
    expect(aaplReturn).toMatch(/[-+]?\$[\d,]+\.\d{2}/);
  });

  test('should display refresh button', async ({ portfolioPage }) => {
    await portfolioPage.goto();
    
    await expect(portfolioPage.refreshPricesButton).toBeVisible();
    await expect(portfolioPage.refreshPricesButton).toBeEnabled();
  });
});
