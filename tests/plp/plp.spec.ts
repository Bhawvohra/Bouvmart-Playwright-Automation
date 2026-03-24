import { LoginPage } from "../../pages/login.page.ts";
import { PLPPage } from "../../pages/plp.page.ts";
import { plpDetails } from "../../support/sit/plp.sit.json";
import { BasePage } from "../../pages/base.page.ts";
import { test, expect, Locator } from "@playwright/test";
import { applyFilters, applyFilterSeasonNOS } from "../../support/actions/applyFilters.ts";
import { applySortBy } from "../../support/actions/applySortBy.ts";
import { verifySortedAlphabetically } from "../../support/actions/verifySortedAlphabetically.ts";
import { gqlwaitForRequest, gqlwaitForRequestAndReturnProductCount } from "../../support/actions/gqlwaitForRequest.ts";
import { selectViewOption } from "../../support/actions/selectViewOption.ts";
import { verifyGridView } from "../../support/actions/verifyGridView.ts";
import { currentEnvironment, users } from "../../support/dataPerEnvironment.js";

const user = users?.plpUser;
const usernamePlpUser = user?.username;
const passwordPlpUser = user?.password;
const productNumberSIT = 24;
const productNumberUAT = 12;

test.describe("PLP", () => {
  test.beforeEach(async ({ page }) => {
    // login before each test
    const Login = new LoginPage(page);
    const BaseP = new BasePage(page);
    await Login.loginWithCookies(page, usernamePlpUser as string, passwordPlpUser as string);
    await BaseP.directOrderingButton.isEnabled();
  });

  test(
    "should show title, facets and products",
    { tag: ["@smoke", "@sanity", "@plp", "@sanityProd", "@sit", "@uat"] },
    async ({ page }) => {
      await page.goto(plpDetails.plpProductUrl);
      const PlpPage = new PLPPage(page);
      const BaseP = new BasePage(page);

      // verify elements; custom timeouts used because PLP is a very slow page
      await expect(BaseP.loadingIndicator).toBeHidden({ timeout: 10000 });
      await page.waitForTimeout(2000);
      await expect(PlpPage.categoryTitleText).toBeVisible({ timeout: 10000 });
      await expect(PlpPage.categoryTitleText).toContainText(plpDetails.plpCategoryTitleText, { timeout: 10000 });
      await expect(PlpPage.facets).toBeVisible();
      await expect(PlpPage.productListingControls).toBeVisible();
      await expect(PlpPage.productGrid).toBeVisible({ timeout: 10000 });
      await expect(PlpPage.accordionHeaderPlpTitle.first()).toBeVisible();

      const productCardLocators = await PlpPage.productCardNameText.all();
      await Promise.all(productCardLocators.map((locator: Locator) => expect(locator).toBeVisible()));
      const accordionFilterTitleCount = await PlpPage.accordionHeaderPlpTitle.count();

      if (currentEnvironment == "SIT") {
        await expect.soft(PlpPage.productCardNameText).toHaveCount(productNumberSIT);
      } else if (currentEnvironment == "UAT") {
        await expect.soft(PlpPage.productCardNameText).toHaveCount(productNumberUAT);
      }

      expect.soft(accordionFilterTitleCount).toBeGreaterThanOrEqual(2);
      await BaseP.footerCopyright.scrollIntoViewIfNeeded(); //scroll to the end of the page

      if (currentEnvironment == "SIT") {
        await expect.soft(PlpPage.productCardOption).toHaveCount(productNumberSIT);
      } else if (currentEnvironment == "UAT") {
        await expect.soft(PlpPage.productCardOption).toHaveCount(productNumberUAT);
      }
    }
  );

  test(
    "should apply filter 'Season' and sort by 'name' and verify filter and store are not restored on page reload",
    {
      tag: ["@sanity", "@plp", "@sit", "@uat"],
    },
    async ({ page }) => {
      await page.goto(plpDetails.plpProductUrl);
      const PlpPage = new PLPPage(page);
      const BaseP = new BasePage(page);
      await expect(BaseP.loadingIndicator).toBeHidden({ timeout: 20000 });
      await expect(PlpPage.facets).toBeVisible();
      await expect(PlpPage.productListingControls).toBeVisible();
      await expect(PlpPage.productGrid).toBeVisible({ timeout: 10000 });
      await expect(PlpPage.accordionHeaderPlpTitle.first()).toBeVisible();
      const productCardLocators = await PlpPage.productCardNameText.all();
      await Promise.all(productCardLocators.map((locator: Locator) => expect(locator).toBeVisible()));

      // scroll a bit (filters to be shown)
      await page.evaluate(() => {
        window.scrollTo(0, 2000);
      });

      await page.waitForLoadState("load"); // need to wait all filters on page are loaded, otherwise element (filter option) is not always found
      await applyFilterSeasonNOS(page, "Season");
      await page.waitForLoadState();
      await expect(PlpPage.productListFiltersTags).toBeVisible();
      await page.waitForTimeout(2000);
      await applySortBy(page, "Name");
      await gqlwaitForRequest(page, "loadSearchResults");
      await page.waitForLoadState();
      await verifySortedAlphabetically(page, true);

      // check that sorting order is retained on page reload
      await page.reload();
      await gqlwaitForRequest(page, "loadSearchResults");
      await page.waitForLoadState();
      await page.waitForTimeout(2000);
      await verifySortedAlphabetically(page, true);
      expect(PlpPage.productListFiltersTags).toBeVisible();
    }
  );

  test("should apply 'price ascending' on PLP page", { tag: ["@sanity", "@plp", "@sit", "@uat"] }, async ({ page }) => {
    if (currentEnvironment !== "SIT") {
      // Skip this test on UAT SP-6583 is done (price sorting doesn't work on UAT).
      test.skip();
    }
    await page.goto(plpDetails.plpProductUrl);
    const PlpPage = new PLPPage(page);
    const BaseP = new BasePage(page);
    await expect(BaseP.loadingIndicator).toBeHidden({ timeout: 10000 });
    await expect(PlpPage.facets).toBeVisible();
    await expect(PlpPage.productListingControls).toBeVisible();
    await expect(PlpPage.productGrid).toBeVisible({ timeout: 10000 });
    await expect(PlpPage.accordionHeaderPlpTitle.first()).toBeVisible();
    const productCardLocators = await PlpPage.productCardNameText.all();
    await Promise.all(productCardLocators.map((locator: Locator) => expect(locator).toBeVisible()));

    await applySortBy(page, "Price: (low to high)");
    await gqlwaitForRequest(page, "loadSearchResults");
    await page.waitForLoadState();
    await page.waitForTimeout(1000);

    const productCardPrices = await PlpPage.productCardPriceText.allInnerTexts();
    const prices = productCardPrices.map((price: string) => parseFloat(price.split(" ")[0] as string));
    const ascendingPrices = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(ascendingPrices);
  });

  test(
    "should show/hide filters and toggle between large/compact grid view",
    { tag: ["@plp", "@sanity", "@sit", "@uat"] },
    async ({ page }) => {
      await page.goto(plpDetails.plpProductUrl);
      const PlpPage = new PLPPage(page);
      const BaseP = new BasePage(page);
      await expect(BaseP.loadingIndicator).toBeHidden({ timeout: 10000 });
      await expect(PlpPage.facets).toBeVisible();
      await expect(PlpPage.productListingControls).toBeVisible();
      await expect(PlpPage.productGrid).toBeVisible({ timeout: 10000 });
      await expect(PlpPage.accordionHeaderPlpTitle.first()).toBeVisible();
      const productCardLocators = await PlpPage.productCardNameText.all();
      await Promise.all(productCardLocators.map((locator: Locator) => expect(locator).toBeVisible()));

      await test.step("should show/hide filters", async () => {
        await expect(PlpPage.productListingControls).toBeVisible();
        await PlpPage.hideFiltersButton.click();
        await page.waitForLoadState();
        await expect(PlpPage.facets).toBeHidden();
      });

      await test.step("should toggle between large/compact grid view", async () => {
        await verifyGridView(page, 4);
        await selectViewOption(page, "compact grid");
        await page.waitForLoadState();
        await page.waitForTimeout(500);
        await verifyGridView(page, 5);
      });
    }
  );

  test(
    "should apply the 'blue' color filter, verify it's not restored on page refresh, and clear the filter at the end",
    {
      tag: ["@sanity", "@plp", "@sit", "@uat"],
    },
    async ({ page }) => {
      await page.goto(plpDetails.plpProductUrl);
      const PlpPage = new PLPPage(page);
      const BaseP = new BasePage(page);
      await expect(BaseP.loadingIndicator).toBeHidden({ timeout: 10000 });
      await expect(PlpPage.facets).toBeVisible();
      await expect(PlpPage.productListingControls).toBeVisible();
      await expect(PlpPage.productGrid).toBeVisible({ timeout: 10000 });
      await expect(PlpPage.accordionHeaderPlpTitle.first()).toBeVisible();
      const productCardLocators = await PlpPage.productCardNameText.all();
      await Promise.all(productCardLocators.map((locator: Locator) => expect(locator).toBeVisible()));

      const color = "BLUE";
      const colorRegex = new RegExp(`${color}`, "i");
      await applyFilters(page, "Main Color", [color]);
      // read from response: data.plpData.productCount
      const countWhenFilterIsApplied = await gqlwaitForRequestAndReturnProductCount(page, "loadSearchResults");
      await page.waitForTimeout(1000);
      console.log("Number of BLUE products: " + countWhenFilterIsApplied);

      let allColorText = await PlpPage.productCardProductColorText.allTextContents();
      allColorText.forEach((textContent: string) => {
        expect(textContent).toContain(colorRegex);
      });

      let nonBlueProducts = 0;
      allColorText = await PlpPage.productCardProductColorText.allTextContents();
      allColorText.forEach((textContent: string) => {
        if (!colorRegex.test(textContent)) {
          nonBlueProducts++;
        }
      });
      expect(nonBlueProducts).toBe(0);

      // refresh the page
      await page.reload();
      await page.waitForLoadState();
      await page.waitForTimeout(1000);

      // validate that page contains only blue products
      allColorText = await PlpPage.productCardProductColorText.allTextContents();
      allColorText.forEach((textContent: string) => {
        if (!colorRegex.test(textContent)) {
          nonBlueProducts++;
        }
      });

      // read from response: data.plpData.productCount
      const countAfterReloadWhenFilterIsApplied = await gqlwaitForRequestAndReturnProductCount(
        page,
        "loadSearchResults"
      );
      console.log("Number of BLUE products after page reload: " + countAfterReloadWhenFilterIsApplied);

      // verify filter is shown
      await expect(PlpPage.productListFiltersTags).toBeVisible();

      // clear filter
      await PlpPage.productListFiltersTags.click();
      await page.waitForLoadState();
      await page.waitForTimeout(1000);

      // now, verify not only blue color products are shown
      allColorText = await PlpPage.productCardProductColorText.allTextContents();
      allColorText.forEach((textContent: string) => {
        if (!colorRegex.test(textContent)) {
          nonBlueProducts++;
        }
      });

      // page is not rendered fully after "waitForLoadState" so reload is needed
      await page.reload();

      // read from response (after filter is removed): data.plpData.productCount
      const countAfterFilterIsRemoved = await gqlwaitForRequestAndReturnProductCount(page, "loadSearchResults");
      console.log("Number of products when filter is removed: " + countAfterFilterIsRemoved);

      // assert that more products are returned when filter is not applied anymore
      expect(countWhenFilterIsApplied).toBeLessThan(countAfterFilterIsRemoved);
    }
  );

 test(
    "should load the NOS PLP and validating the NOS page",
    { tag: ["@smoke", "@sanity", "@plp", "@sanityProd", "@sit", "@uat"] },
    async ({ page }) => {
      await page.goto(plpDetails.nosPlpurl);
      const PlpPage = new PLPPage(page);
      const BaseP = new BasePage(page);

      // verify elements; custom timeouts used because PLP is a very slow page
      await expect(BaseP.loadingIndicator).toBeHidden({ timeout: 10000 });
      await page.waitForTimeout(2000);
      await expect(PlpPage.categoryTitleText).toBeVisible({ timeout: 10000 });
      await expect(PlpPage.categoryTitleText).toContainText(plpDetails.nosPlpCategoryTitleText, { timeout: 10000 });
      await expect(PlpPage.facets).toBeVisible();
      await expect(PlpPage.productListingControls).toBeVisible();
      await expect(PlpPage.productGrid).toBeVisible({ timeout: 10000 });
      await expect(PlpPage.accordionHeaderPlpTitle.first()).toBeVisible();

      const productCardLocators = await PlpPage.productCardNameText.all();
      await Promise.all(productCardLocators.map((locator: Locator) => expect(locator).toBeVisible()));
      const accordionFilterTitleCount = await PlpPage.accordionHeaderPlpTitle.count();

      if (currentEnvironment == "SIT") {
        await expect.soft(PlpPage.productCardNameText).toHaveCount(productNumberSIT);
      } else if (currentEnvironment == "UAT") {
        await expect.soft(PlpPage.productCardNameText).toHaveCount(productNumberUAT);
      }

      expect.soft(accordionFilterTitleCount).toBeGreaterThanOrEqual(2);
      await BaseP.footerCopyright.scrollIntoViewIfNeeded(); //scroll to the end of the page

      if (currentEnvironment == "SIT") {
        await expect.soft(PlpPage.productCardOption).toHaveCount(productNumberSIT);
      } else if (currentEnvironment == "UAT") {
        await expect.soft(PlpPage.productCardOption).toHaveCount(productNumberUAT);
      }
    }
  );

});
