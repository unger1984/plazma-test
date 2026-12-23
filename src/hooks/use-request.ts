import { useEffect } from "react";

import { fetchRequest } from "../api/request-api";
import type {
  BuyerRequest,
  ProcessingStage,
  RequestItem,
} from "../model/request";
import { useRequestStore } from "../store/request.store";

const STAGES = [
  { id: "received", label: "Заявка получена" },
  { id: "matching", label: "Подбираем товары" },
  { id: "invoiced", label: "Счёт выставлен" },
] as const satisfies readonly { id: ProcessingStage; label: string }[];

type BuyerAction = {
  description: string;
  action: string;
  requiresAction: boolean;
};

const BUYER_ACTIONS: Record<ProcessingStage, BuyerAction> = {
  received: {
    description: "Мы зарегистрировали заявку. Следующий шаг — подбор товаров.",
    action: "Пока ничего делать не нужно.",
    requiresAction: false,
  },
  matching: {
    description:
      "Мы подбираем товары поставщиков и уточняем цены. Счёт будет выставлен на подобранные позиции.",
    action: "Пока ничего делать не нужно.",
    requiresAction: false,
  },
  invoiced: {
    description: "Мы выставили счёт на подобранные товары.",
    action: "Скачайте счёт и проверьте реквизиты и сумму.",
    requiresAction: true,
  },
};

const RUBLES = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 2,
});

export function formatMoney(kopecks: number): string {
  return RUBLES.format(kopecks / 100).replace(/,00(?=\s)/, "");
}

export function getStageIndex(stage: ProcessingStage): number {
  return STAGES.findIndex(({ id }) => id === stage);
}

export function getScenarioStage(value: string): ProcessingStage | undefined {
  return STAGES.find(({ id }) => id === value)?.id;
}

export function summarizeItems(items: readonly RequestItem[]): {
  quoteCount: number;
  totalKopecks: number;
} {
  let quoteCount = 0;
  let totalKopecks = 0;

  for (const item of items) {
    if (item.status === "matched") {
      quoteCount += 1;
      totalKopecks += item.lineTotalKopecks;
    }
  }

  return { quoteCount, totalKopecks };
}

export function buildRequestView(
  request: BuyerRequest,
  stage: ProcessingStage,
) {
  const index = getStageIndex(stage);
  const items =
    stage === "received"
      ? request.items.map(
          ({ id, clientName, quantity, unit }): RequestItem => ({
            id,
            clientName,
            quantity,
            unit,
            status: "pending",
            supplierName: null,
            supplierSku: null,
            unitPriceKopecks: null,
            lineTotalKopecks: null,
            shippingEta: null,
          }),
        )
      : request.items;
  const { quoteCount, totalKopecks } = summarizeItems(items);
  const pendingItems = items.filter(({ status }) => status === "pending");
  const invoiceReady = stage === "invoiced";
  const invoiceCount = `В счёте ${quoteCount} из ${items.length} позиций.`;
  const invoiceNote =
    pendingItems.length === 1
      ? `${invoiceCount} В этот счёт не входит: ${pendingItems[0].clientName}.`
      : invoiceCount;

  let offerNote = "Сумма может измениться после подбора оставшихся позиций.";
  if (quoteCount === 0) {
    offerNote = "Цены появятся после подбора товаров.";
  }
  if (invoiceReady) {
    offerNote = invoiceNote;
  }
  const paymentStatus =
    request.paymentStatus === "paid" ? "Оплачено" : "Ожидает оплаты";

  return {
    items,
    quoteCount,
    pendingCount: pendingItems.length,
    total: quoteCount === 0 ? "—" : formatMoney(totalKopecks),
    ...BUYER_ACTIONS[stage],
    stageLabel: STAGES[index].label,
    stages: STAGES.map(({ id, label }, position) => {
      const remainingState = position === index ? "current" : "upcoming";
      return {
        id,
        label,
        position: position + 1,
        state: position < index ? "complete" : remainingState,
      };
    }),
    paymentLabel: invoiceReady ? paymentStatus : "Счёт ещё не выставлен",
    invoiceUrl: invoiceReady
      ? `${import.meta.env.BASE_URL}${request.invoice.url.slice(1)}`
      : null,
    offerLabel: invoiceReady ? "Сумма по счёту" : "Предварительный итог",
    offerNote,
    unquotedItemLabel: invoiceReady ? "Не включён в счёт" : "Ожидает подбора",
    unquotedShippingLabel: invoiceReady ? "—" : "Уточняется",
  };
}

export function useRequest() {
  const load = useRequestStore((state) => state.load);
  const stage = useRequestStore((state) => state.stage);
  const attempt = useRequestStore((state) => state.attempt);
  const setStage = useRequestStore((state) => state.setStage);
  const setLoad = useRequestStore((state) => state.setLoad);
  const retry = useRequestStore((state) => state.retry);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRequest(): Promise<void> {
      try {
        const request = await fetchRequest(controller.signal);

        if (!controller.signal.aborted) {
          setLoad({ status: "ready", request });
        }
      } catch {
        if (!controller.signal.aborted) {
          setLoad({ status: "error" });
        }
      }
    }

    void loadRequest();
    return () => controller.abort();
  }, [attempt, setLoad]);

  function selectScenario(value: string): void {
    const nextStage = getScenarioStage(value);
    if (nextStage) {
      setStage(nextStage);
    }
  }

  return {
    load,
    retry,
    view:
      load.status === "ready" ? buildRequestView(load.request, stage) : null,
    selectScenario,
  };
}
