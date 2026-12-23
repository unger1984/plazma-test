export type ProcessingStage = "received" | "matching" | "invoiced";

export type PaymentStatus = "unpaid" | "paid";

type RequestItemBase = {
  id: number;
  clientName: string;
  quantity: number;
  unit: string;
};

export type UnquotedItem = RequestItemBase & {
  status: "pending";
  supplierName: null;
  supplierSku: null;
  unitPriceKopecks: null;
  lineTotalKopecks: null;
  shippingEta: null;
};

export type QuotedItem = RequestItemBase & {
  status: "matched";
  supplierName: string;
  supplierSku: string;
  unitPriceKopecks: number;
  lineTotalKopecks: number;
  shippingEta: string | null;
};

export type RequestItem = QuotedItem | UnquotedItem;

export type BuyerRequest = {
  number: string;
  paymentStatus: PaymentStatus;
  currency: "RUB";
  payer: {
    name: string;
    inn: string;
    kpp: string;
    address: string;
    email: string;
  };
  invoice: {
    number: string;
    filename: string;
    url: string;
  };
  items: RequestItem[];
};
