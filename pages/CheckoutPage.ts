import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage extends BasePage {
  // Step 1: Your Information
  readonly infoHeading: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;

  // Step 2: Overview
  readonly overviewHeading: Locator;
  readonly overviewItems: Locator;
  readonly paymentInfoLabel: Locator;
  readonly paymentInfoValue: Locator;
  readonly shippingInfoLabel: Locator;
  readonly shippingInfoValue: Locator;
  readonly itemTotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  // Step 3: Complete
  readonly completeHeader: Locator;
  readonly confirmationHeading: Locator;
  readonly confirmationMessage: Locator;
  readonly backHomeButton: Locator;
  readonly generatePdfOrderButton: Locator;
  readonly emptyCartButton: Locator;

  constructor(page: Page) {
    super(page);
    this.infoHeading = page.getByText('Checkout: Your Information', { exact: true });
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });

    this.overviewHeading = page.getByText('Checkout: Overview', { exact: true });
    this.overviewItems = page.locator('[data-test="inventory-item"]');
    this.paymentInfoLabel = page.getByText('Payment Information:', { exact: true });
    this.paymentInfoValue = page.locator('[data-test="payment-info-value"]');
    this.shippingInfoLabel = page.getByText('Shipping Information:', { exact: true });
    this.shippingInfoValue = page.locator('[data-test="shipping-info-value"]');
    this.itemTotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
    this.finishButton = page.getByRole('button', { name: 'Finish' });

    this.completeHeader = page.getByText('Checkout: Complete!', { exact: true });
    this.confirmationHeading = page.getByRole('heading', { name: 'Thank you for your order!' });
    this.confirmationMessage = page.getByText(
      'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
      { exact: true }
    );
    this.backHomeButton = page.getByRole('button', { name: 'Back Home' });
    this.generatePdfOrderButton = page.getByRole('button', { name: 'Generate PDF order' });
    this.emptyCartButton = page.getByRole('button', { name: 'Cart, empty' });
  }

  async fillCustomerInfo(info: CustomerInfo): Promise<void> {
    await this.firstNameInput.fill(info.firstName);
    await this.lastNameInput.fill(info.lastName);
    await this.postalCodeInput.fill(info.postalCode);
  }

  async continueToOverview(): Promise<void> {
    await this.continueButton.click();
  }

  async finishOrder(): Promise<void> {
    await this.finishButton.click();
  }
}
