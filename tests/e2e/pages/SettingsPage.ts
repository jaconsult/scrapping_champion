import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export type SettingsTab = 'profile' | 'notifications' | 'security' | 'preferences' | 'billing' | 'help';

export class SettingsPage extends BasePage {
  readonly pageTestId = 'settings-page';
  readonly url = '/settings';

  readonly sidebar: Locator;
  readonly profileTab: Locator;
  readonly notificationsTab: Locator;
  readonly securityTab: Locator;
  readonly preferencesTab: Locator;
  readonly billingTab: Locator;
  readonly helpTab: Locator;
  readonly logoutButton: Locator;

  readonly profileSettings: Locator;
  readonly notificationSettings: Locator;
  readonly securitySettings: Locator;
  readonly preferenceSettings: Locator;

  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly saveProfileButton: Locator;
  readonly changeAvatarButton: Locator;

  readonly changePasswordButton: Locator;
  readonly toggle2FAButton: Locator;
  readonly viewSessionsButton: Locator;
  readonly deleteAccountButton: Locator;

  readonly currencySelect: Locator;
  readonly languageSelect: Locator;
  readonly timezoneSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = page.getByTestId('settings-sidebar');
    this.profileTab = page.getByTestId('tab-profile');
    this.notificationsTab = page.getByTestId('tab-notifications');
    this.securityTab = page.getByTestId('tab-security');
    this.preferencesTab = page.getByTestId('tab-preferences');
    this.billingTab = page.getByTestId('tab-billing');
    this.helpTab = page.getByTestId('tab-help');
    this.logoutButton = page.getByTestId('logout-button');

    this.profileSettings = page.getByTestId('profile-settings');
    this.notificationSettings = page.getByTestId('notification-settings');
    this.securitySettings = page.getByTestId('security-settings');
    this.preferenceSettings = page.getByTestId('preference-settings');

    this.firstNameInput = page.getByTestId('firstname-input');
    this.lastNameInput = page.getByTestId('lastname-input');
    this.emailInput = page.getByTestId('email-input');
    this.phoneInput = page.getByTestId('phone-input');
    this.saveProfileButton = page.getByTestId('save-profile');
    this.changeAvatarButton = page.getByTestId('change-avatar');

    this.changePasswordButton = page.getByTestId('change-password');
    this.toggle2FAButton = page.getByTestId('toggle-2fa');
    this.viewSessionsButton = page.getByTestId('view-sessions');
    this.deleteAccountButton = page.getByTestId('delete-account');

    this.currencySelect = page.getByTestId('currency-select');
    this.languageSelect = page.getByTestId('language-select');
    this.timezoneSelect = page.getByTestId('timezone-select');
  }

  async switchTab(tab: SettingsTab): Promise<void> {
    await this.page.getByTestId(`tab-${tab}`).click();
    await this.page.waitForTimeout(300);
  }

  async isTabActive(tab: SettingsTab): Promise<boolean> {
    const tabElement = this.page.getByTestId(`tab-${tab}`);
    const className = await tabElement.getAttribute('class');
    return className?.includes('bg-primary-50') || false;
  }

  async updateFirstName(firstName: string): Promise<void> {
    await this.firstNameInput.clear();
    await this.firstNameInput.fill(firstName);
  }

  async updateLastName(lastName: string): Promise<void> {
    await this.lastNameInput.clear();
    await this.lastNameInput.fill(lastName);
  }

  async updateEmail(email: string): Promise<void> {
    await this.emailInput.clear();
    await this.emailInput.fill(email);
  }

  async updatePhone(phone: string): Promise<void> {
    await this.phoneInput.clear();
    await this.phoneInput.fill(phone);
  }

  async saveProfile(): Promise<void> {
    await this.saveProfileButton.click();
    await this.page.waitForTimeout(500);
  }

  async updateProfile(data: { firstName?: string; lastName?: string; email?: string; phone?: string }): Promise<void> {
    if (data.firstName) await this.updateFirstName(data.firstName);
    if (data.lastName) await this.updateLastName(data.lastName);
    if (data.email) await this.updateEmail(data.email);
    if (data.phone) await this.updatePhone(data.phone);
    await this.saveProfile();
  }

  async toggleNotification(notificationId: string): Promise<void> {
    const toggle = this.page.getByTestId(`notification-${notificationId}`).locator('input[type="checkbox"]');
    await toggle.click();
  }

  async isNotificationEnabled(notificationId: string): Promise<boolean> {
    const toggle = this.page.getByTestId(`notification-${notificationId}`).locator('input[type="checkbox"]');
    return toggle.isChecked();
  }

  async clickChangePassword(): Promise<void> {
    await this.changePasswordButton.click();
  }

  async clickToggle2FA(): Promise<void> {
    await this.toggle2FAButton.click();
  }

  async clickViewSessions(): Promise<void> {
    await this.viewSessionsButton.click();
  }

  async clickDeleteAccount(): Promise<void> {
    await this.deleteAccountButton.click();
  }

  async selectCurrency(currency: string): Promise<void> {
    await this.currencySelect.selectOption(currency);
  }

  async selectLanguage(language: string): Promise<void> {
    await this.languageSelect.selectOption(language);
  }

  async selectTimezone(timezone: string): Promise<void> {
    await this.timezoneSelect.selectOption(timezone);
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async isSaveButtonEnabled(): Promise<boolean> {
    return this.saveProfileButton.isEnabled();
  }

  async expectProfileSettingsVisible(): Promise<void> {
    await expect(this.profileSettings).toBeVisible();
  }

  async expectNotificationSettingsVisible(): Promise<void> {
    await expect(this.notificationSettings).toBeVisible();
  }

  async expectSecuritySettingsVisible(): Promise<void> {
    await expect(this.securitySettings).toBeVisible();
  }

  async expectPreferenceSettingsVisible(): Promise<void> {
    await expect(this.preferenceSettings).toBeVisible();
  }

  async expectProfileSaved(): Promise<void> {
    const successMessage = this.page.locator('text=Profile updated successfully');
    await expect(successMessage).toBeVisible();
  }

  async expectRedirectedToLogin(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
  }
}
