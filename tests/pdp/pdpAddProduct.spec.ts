import { LoginPage } from "../../pages/login.page";
import { PDPPage } from "../../pages/pdp.page";
import { BasePage } from "../../pages/base.page";
import { test, expect } from '@playwright/test';
import { users, pdp } from "../../support/dataPerEnvironment.js";

const user = users?.pdpUser;
//const usernamePdpUser = user?.username;
const passwordPdpUser = user?.password;
const quantityToAdd = '4';


test.describe("PDP opening page" , () => {
  test.beforeEach(async ({ page }) => {
    const Login = new LoginPage(page);
    const BaseP = new BasePage(page);
    await Login.password_field.isVisible();
    await Login.loginWithCookies(page, passwordPdpUser as string);

     await page.goto(pdp.pdpDetails.pdpProductWithOptionsUrl);
        const acceptCookies = page.locator('#CookiebotAccept');

if (await acceptCookies.isVisible().catch(() => false)) {
  await acceptCookies.click();
}
  
  });



  test('Add product with size selection and by editing the quantity 4', async ({ page }) => {
 const PdpPage = new PDPPage(page);

 await page.goto(pdp.pdpDetails.pdpProductWithOptionsUrl);

  // Select size
  await PdpPage.sizeCellInput.isVisible();

  // Update quantity

   await PdpPage.quantityField.nth(1).evaluate((el: HTMLInputElement) => el.value = '4');
   

  // Add to cart
  await page.locator('button:has-text("Add to Cart")').click();
  // await PdpPage.addToCartBtn.isVisible();
  // await PdpPage.addToCartBtn.click();

  // Assertion
  await expect(page.getByText('Added to cart')).toBeVisible();
  }
  );

});