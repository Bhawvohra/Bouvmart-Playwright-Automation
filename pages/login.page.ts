import { Locator, type Page } from "@playwright/test";
//import { homePageTitle } from "../support/testData.json";
import { expect } from "@playwright/test";
//import { gqlAuth } from "../support/gql/gqlAuth";
import defineConfig from "../playwright.config";

const baseURL = defineConfig.use?.baseURL;

export class LoginPage {
  readonly page: Page;
  readonly username_field: Locator;
  readonly password_field: Locator;
  readonly accept_all_button: Locator;
  readonly login_button: Locator;
  readonly username_error_txt: Locator;
  readonly password_error_txt: Locator;
  readonly login_error_msg_txt: Locator;
  readonly forgotLink: Locator;
  readonly forgotPasswordPageTitle: Locator;
  readonly formLoginActionButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username_field = page.getByTestId("username-input");
    this.password_field = page.locator('#Password');
    this.accept_all_button = page.getByLabel("accept-all-cookie-policy-btn");
    this.login_button = page.locator("button[name='commit']");
    this.username_error_txt = page.getByTestId("username-error-txt");
    this.password_error_txt = page.getByTestId("password-error-txt");
    this.login_error_msg_txt = page.getByTestId("login-error-message-txt");
    // forgot password
    this.forgotLink = page.getByTestId("translations:login.links.forgotPassword-link");
    this.forgotPasswordPageTitle = page.getByTestId("translations-forgot-password-title-txt");
    this.formLoginActionButton = page.getByTestId("form-login-action-btn");
  }

  async gotoLoginPage() {
    await this.page.goto("/en");
  }

  async login(username: string, password: string) {
    await this.username_field.fill(username);
    await this.password_field.fill(password);
    if (await this.accept_all_button.isVisible()) {
      await this.accept_all_button.click();
    }
  }

  /**
   * Set cookies, login headless with GQL Auth, add token to local storage and go to homepage
   * TODO Need to use setGlobalReduxState to get it working on UI
   * @param page - Playwright page instance
   * @param username - username
   * @param password - password
   * @returns access token
   */
  async loginHeadless(page: Page, username: string, password: string): Promise<string> {
    const url = baseURL + "/en";
    await page.context().addCookies([{ name: "PVH_COOKIES_GDPR", value: "Accept", url: url }]);
    await page.goto("/en");
    const [token, isCSR] = await gqlAuth({
      username: username,
      password: password,
    });
    // need to start browser to set local storage token
    await page.evaluate(
      ([token, isCSR]) => {
        if (typeof token !== "string") throw new Error("Invalid token value");
        localStorage.setItem(isCSR ? "GQL_BOB_TOKEN" : "GQL_BUYER_TOKEN", token);
      },
      [token, isCSR]
    );
    console.log("isCSR? = ", isCSR);
    await page.goto("/en");
    return token;
  }

  async loginWithCookies(page: Page, password: string) {
    const url = baseURL + "/en";
    await page.context().addCookies([{ name: "PVH_COOKIES_GDPR", value: "Accept", url: url }]);
    await this.page.goto(url);
   // await this.username_field.fill(username);
    await this.password_field.fill(password);
    await this.login_button.click();
  }

  // Main login method to handle login and token extraction
  async loginAndGetToken(
    loginUserName: string,
    loginPassword: string,
    tokenKey: string,
    homePageTitle: string
  ): Promise<string> {
    // Login process
    this.gotoLoginPage();
    this.login(loginUserName, loginPassword);
    await this.login_button.click();

    // Wait for the homepage to load (you can adjust the title or selector to match your actual case)
    await expect(this.page).toHaveTitle(homePageTitle);

    // Store session state (for reuse)
    await this.page.context().storageState({ path: `storage.json` });

    // Extract the token from localStorage
    const token = await this.page.evaluate((tokenKey) => {
      return localStorage.getItem(tokenKey);
    }, tokenKey);

    // Return the token
    return token as string;
  }

  // Log in as BOB user and get token
  async loginAndGetBobToken(loginUserName: string, loginPassword: string): Promise<string> {
    const tokenBob = this.loginAndGetToken(loginUserName, loginPassword, "GQL_BOB_TOKEN", homePageTitle);
    return tokenBob;
  }
  // Log in as Buyer user and get token
  async loginAndGetBuyerToken(loginUserName: string, loginPassword: string): Promise<string> {
    const tokenBuyer = this.loginAndGetToken(loginUserName, loginPassword, "GQL_BUYER_TOKEN", homePageTitle);
    return tokenBuyer;
  }
}
