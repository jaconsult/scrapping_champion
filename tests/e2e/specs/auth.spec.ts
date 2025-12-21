import { test, expect, testUsers } from '../fixtures/test-fixtures';

test.describe('Authentication', () => {
  test.describe('Login', () => {
    test('should display login page correctly', async ({ loginPage }) => {
      await loginPage.goto();
      
      await expect(loginPage.emailInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
      await expect(loginPage.registerLink).toBeVisible();
    });

    test('should login successfully with valid credentials', async ({ loginPage, testUser }) => {
      await loginPage.goto();
      await loginPage.login(testUser.email, testUser.password);
      
      await loginPage.expectSuccessfulLogin();
    });

    test('should show error for invalid email', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.login('invalid@example.com', 'password123');
      
      await loginPage.expectLoginError('Invalid email or password');
    });

    test('should show error for invalid password', async ({ loginPage, testUser }) => {
      await loginPage.goto();
      await loginPage.login(testUser.email, 'wrongpassword');
      
      await loginPage.expectLoginError('Invalid email or password');
    });

    test('should show validation error for empty email', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.enterPassword('password123');
      await loginPage.clickLogin();
      
      await loginPage.expectValidationError('email');
    });

    test('should show validation error for short password', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.enterEmail('test@example.com');
      await loginPage.enterPassword('12345');
      await loginPage.clickLogin();
      
      await loginPage.expectValidationError('password');
    });

    test('should toggle password visibility', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.enterPassword('testpassword');
      
      expect(await loginPage.isPasswordVisible()).toBe(false);
      
      await loginPage.togglePasswordVisibility();
      expect(await loginPage.isPasswordVisible()).toBe(true);
      
      await loginPage.togglePasswordVisibility();
      expect(await loginPage.isPasswordVisible()).toBe(false);
    });

    test('should navigate to registration page', async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.goToRegister();
      
      await expect(page).toHaveURL(/\/register/);
    });

    test('should show loading state during login', async ({ loginPage, testUser }) => {
      await loginPage.goto();
      await loginPage.enterEmail(testUser.email);
      await loginPage.enterPassword(testUser.password);
      await loginPage.clickLogin();
      
      expect(await loginPage.isLoginButtonLoading()).toBe(true);
    });
  });

  test.describe('Registration', () => {
    test('should display registration page correctly', async ({ registerPage }) => {
      await registerPage.goto();
      
      await expect(registerPage.firstNameInput).toBeVisible();
      await expect(registerPage.lastNameInput).toBeVisible();
      await expect(registerPage.emailInput).toBeVisible();
      await expect(registerPage.passwordInput).toBeVisible();
      await expect(registerPage.confirmPasswordInput).toBeVisible();
      await expect(registerPage.acceptTermsCheckbox).toBeVisible();
      await expect(registerPage.registerButton).toBeVisible();
    });

    test('should register successfully with valid data', async ({ registerPage }) => {
      const uniqueEmail = `testuser+${Date.now()}@example.com`;
      
      await registerPage.goto();
      await registerPage.register({
        firstName: 'Test',
        lastName: 'User',
        email: uniqueEmail,
        password: 'Password123',
        confirmPassword: 'Password123',
        acceptTerms: true,
      });
      
      await registerPage.expectSuccessfulRegistration();
    });

    test('should show error for existing email', async ({ registerPage }) => {
      await registerPage.goto();
      await registerPage.register({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: 'Password123',
        confirmPassword: 'Password123',
        acceptTerms: true,
      });
      
      await registerPage.expectRegistrationError('already exists');
    });

    test('should show validation errors for empty form', async ({ registerPage }) => {
      await registerPage.goto();
      await registerPage.submitRegistration();
      
      await registerPage.expectValidationErrors();
    });

    test('should show error for password mismatch', async ({ registerPage }) => {
      await registerPage.goto();
      await registerPage.fillRegistrationForm({
        firstName: 'Test',
        lastName: 'User',
        email: `test+${Date.now()}@example.com`,
        password: 'Password123',
        confirmPassword: 'DifferentPassword123',
        acceptTerms: true,
      });
      await registerPage.submitRegistration();
      
      const errorMessage = registerPage.page.locator('text=Passwords do not match');
      await expect(errorMessage).toBeVisible();
    });

    test('should show error for weak password', async ({ registerPage }) => {
      await registerPage.goto();
      await registerPage.fillRegistrationForm({
        firstName: 'Test',
        lastName: 'User',
        email: `test+${Date.now()}@example.com`,
        password: 'weak',
        confirmPassword: 'weak',
        acceptTerms: true,
      });
      await registerPage.submitRegistration();
      
      await registerPage.expectValidationErrors();
    });

    test('should navigate to login page', async ({ registerPage, page }) => {
      await registerPage.goto();
      await registerPage.goToLogin();
      
      await expect(page).toHaveURL(/\/login/);
    });
  });

  test.describe('Logout', () => {
    test('should logout successfully', async ({ authenticatedPage, navigation }) => {
      await navigation.logout();
      await navigation.expectLoggedOut();
    });

    test('should redirect to login when not authenticated', async ({ page }) => {
      await page.goto('/dashboard');
      await expect(page).toHaveURL(/\/login/);
    });
  });
});
