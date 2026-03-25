import { Locator , Page } from "@playwright/test" ;

export class BasePage { 
    readonly page : Page;
    readonly productCardDraftOrder: Locator;
    readonly modal: Locator;
    readonly modalClose: Locator;
    readonly Notificationmessge:Locator;

    constructor(page :Page) { 
        this.page = page;
        this.productCardDraftOrder = page.getByTestId("");
        this.modalClose = page.locator('.modal-dismiss-button');
        this.modal = page.locator('.modal-dialog');
        this.Notificationmessge = page.locator('.toast_single-line');
    }

    
}