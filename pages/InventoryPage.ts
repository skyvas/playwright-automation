import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  readonly pageTitle: Locator;
  readonly sortSelect: Locator;
  readonly inventoryItems: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('[data-test="title"]');
    this.sortSelect = page.getByRole('combobox', { name: 'Sort products' });
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  async addItemToCartByName(productName: string): Promise<void> {
    const item = this.inventoryItems.filter({ hasText: productName });
    const addToCartButton = item.getByRole('button', { name: /add to cart/i });
    await addToCartButton.click();
  }

  async removeItemFromCartByName(productName: string): Promise<void> {
    const item = this.inventoryItems.filter({ hasText: productName });
    const removeButton = item.getByRole('button', { name: /remove/i });
    await removeButton.click();
  }

  async getCartBadgeCount(): Promise<number> {
    if (await this.cartBadge.isVisible()) {
      const text = await this.cartBadge.innerText();
      return parseInt(text, 10);
    }
    return 0;
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  async openFirstItem(): Promise<{ name: string; price: string }> {
    const firstItem = this.inventoryItems.first();
    const name = (await firstItem.locator('[data-test="inventory-item-name"]').innerText()).trim();
    const price = (await firstItem.locator('[data-test="inventory-item-price"]').innerText()).trim();
    await firstItem.getByRole('button', { name: `View details for ${name}` }).first().click();
    return { name, price };
  }
}
