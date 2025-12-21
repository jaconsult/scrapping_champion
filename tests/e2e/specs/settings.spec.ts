import { test, expect } from '../fixtures/test-fixtures';

test.describe('Settings', () => {
  test.beforeEach(async ({ loginPage, testUser }) => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
  });

  test.describe('Settings Navigation', () => {
    test('should display settings sidebar', async ({ settingsPage }) => {
      await settingsPage.goto();
      
      await expect(settingsPage.sidebar).toBeVisible();
      await expect(settingsPage.profileTab).toBeVisible();
      await expect(settingsPage.notificationsTab).toBeVisible();
      await expect(settingsPage.securityTab).toBeVisible();
      await expect(settingsPage.preferencesTab).toBeVisible();
    });

    test('should switch between tabs', async ({ settingsPage }) => {
      await settingsPage.goto();
      
      await settingsPage.switchTab('notifications');
      await settingsPage.expectNotificationSettingsVisible();
      
      await settingsPage.switchTab('security');
      await settingsPage.expectSecuritySettingsVisible();
      
      await settingsPage.switchTab('preferences');
      await settingsPage.expectPreferenceSettingsVisible();
      
      await settingsPage.switchTab('profile');
      await settingsPage.expectProfileSettingsVisible();
    });

    test('should highlight active tab', async ({ settingsPage }) => {
      await settingsPage.goto();
      
      expect(await settingsPage.isTabActive('profile')).toBe(true);
      
      await settingsPage.switchTab('security');
      expect(await settingsPage.isTabActive('security')).toBe(true);
      expect(await settingsPage.isTabActive('profile')).toBe(false);
    });
  });

  test.describe('Profile Settings', () => {
    test('should display profile form', async ({ settingsPage }) => {
      await settingsPage.goto();
      
      await expect(settingsPage.firstNameInput).toBeVisible();
      await expect(settingsPage.lastNameInput).toBeVisible();
      await expect(settingsPage.emailInput).toBeVisible();
      await expect(settingsPage.phoneInput).toBeVisible();
    });

    test('should have pre-filled user data', async ({ settingsPage, testUser }) => {
      await settingsPage.goto();
      
      await expect(settingsPage.firstNameInput).toHaveValue(testUser.firstName);
      await expect(settingsPage.lastNameInput).toHaveValue(testUser.lastName);
      await expect(settingsPage.emailInput).toHaveValue(testUser.email);
    });

    test('should update profile successfully', async ({ settingsPage }) => {
      await settingsPage.goto();
      
      await settingsPage.updateProfile({
        firstName: 'Updated',
        lastName: 'Name',
      });
      
      await settingsPage.expectProfileSaved();
    });

    test('should enable save button on form change', async ({ settingsPage }) => {
      await settingsPage.goto();
      
      expect(await settingsPage.isSaveButtonEnabled()).toBe(false);
      
      await settingsPage.updateFirstName('Changed');
      
      expect(await settingsPage.isSaveButtonEnabled()).toBe(true);
    });

    test('should display change avatar button', async ({ settingsPage }) => {
      await settingsPage.goto();
      
      await expect(settingsPage.changeAvatarButton).toBeVisible();
    });
  });

  test.describe('Notification Settings', () => {
    test('should display notification toggles', async ({ settingsPage }) => {
      await settingsPage.goto();
      await settingsPage.switchTab('notifications');
      
      const emailToggle = settingsPage.page.getByTestId('notification-email');
      const pushToggle = settingsPage.page.getByTestId('notification-push');
      const transactionToggle = settingsPage.page.getByTestId('notification-transactionAlerts');
      
      await expect(emailToggle).toBeVisible();
      await expect(pushToggle).toBeVisible();
      await expect(transactionToggle).toBeVisible();
    });

    test('should toggle notification settings', async ({ settingsPage }) => {
      await settingsPage.goto();
      await settingsPage.switchTab('notifications');
      
      await settingsPage.toggleNotification('marketingEmails');
    });
  });

  test.describe('Security Settings', () => {
    test('should display security options', async ({ settingsPage }) => {
      await settingsPage.goto();
      await settingsPage.switchTab('security');
      
      await expect(settingsPage.changePasswordButton).toBeVisible();
      await expect(settingsPage.toggle2FAButton).toBeVisible();
      await expect(settingsPage.viewSessionsButton).toBeVisible();
      await expect(settingsPage.deleteAccountButton).toBeVisible();
    });

    test('should display delete account warning', async ({ settingsPage }) => {
      await settingsPage.goto();
      await settingsPage.switchTab('security');
      
      const warningSection = settingsPage.page.locator('.border-danger-200');
      await expect(warningSection).toBeVisible();
    });
  });

  test.describe('Preferences Settings', () => {
    test('should display preference options', async ({ settingsPage }) => {
      await settingsPage.goto();
      await settingsPage.switchTab('preferences');
      
      await expect(settingsPage.currencySelect).toBeVisible();
      await expect(settingsPage.languageSelect).toBeVisible();
      await expect(settingsPage.timezoneSelect).toBeVisible();
    });

    test('should change currency', async ({ settingsPage }) => {
      await settingsPage.goto();
      await settingsPage.switchTab('preferences');
      
      await settingsPage.selectCurrency('EUR');
      
      await expect(settingsPage.currencySelect).toHaveValue('EUR');
    });

    test('should change language', async ({ settingsPage }) => {
      await settingsPage.goto();
      await settingsPage.switchTab('preferences');
      
      await settingsPage.selectLanguage('es');
      
      await expect(settingsPage.languageSelect).toHaveValue('es');
    });

    test('should change timezone', async ({ settingsPage }) => {
      await settingsPage.goto();
      await settingsPage.switchTab('preferences');
      
      await settingsPage.selectTimezone('America/Los_Angeles');
      
      await expect(settingsPage.timezoneSelect).toHaveValue('America/Los_Angeles');
    });
  });

  test.describe('Logout', () => {
    test('should logout from settings page', async ({ settingsPage }) => {
      await settingsPage.goto();
      
      await settingsPage.logout();
      
      await settingsPage.expectRedirectedToLogin();
    });
  });
});
