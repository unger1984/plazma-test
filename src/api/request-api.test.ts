import { afterEach, describe, expect, it, vi } from "vitest";

import fixture from "../../public/data/order.json";
import { fetchRequest } from "./request-api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("request API", () => {
  it("accepts the training request from the configured endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json(fixture));
    vi.stubGlobal("fetch", fetchMock);
    const { signal } = new AbortController();

    await expect(fetchRequest(signal)).resolves.toEqual(fixture);
    expect(fetchMock).toHaveBeenCalledWith(
      `${import.meta.env.BASE_URL}data/order.json`,
      { signal },
    );
  });

  it.each([
    { ...fixture, invoice: { ...fixture.invoice, filename: "../order.pdf" } },
    { ...fixture, invoice: { ...fixture.invoice, url: "/invoice-demo.pdf" } },
    { ...fixture, items: [{ ...fixture.items[0], lineTotalKopecks: "100" }] },
    { ...fixture, paymentStatus: "pending" },
  ])("rejects an invalid request response", async (invalid) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(invalid)));

    await expect(fetchRequest(new AbortController().signal)).rejects.toThrow(
      "Сервер вернул заявку в неизвестном формате.",
    );
  });
});
