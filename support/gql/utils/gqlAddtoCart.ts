import { request } from "@playwright/test";
import { cartAddMutationLiteral } from "../gql/mutations/cartAdd";
import { Product } from "../../support/@types/dataTypes.ts";
import { expect } from "@playwright/test";
import { gqlBaseURL } from "../../playwright.config.ts";

declare module "@playwright/test" {
  interface Page {
    gqlAddToCart: typeof gqlAddToCart;
  }
}

/**
 * Adds the product to the cart
 * @param tokenValue -  value of token for authorization
 * @param product - must be a product in stock of type "Product"
 * @param size - must be a size in stock
 * @param quantity - quantity of product
 * @param isFOOrderReview - isFOOrderReview flag; false by default
 */
export async function gqlAddToCart(
  tokenValue: string,
  product: Product,
  size: string,
  quantity: string,
  isFOOrderReview = false
) {
  const lineItems = [
    {
      id: product.skus[size]?.id,
      orderItemId: product.skus[size]?.orderItemId,
      quantity: quantity,
    },
  ];
  // Prepare the request payload
  const productId = product.productId;
  const catalogId = product.catalogId;

  const requestBody = {
    operationName: "pvhCartAdd",
    query: cartAddMutationLiteral,
    variables: {
      catalogId,
      isFOOrderReview,
      lineItems,
      productId,
    },
  };

  const apiContext = await request.newContext();
  const response = await apiContext.post(gqlBaseURL, {
    data: requestBody,
    ignoreHTTPSErrors: true, 
    headers: {
      "Content-Type": "application/json",
      Token: tokenValue,
    },
  });

  const responseBody = await response.json();
  
  await expect(response).toBeOK();
  expect(JSON.stringify(responseBody)).not.toContain("error");
  return responseBody;
}


