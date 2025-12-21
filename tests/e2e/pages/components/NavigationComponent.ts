import { type Page, type Locator, expect } from '@playwright/test';

export class NavigationComponent {
  readonly page: Page;
  readonly sidebar: Locator;
  readonly sidebarBackdrop: Locator;
  readonly openSidebarButton: Locator;
  readonly closeSidebarButton: Locator;
  readonly sidebarNav: Locator;
  readonly logoutButton: Locator;
  readonly notificationsButton: Locator;
  readonly userMenuButton: Locator;
  readonly userMenuDropdown: Locator;

  readonly dashboardLink: Locator;
  readonly accountsLink: Locator;
  readonly transactionsLink: Locator;
  readonly transferLink: Locator;
  readonly portfolioLink: Locator;
  readonly reportsLink: Locator;
  readonly settingsLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebar = page.getByTestId('sidebar');
    this.sidebarBackdrop = page.getByTestId('sidebar-backdrop');
    this.openSidebarButton = page.getByTestId('open-sidebar');
    this.closeSidebarButton = page.getByTestId('close-sidebar');
    this.sidebarNav = page.getByTestId('sidebar-nav');
    this.logoutButton = page.getByTestId('logout-button');
    this.notificationsButton = page.getByTestId('notifications-button');
    this.userMenuButton = page.getByTestId('user-menu-button');
    this.userMenuDropdown = page.getByTestId('user-menu-dropdown');

    this.dashboardLink = page.getByTestId('nav-dashboard');
    this.accountsLink = page.getByTestId('nav-accounts');
    this.transactionsLink = page.getByTestId('nav-transactions');
    this.transferLink = page.getByTestId('nav-transfer');
    this.portfolioLink = page.getByTestId('nav-portfolio');
    this.reportsLink = page.getByTestId('nav-reports');
    this.settingsLink = page.getByTestId('nav-settings');
  }

  async openSidebar(): Promise<void> {
    if (await this.openSidebarButton.isVisible()) {
      await this.openSidebarButton.click();
      await this.sidebar.waitFor({ state: 'visible' });
    }
  }

  async closeSidebar(): Promise<void> {
    if (await this.closeSidebarButton.isVisible()) {
      await this.closeSidebarButton.click();
    }
  }

  async isSidebarVisible(): Promise<boolean> {
    return this.sidebar.isVisible();
  }

  async navigateTo(destination: 'dashboard' | 'accounts' | 'transactions' | 'transfer' | 'portfolio' | 'reports' | 'settings'): Promise<void> {
    await this.openSidebar();
    
    const links: Record<string, Locator> = {
      dashboard: this.dashboardLink,
      accounts: this.accountsLink,
      transactions: this.transactionsLink,
      transfer: this.transferLink,
      portfolio: this.portfolioLink,
      reports: this.reportsLink,
      settings: this.settingsLink,
    };

    await links[destination].click();
    await this.page.waitForLoadState('networkidle');
  }

  async goToDashboard(): Promise<void> {
    await this.navigateTo('dashboard');
  }

  async goToAccounts(): Promise<void> {
    await this.navigateTo('accounts');
  }

  async goToTransactions(): Promise<void> {
    await this.navigateTo('transactions');
  }

  async goToTransfer(): Promise<void> {
    await this.navigateTo('transfer');
  }

  async goToPortfolio(): Promise<void> {
    await this.navigateTo('portfolio');
  }

  async goToReports(): Promise<void> {
    await this.navigateTo('reports');
  }

  async goToSettings(): Promise<void> {
    await this.navigateTo('settings');
  }

  async logout(): Promise<void> {
    await this.openSidebar();
    await this.logoutButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async openUserMenu(): Promise<void> {
    await this.userMenuButton.click();
    await this.userMenuDropdown.waitFor({ state: 'visible' });
  }

  async closeUserMenu(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }

  async clickNotifications(): Promise<void> {
    await this.notificationsButton.click();
  }

  async isActiveNavItem(navItem: string): Promise<boolean> {
    const link = this.page.getByTestId(`nav-${navItem}`);
    const className = await link.getAttribute('class');
    return className?.includes('bg-primary-50') || false;
  }

  async getUserDisplayName(): Promise<string> {
    return (await this.userMenuButton.textContent()) || '';
  }

  async expectOnPage(pageName: string): Promise<void> {
    const patterns: Record<string, RegExp> = {
      dashboard: /\/dashboard/,
      accounts: /\/accounts/,
      transactions: /\/transactions/,
      transfer: /\/transfer/,
      portfolio: /\/portfolio/,
      reports: /\/reports/,
      settings: /\/settings/,
      login: /\/login/,
    };
    await expect(this.page).toHaveURL(patterns[pageName]);
  }

  async expectLoggedOut(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
  }
}
