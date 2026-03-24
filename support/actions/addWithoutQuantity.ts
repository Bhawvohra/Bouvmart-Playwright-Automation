import { Page } from "@playwright/test";

declare module "@playwright/test" {
  interface Page {
    addWithoutQuantity: typeof addWithoutQuantity;
  }
}

/**
 * Adds a product without quantity to the basket from any PLP.
 * @param page The Playwright page instance.
 * @param partNumber the product part number to add to the basket.
 * @example
 * await addWithoutQuantity(page, "UW0UW01351004")
 *
 */

export const addWithoutQuantity = async (page: Page, partNumber: string) => {
  const productCard = page.getByTestId("product-card").getByText(partNumber);
  await productCard.scrollIntoViewIfNeeded();
  await productCard.hover();
  await page.waitForTimeout(500);
  await page
    .getByTestId("product-card")
    .getByText(partNumber)
    .locator("xpath=..")
    .locator("xpath=..")
    .getByTestId("product-listing-add-to-basket-btn")
    .click();
  // this locator is ugly but it works, might need to be updated
};

