import { test, expect } from '../fixtures/test-fixtures';

test.describe('Navigation', () => {
  test.beforeEach(async ({ loginPage, testUser }) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
  });

  test('should navigate to dashboard', async ({ navigation }) => {
    await navigation.goToDashboard();
    await navigation.expectOnPage('dashboard');
  });

  test('should navigate to accounts', async ({ navigation }) => {
    await navigation.goToAccounts();
    await navigation.expectOnPage('accounts');
  });

  test('should navigate to transactions', async ({ navigation }) => {
    await navigation.goToTransactions();
    await navigation.expectOnPage('transactions');
  });

  test('should navigate to transfer', async ({ navigation }) => {
    await navigation.goToTransfer();
    await navigation.expectOnPage('transfer');
  });

  test('should navigate to portfolio', async ({ navigation }) => {
    await navigation.goToPortfolio();
    await navigation.expectOnPage('portfolio');
  });

  test('should navigate to reports', async ({ navigation }) => {
    await navigation.goToReports();
    await navigation.expectOnPage('reports');
  });

  test('should navigate to settings', async ({ navigation }) => {
    await navigation.goToSettings();
    await navigation.expectOnPage('settings');
  });

  test('should highlight active navigation item', async ({ navigation }) => {
    await navigation.goToAccounts();
    
    expect(await navigation.isActiveNavItem('accounts')).toBe(true);
    expect(await navigation.isActiveNavItem('dashboard')).toBe(false);
  });

  test('should display user name in header', async ({ navigation, testUser }) => {
    await navigation.goToDashboard();
    
    const displayName = await navigation.getUserDisplayName();
    expect(displayName).toContain(testUser.firstName);
  });

  test('should open user menu', async ({ navigation }) => {
    await navigation.goToDashboard();
    await navigation.openUserMenu();
    
    await expect(navigation.userMenuDropdown).toBeVisible();
  });

  test('should logout via navigation', async ({ navigation }) => {
    await navigation.goToDashboard();
    await navigation.logout();
    
    await navigation.expectLoggedOut();
  });

  test('should display notifications button', async ({ navigation }) => {
    await navigation.goToDashboard();
    
    await expect(navigation.notificationsButton).toBeVisible();
  });

  test.describe('Mobile Navigation', () => {
    test.use({ viewport: { width: 375, height: 667 } });

    test('should show mobile menu button', async ({ navigation }) => {
      await navigation.page.goto('/dashboard');
      await navigation.page.waitForLoadState('networkidle');
      
      await expect(navigation.openSidebarButton).toBeVisible();
    });

    test('should open sidebar on mobile', async ({ navigation }) => {
      await navigation.page.goto('/dashboard');
      await navigation.page.waitForLoadState('networkidle');
      
      await navigation.openSidebar();
      
      expect(await navigation.isSidebarVisible()).toBe(true);
    });

    test('should close sidebar on mobile', async ({ navigation }) => {
      await navigation.page.goto('/dashboard');
      await navigation.page.waitForLoadState('networkidle');
      
      await navigation.openSidebar();
      await navigation.closeSidebar();
      
      await navigation.page.waitForTimeout(500);
    });

    test('should navigate on mobile', async ({ navigation }) => {
      await navigation.page.goto('/dashboard');
      await navigation.page.waitForLoadState('networkidle');
      
      await navigation.goToAccounts();
      await navigation.expectOnPage('accounts');
    });
  });
});
