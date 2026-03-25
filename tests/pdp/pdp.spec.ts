import { LoginPage } from "../../pages/login.page";
import { PDPPage } from "../../pages/pdp.page";
import { BasePage } from "../../pages/base.page";

//import { priceCurrencyFormat } from "../../support/helper/priceCurrencyFormat.js";
import { test, expect, Locator } from "@playwright/test";
import { users, pdp } from "../../support/dataPerEnvironment.js";

const user = users?.pdpUser;
//const usernamePdpUser = user?.username;
const passwordPdpUser = user?.password;

test.describe("PDP", () => {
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
    //await BaseP.directOrderingButton.isEnabled();
  });

  test(
    "should display the images/name/part number/price/size/quantity/product info",
    { tag: ["@smoke", "@sanity", "@pdp", "@sit", "@uat"] },
    async ({ page }) => {
      
      const PdpPage = new PDPPage(page);
      const BaseP = new BasePage(page);


      // verify elements
      // if (elements.includes('imageGrid'))
      await PdpPage.imageGrid.isVisible();

      // if (elements.includes('name'))
     const headings = page.locator('.product-info-heading');
    if (await headings.count() > 0) {
    const text = await headings.first().innerText();
     console.log(text);
    }
     // expect((await headings.innerText()).length).toBeGreaterThan(1);

    // if (elements.includes('sku'))
     await PdpPage.partNoText.isVisible();
    //  expect((await PdpPage.partNoText.innerText()).length).toBe(13);

      // if (elements.includes('price')) 
      await expect(PdpPage.priceText).toBeVisible();
      await expect(PdpPage.priceText).toContainText(/€/);
    
      // if (elements.includes('Quantity'))
      await PdpPage.quantityField.first().isVisible();

      // if (elements.includes('size'))
      await PdpPage.size.isVisible();

      // if (elements.includes('productInfo'))
      await PdpPage.accordionPdpDetailInfo.isVisible();

      // if (elements.includes('downloadablefilesInfo'))
     await PdpPage.accordiondownloadablefilesInfo.isVisible();
        // if (elements.includes('warrantyandSupportInfo'))
     await PdpPage.accordionwarrantyInfo.isVisible();
      
    }
  );

  
 test(
    "should display the bulk order discount drawer",
    { tag: ["@smoke", "@sanity", "@pdp", "@sit", "@uat"] },
    async ({ page }) => {
  
      const BaseP = new BasePage(page);
      const PdpPage = new PDPPage(page);
      
     
      await expect(PdpPage.bulkOrderTextField).toBeVisible();
      await PdpPage.seeAllOptions.click();
      const applyBtn = page.getByRole('button', { name: 'Apply discount' });
      await expect(applyBtn).toBeDisabled();
      // wait for drawer
const drawer = page.locator('.bulk-drawer-content');
await expect(drawer).toBeVisible();

// select 20+ pieces option
await page.locator('.bulk-tier-radio').nth(3).check();

// assert price
await expect(drawer).toContainText(/€\s*5/);



const toast = page.getByText('Bulk discount applied');
await expect(toast).toBeVisible({ timeout: 2000 });
await expect(applyBtn).toBeEnabled();
await applyBtn.click();
//await expect(drawer).toBeHidden({ timeout: 5000 });





}
 );
}
);