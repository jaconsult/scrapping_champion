import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegistrationData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export class RegisterPage extends BasePage {
  readonly pageTestId = 'register-page';
  readonly url = '/register';

  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly acceptTermsCheckbox: Locator;
  readonly registerButton: Locator;
  readonly loginLink: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('firstname-input');
    this.lastNameInput = page.getByTestId('lastname-input');
    this.emailInput = page.getByTestId('email-input');
    this.passwordInput = page.getByTestId('password-input');
    this.confirmPasswordInput = page.getByTestId('confirm-password-input');
    this.acceptTermsCheckbox = page.getByTestId('accept-terms');
    this.registerButton = page.getByTestId('register-button');
    this.loginLink = page.getByTestId('login-link');
    this.errorMessage = page.getByTestId('register-error');
  }

  override async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.firstNameInput.waitFor({ state: 'visible' });
  }

  override getPageContainer(): Locator {
    return this.page.locator('.min-h-screen');
  }

  async fillRegistrationForm(data: RegistrationData): Promise<void> {
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.emailInput.fill(data.email);
    await this.passwordInput.fill(data.password);
    await this.confirmPasswordInput.fill(data.confirmPassword);
    
    if (data.acceptTerms) {
      await this.acceptTermsCheckbox.check();
    }
  }

  async submitRegistration(): Promise<void> {
    await this.registerButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async register(data: RegistrationData): Promise<void> {
    await this.fillRegistrationForm(data);
    await this.submitRegistration();
  }

  async getErrorMessage(): Promise<string> {
    await this.errorMessage.waitFor({ state: 'visible' });
    return (await this.errorMessage.textContent()) || '';
  }

  async hasError(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }

  async goToLogin(): Promise<void> {
    await this.loginLink.click();
    await this.page.waitForLoadState('networkidle');
  }

  async isRegisterButtonEnabled(): Promise<boolean> {
    return this.registerButton.isEnabled();
  }

  async isRegisterButtonLoading(): Promise<boolean> {
    const text = await this.registerButton.textContent();
    return text?.includes('Creating') || false;
  }

  async expectSuccessfulRegistration(): Promise<void> {
    await expect(this.page).toHaveURL(/\/dashboard/);
  }

  async expectRegistrationError(message: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(message);
  }

  async expectValidationErrors(): Promise<void> {
    const formErrors = this.page.locator('.text-danger-500');
    await expect(formErrors.first()).toBeVisible();
  }
}
