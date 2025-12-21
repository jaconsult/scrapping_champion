import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { DashboardPage } from '../pages/DashboardPage';
import { AccountsPage } from '../pages/AccountsPage';
import { AccountDetailPage } from '../pages/AccountDetailPage';
import { TransactionsPage } from '../pages/TransactionsPage';
import { TransferPage } from '../pages/TransferPage';
import { PortfolioPage } from '../pages/PortfolioPage';
import { ReportsPage } from '../pages/ReportsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { NavigationComponent } from '../pages/components/NavigationComponent';

export interface TestUser {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export const testUsers: Record<string, TestUser> = {
  default: {
    email: 'test@finvault.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User',
  },
  johnDoe: {
    email: 'john.doe@example.com',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe',
  },
  newUser: {
    email: `newuser+${Date.now()}@example.com`,
    password: 'Password123',
    firstName: 'New',
    lastName: 'User',
  },
};

type PageFixtures = {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  dashboardPage: DashboardPage;
  accountsPage: AccountsPage;
  accountDetailPage: AccountDetailPage;
  transactionsPage: TransactionsPage;
  transferPage: TransferPage;
  portfolioPage: PortfolioPage;
  reportsPage: ReportsPage;
  settingsPage: SettingsPage;
  navigation: NavigationComponent;
  testUser: TestUser;
};

type AuthFixtures = {
  authenticatedPage: DashboardPage;
};

export const test = base.extend<PageFixtures & AuthFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  registerPage: async ({ page }, use) => {
    const registerPage = new RegisterPage(page);
    await use(registerPage);
  },

  dashboardPage: async ({ page }, use) => {
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },

  accountsPage: async ({ page }, use) => {
    const accountsPage = new AccountsPage(page);
    await use(accountsPage);
  },

  accountDetailPage: async ({ page }, use) => {
    const accountDetailPage = new AccountDetailPage(page);
    await use(accountDetailPage);
  },

  transactionsPage: async ({ page }, use) => {
    const transactionsPage = new TransactionsPage(page);
    await use(transactionsPage);
  },

  transferPage: async ({ page }, use) => {
    const transferPage = new TransferPage(page);
    await use(transferPage);
  },

  portfolioPage: async ({ page }, use) => {
    const portfolioPage = new PortfolioPage(page);
    await use(portfolioPage);
  },

  reportsPage: async ({ page }, use) => {
    const reportsPage = new ReportsPage(page);
    await use(reportsPage);
  },

  settingsPage: async ({ page }, use) => {
    const settingsPage = new SettingsPage(page);
    await use(settingsPage);
  },

  navigation: async ({ page }, use) => {
    const navigation = new NavigationComponent(page);
    await use(navigation);
  },

  testUser: async ({}, use) => {
    await use(testUsers.default);
  },

  authenticatedPage: async ({ page, loginPage, testUser }, use) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.waitForLoad();
    await use(dashboardPage);
  },
});

export { expect };
