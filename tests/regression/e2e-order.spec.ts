import { test, expect } from '../fixtures/baseTest';
import { credentials, checkoutCustomer } from '../../utils/testData';

test.describe('End-to-End Order Completion Flow @regression', () => {
  test('should allow a valid user to select the first item, checkout, and complete an order', async ({
    loginPage,
    inventoryPage,
    productDetailPage,
    cartPage,
    checkoutPage,
    page,
  }) => {
    let selectedItem: { name: string; price: string };

    await test.step('1. Open the website', async () => {
      await loginPage.goto();
      await expect(page).toHaveTitle('Swag Labs');
      await expect(loginPage.loginButton).toBeVisible();
    });

    await test.step('2. Log in using valid credentials', async () => {
      await loginPage.login(credentials.validUser.username, credentials.validUser.password);
      await expect(page).toHaveURL(/inventory\.html/);
      await expect(inventoryPage.pageTitle).toHaveText('Products');
      await expect(inventoryPage.sortSelect).toHaveValue('az');
    });

    await test.step('3. Identify and select the first item displayed on the page', async () => {
      selectedItem = await inventoryPage.openFirstItem();
      await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
      await expect(productDetailPage.backToProductsButton).toBeVisible();
      await expect(productDetailPage.productName).toHaveText(selectedItem.name);
      await expect(productDetailPage.productPrice).toHaveText(selectedItem.price);
    });

    await test.step('4. Add the selected item to the cart', async () => {
      await productDetailPage.addToCart();
      await expect(productDetailPage.removeButton).toBeVisible();
      await expect(productDetailPage.cartBadge).toHaveText('1');
    });

    await test.step('5. Navigate to the shopping cart and verify the selected item', async () => {
      await productDetailPage.goToCart();
      await expect(page).toHaveURL(/cart\.html/);
      await expect(cartPage.pageTitle).toBeVisible();
      await expect(cartPage.cartItems).toHaveCount(1);

      const cartItem = cartPage.getItemByName(selectedItem.name);
      await expect(cartItem).toBeVisible();
      await expect(cartItem).toContainText(selectedItem.price);
      await expect(cartPage.getItemQuantity(selectedItem.name)).toHaveText('1');
    });

    await test.step('6. Proceed through checkout and complete required information', async () => {
      await cartPage.proceedToCheckout();
      await expect(page).toHaveURL(/checkout-step-one\.html/);
      await expect(checkoutPage.infoHeading).toBeVisible();

      await checkoutPage.fillCustomerInfo(checkoutCustomer);
      await checkoutPage.continueToOverview();

      await expect(page).toHaveURL(/checkout-step-two\.html/);
      await expect(checkoutPage.overviewHeading).toBeVisible();
      await expect(checkoutPage.overviewItems).toHaveCount(1);
      await expect(checkoutPage.overviewItems.first()).toContainText(selectedItem.name);
      await expect(checkoutPage.paymentInfoLabel).toBeVisible();
      await expect(checkoutPage.paymentInfoValue).toBeVisible();
      await expect(checkoutPage.shippingInfoLabel).toBeVisible();
      await expect(checkoutPage.shippingInfoValue).toBeVisible();
      await expect(checkoutPage.itemTotalLabel).toContainText(selectedItem.price);
      await expect(checkoutPage.taxLabel).toBeVisible();
      await expect(checkoutPage.totalLabel).toBeVisible();
    });

    await test.step('7. Place the order', async () => {
      await checkoutPage.finishOrder();
      await expect(page).toHaveURL(/checkout-complete\.html/);
    });

    await test.step('8. Verify order confirmation message and reset cart state', async () => {
      await expect(checkoutPage.completeHeader).toBeVisible();
      await expect(checkoutPage.confirmationHeading).toBeVisible();
      await expect(checkoutPage.confirmationMessage).toBeVisible();
      await expect(checkoutPage.backHomeButton).toBeVisible();
      await expect(checkoutPage.generatePdfOrderButton).toBeVisible();
      await expect(checkoutPage.emptyCartButton).toBeVisible();
    });
  });
});
