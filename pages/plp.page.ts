import { Locator, type Page } from "@playwright/test";

export class PLPPage {

    readonly page:Page;
    readonly CategoryTitleText: Locator;

constructor(page: Page) {
        this.page = page;
        this.CategoryTitleText = page.getByTestId("plp-category-title-text");
    }
}