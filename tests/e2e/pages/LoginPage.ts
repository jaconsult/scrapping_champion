import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly pageTestId = 'login-page';
  readonly url = '/login';

  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly forgotPasswordLink: Locator;
  readonly registerLink: Locator;
  readonly errorMessage: Locator;
  readonly togglePasswordButton: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId('email-input');
    this.passwordInput = page.getByTestId('password-input');
    this.loginButton = page.getByTestId('login-button');
    this.rememberMeCheckbox = page.getByTestId('remember-me');
    this.forgotPasswordLink = page.locator('a[href="/forgot-password"]');
    this.registerLink = page.getByTestId('register-link');
    this.errorMessage = page.getByTestId('login-error');
    this.togglePasswordButton = page.getByTestId('toggle-password');
  }

  override async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.emailInput.waitFor({ state: 'visible' });
  }

  override getPageContainer(): Locator {
    return this.page.locator('.min-h-screen');
  }

  async enterEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  async login(email: string, password: string): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.clickLogin();
    await this.page.waitForLoadState('networkidle');
  }

  async loginWithRememberMe(email: string, password: string): Promise<void> {
    await this.enterEmail(email);
    await this.enterPassword(password);
    await this.rememberMeCheckbox.check();
    await this.clickLogin();
    await this.page.waitForLoadState('networkidle');
  }

  async togglePasswordVisibility(): Promise<void> {
    await this.togglePasswordButton.click();
  }

  async isPasswordVisible(): Promise<boolean> {
    const type = await this.passwordInput.getAttribute('type');
    return type === 'text';
  }

  async getErrorMessage(): Promise<string> {
    await this.errorMessage.waitFor({ state: 'visible' });
    return (await this.errorMessage.textContent()) || '';
  }

  async hasError(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }

  async goToRegister(): Promise<void> {
    await this.registerLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  async goToForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  async isLoginButtonEnabled(): Promise<boolean> {
    return this.loginButton.isEnabled();
  }

  async isLoginButtonLoading(): Promise<boolean> {
    const text = await this.loginButton.textContent();
    return text?.includes('Signing in') || false;
  }

  async expectSuccessfulLogin(): Promise<void> {
    await expect(this.page).toHaveURL(/\/dashboard/);
  }

  async expectLoginError(message: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(message);
  }

  async expectValidationError(field: 'email' | 'password'): Promise<void> {
    const errorSelector = this.page.getByTestId(`${field}-error`);
    await expect(errorSelector).toBeVisible();
  }
}
