import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly pageTitle: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.getByText('Your Cart', { exact: true });
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
  }

  getItemByName(productName: string): Locator {
    return this.cartItems.filter({ hasText: productName });
  }

  getItemQuantity(productName: string): Locator {
    return this.getItemByName(productName).locator('[data-test="item-quantity"]');
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
