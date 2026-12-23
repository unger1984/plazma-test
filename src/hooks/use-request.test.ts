import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import fixture from "../../public/data/order.json";
import { OrderDetails } from "../components/order-details";
import { OrderProgress } from "../components/order-progress";
import type { BuyerRequest } from "../model/request";
import {
  buildRequestView,
  getScenarioStage,
  summarizeItems,
} from "./use-request";

const request = fixture as BuyerRequest;

describe("buyer request", () => {
  it("uses a consistent order fixture and calculates the quote from nine positions", () => {
    expect(request.number).toBe("853933");
    expect(request.paymentStatus).toBe("unpaid");
    expect(request.currency).toBe("RUB");
    expect(request.payer.name).toBeTruthy();
    expect(request.invoice.filename).toBe("invoice-demo.pdf");
    expect(request.invoice.url).toBe("/materials/invoice-demo.pdf");
    expect(request.items).toHaveLength(10);

    for (const item of request.items) {
      expect(item.clientName).toBeTruthy();
      expect(item.quantity).toBeGreaterThan(0);
      expect(item.unit).toBeTruthy();

      if (item.status === "matched") {
        expect(item.supplierName).toBeTruthy();
        expect(item.lineTotalKopecks).toBe(
          item.unitPriceKopecks * item.quantity,
        );
      } else {
        expect(item.status).toBe("pending");
        expect(item.supplierName).toBeNull();
        expect(item.unitPriceKopecks).toBeNull();
        expect(item.lineTotalKopecks).toBeNull();
      }
    }

    expect(summarizeItems(request.items)).toEqual({
      quoteCount: fixture.processedCount,
      totalKopecks: 13_178_600,
    });
    expect(fixture.totalKopecks).toBe(13_178_600);
    const view = buildRequestView(request, "matching");
    expect(view.pendingCount).toBe(1);
    expect(view.total.replace(/\s/g, "")).toBe("131786₽");
    expect(view.requiresAction).toBe(false);
  });

  it("renders a received request without an invoice or a zero-priced offer", () => {
    const view = buildRequestView(request, "received");
    expect(view.quoteCount).toBe(0);
    expect(view.pendingCount).toBe(10);
    expect(view.total).toBe("—");
    expect(view.paymentLabel).toBe("Счёт ещё не выставлен");

    const markup = renderToStaticMarkup(
      createElement(OrderDetails, { request, view }),
    );
    expect(markup).toContain("Цены появятся после подбора товаров.");
    expect(markup).not.toContain("Скачать счёт");
  });

  it("allows direct selection of each scenario and rejects an unknown stage", () => {
    expect(getScenarioStage("received")).toBe("received");
    expect(getScenarioStage("matching")).toBe("matching");
    expect(getScenarioStage("review")).toBeUndefined();
    expect(getScenarioStage("invoiced")).toBe("invoiced");
    expect(getScenarioStage("invalid")).toBeUndefined();

    const view = buildRequestView(request, "matching");
    const markup = renderToStaticMarkup(
      createElement(OrderProgress, {
        stageLabel: view.stageLabel,
        description: view.description,
        action: view.action,
        requiresAction: view.requiresAction,
        stages: view.stages,
        onSelectStage: () => undefined,
      }),
    );

    expect(markup.match(/<button /g)).toHaveLength(3);
    expect(markup.match(/aria-current="step"/g)).toHaveLength(1);
    expect(markup).toContain('aria-label="Заявка получена, этап пройден"');
    expect(markup).toContain("Выберите этап для просмотра");
    expect(markup).toContain("Счёт выставлен");
  });

  it("shows a preliminary total during matching and a partial invoice after issuance", () => {
    const matching = buildRequestView(request, "matching");
    expect(matching.offerLabel).toBe("Предварительный итог");
    expect(matching.unquotedItemLabel).toBe("Ожидает подбора");
    expect(matching.unquotedShippingLabel).toBe("Уточняется");
    expect(matching.paymentLabel).toBe("Счёт ещё не выставлен");
    expect(matching.invoiceUrl).toBeNull();

    const view = buildRequestView(request, "invoiced");
    expect(view.requiresAction).toBe(true);
    expect(view.offerLabel).toBe("Сумма по счёту");
    expect(view.paymentLabel).toBe("Ожидает оплаты");
    expect(view.total).toBe(matching.total);
    expect(view.offerNote).toContain("В счёте 9 из 10 позиций.");
    expect(view.unquotedItemLabel).toBe("Не включён в счёт");
    expect(view.unquotedShippingLabel).toBe("—");
    expect(view.offerNote).not.toContain("Ожидает подбора");
    expect(view.offerNote).toContain("Тройник DN160/110 45°");
    expect(view.invoiceUrl).toBe(
      `${import.meta.env.BASE_URL}materials/invoice-demo.pdf`,
    );

    const markup = renderToStaticMarkup(
      createElement(OrderDetails, { request, view }),
    );
    expect(markup).toContain('download="invoice-853933.pdf"');
    expect(markup).toContain("Скачать счёт");
    expect(markup).toContain(request.invoice.filename);
  });
});
