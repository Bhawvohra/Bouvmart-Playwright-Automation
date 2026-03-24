xport type Product = {
  productId: string;
  catalogId: string;
  partnumber: string;
  skus: {
    [size: string]: {
      id: string;
      orderItemId: string | null;
    };
  };
  url: string;
  name?: string;
  deliveryDateInfo?: {
    reqShipDate: string;
    orderItemIdArray: string[];
  };
  color?: string;
  price?: {
    wspPrice: string;
    rrpPrice: string;
  }[];
};

export type StoreTypeProducts = {
  [storeType: string]: Product[];
};

type DeliveryDate =
  | "january"
  | "february"
  | "march"
  | "april"
  | "may"
  | "june"
  | "july"
  | "august"
  | "september"
  | "october"
  | "november"
  | "december"
  | `${string}${number}`;

export type ReviewFlowProductData = {
  name: string;
  data: Product;
  size?: string;
  qty?: string;
  wspPrice?: string;
  deliveryDate?: DeliveryDate;
  newWspPrice?: string;
  newQty?: string;
  newDeliveryDate?: Date;
};

export enum SoldToOrganizationId {
  "156756 – PVH NETHERLANDS B.V." = "7333333333334945858",
  "217671 – PVH – DIGITAL PRODUCT TEAM" = "7333333333334999585",
}

export type SoldToOrganizationName = keyof typeof SoldToOrganizationId;

export enum CatalogId {
  "DO" = "10052",
  "FO" = "10602",
}

export type CatalogStore = keyof typeof CatalogId;

export type StoreType = "DO" | "FO";

export type Store = {
  type: string;
  path: string;
  catalogId: string;
};

export type CustomerDetails = {
  id: string;
  email: string;
  isBuyerAdmin: boolean;
  payer: string;
  payerName: string;
};

export type OrderDetails = {
  subtotal: string;
  rrpPrice: string;
  vat: string;
  discount?: string;
  totalPrice: string;
  handlingFee?: string;
  partNumber?: string;
  url?: string
};

/**
 * OrderStatus and OrderItemStatus are not the same thing, be careful not to
 * mix the two.
 *
 * This list is not exhaustive, other OrderStatus values exist but are not (yet)
 * used within SPA.
 */
export enum OrderStatus {
  // Custom status set in SPA when FO order is confirmed
  Approved = "A",
  Cancelled = "X",
  // TODO: X can be removed it is no longer set by V9
  CustomerReview = "B",
  Pending = "P",
  Placed = "D",
  // Order acknowledged by SAP
  Processing = "M",
  // Order submitted to SAP
  Review = "W",
  // Order submitted by customer for CSR review
  ReviewEdited = "E",
}

export type AvailableLanguageCodeTypes = "en_US" | "de_DE" | "fr_FR" | "it_IT" | "es_ES";


