import type { BuyerRequest, RequestItem } from "../model/request";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isKopecks(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isRequestItem(value: unknown): value is RequestItem {
  if (
    !isObject(value) ||
    !isKopecks(value.id) ||
    typeof value.clientName !== "string" ||
    typeof value.quantity !== "number" ||
    !Number.isFinite(value.quantity) ||
    value.quantity <= 0 ||
    typeof value.unit !== "string"
  ) {
    return false;
  }

  if (value.status === "pending") {
    return (
      value.supplierName === null &&
      value.supplierSku === null &&
      value.unitPriceKopecks === null &&
      value.lineTotalKopecks === null &&
      value.shippingEta === null
    );
  }

  return (
    value.status === "matched" &&
    typeof value.supplierName === "string" &&
    typeof value.supplierSku === "string" &&
    isKopecks(value.unitPriceKopecks) &&
    isKopecks(value.lineTotalKopecks) &&
    (typeof value.shippingEta === "string" || value.shippingEta === null)
  );
}

function isBuyerRequest(value: unknown): value is BuyerRequest {
  if (!isObject(value)) {
    return false;
  }

  const { number, paymentStatus, currency, payer, invoice, items } = value;

  return (
    typeof number === "string" &&
    (paymentStatus === "unpaid" || paymentStatus === "paid") &&
    currency === "RUB" &&
    isObject(payer) &&
    ["name", "inn", "kpp", "address", "email"].every(
      (key) => typeof payer[key] === "string",
    ) &&
    isObject(invoice) &&
    typeof invoice.number === "string" &&
    typeof invoice.filename === "string" &&
    /^[a-z\d][a-z\d._-]*\.pdf$/i.test(invoice.filename) &&
    invoice.url === `/materials/${invoice.filename}` &&
    Array.isArray(items) &&
    items.every(isRequestItem)
  );
}

export async function fetchRequest(signal: AbortSignal): Promise<BuyerRequest> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/order.json`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Не удалось загрузить заявку (${response.status}).`);
  }

  const data: unknown = await response.json();

  if (!isBuyerRequest(data)) {
    throw new Error("Сервер вернул заявку в неизвестном формате.");
  }

  return data;
}
