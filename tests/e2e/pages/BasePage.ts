import { type Page, type Locator, expect } from '@playwright/test';

export abstract class BasePage {
  readonly page: Page;
  abstract readonly pageTestId: string;
  abstract readonly url: string;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(): Promise<void> {
    await this.page.goto(this.url);
    await this.waitForLoad();
  }

  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.getPageContainer().waitFor({ state: 'visible' });
  }

  getPageContainer(): Locator {
    return this.page.getByTestId(this.pageTestId);
  }

  async isLoaded(): Promise<boolean> {
    try {
      await this.getPageContainer().waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async getPageTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async waitForNavigation(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }

  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  async waitForElement(testId: string, timeout: number = 10000): Promise<Locator> {
    const element = this.page.getByTestId(testId);
    await element.waitFor({ state: 'visible', timeout });
    return element;
  }

  async clickElement(testId: string): Promise<void> {
    await this.page.getByTestId(testId).click();
  }

  async fillInput(testId: string, value: string): Promise<void> {
    const input = this.page.getByTestId(testId);
    await input.clear();
    await input.fill(value);
  }

  async selectOption(testId: string, value: string): Promise<void> {
    await this.page.getByTestId(testId).selectOption(value);
  }

  async getText(testId: string): Promise<string> {
    return (await this.page.getByTestId(testId).textContent()) || '';
  }

  async isElementVisible(testId: string): Promise<boolean> {
    return this.page.getByTestId(testId).isVisible();
  }

  async isElementEnabled(testId: string): Promise<boolean> {
    return this.page.getByTestId(testId).isEnabled();
  }

  async waitForElementToDisappear(testId: string, timeout: number = 10000): Promise<void> {
    await this.page.getByTestId(testId).waitFor({ state: 'hidden', timeout });
  }

  async expectElementToBeVisible(testId: string): Promise<void> {
    await expect(this.page.getByTestId(testId)).toBeVisible();
  }

  async expectElementToContainText(testId: string, text: string): Promise<void> {
    await expect(this.page.getByTestId(testId)).toContainText(text);
  }

  async expectElementToHaveValue(testId: string, value: string): Promise<void> {
    await expect(this.page.getByTestId(testId)).toHaveValue(value);
  }

  async expectUrl(url: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(url);
  }

  async expectTitle(title: string | RegExp): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }
}
