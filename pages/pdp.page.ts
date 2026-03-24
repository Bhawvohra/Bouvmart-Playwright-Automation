import { Locator, type Page } from "@playwright/test";

export class PDPPage {

    readonly page:Page;
    readonly addToCartBtn: Locator;
    readonly imageGrid: Locator;
    readonly name: Locator;
    readonly partNoText:Locator;
    readonly priceText:Locator;
    readonly size: Locator;
    readonly accordionPdpDetailInfo: Locator;
    readonly accordiondownloadablefilesInfo: Locator;
    readonly accordionwarrantyInfo: Locator;
    readonly sizeCellInput: Locator;
    readonly quantityField: Locator;
    readonly bulkOrderTextField: Locator;
    readonly seeAllOptions: Locator;
   

constructor(page: Page) {
        this.page = page;
        this.addToCartBtn = page.locator('button button-add-to-cart button-primary');
        this.imageGrid = page.locator('.product-media-main product-media is-active');
        this.name = page.locator('.product-info-heading');
        this.partNoText = page.locator('.ProductSku-template--18832177070198__main-product');
        this.priceText = page.locator('[data_testid="product-price-txt"]');
        this.size = page.locator('[data_testid="pdp-size-select"]');
        this.accordionPdpDetailInfo = page.locator('[data_testid="pdp-measurements-info-btn"]');
        this.accordiondownloadablefilesInfo = page.locator('[data_testid="pdp-downloadablefiles-info-btn"]');
        this.accordionwarrantyInfo = page.locator('[data_testid="pdp-warrantyandsupport-info-btn"]');
        this.sizeCellInput = page.locator('.variant-card__display');
        this.quantityField = page.locator('.quantity-input');
        this.bulkOrderTextField = page.locator('[data_testid="pdp-bulk-order-title"]');
        this.seeAllOptions = page.locator('.bulk-view-link');
        


            }
}