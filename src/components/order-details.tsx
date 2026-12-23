import type { buildRequestView } from "../hooks/use-request";
import type { BuyerRequest } from "../model/request";

type OrderDetailsProps = {
  request: BuyerRequest;
  view: ReturnType<typeof buildRequestView>;
};

export function OrderDetails({
  request,
  view,
}: OrderDetailsProps): React.JSX.Element {
  return (
    <aside className="order-details">
      <section
        className="panel panel-body order-summary"
        aria-labelledby="total-heading"
      >
        <h2 id="total-heading" className="text-sm font-bold text-muted">
          {view.offerLabel}
        </h2>
        <p
          className="mt-2 text-3xl font-bold tracking-tight tabular-nums"
          aria-live="polite"
        >
          {view.total}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {view.offerNote}
        </p>
        <dl className="mt-5 border-t border-line pt-4 text-sm">
          <dt className="text-muted">Оплата</dt>
          <dd className="mt-1 font-semibold">{view.paymentLabel}</dd>
        </dl>
        {view.invoiceUrl && (
          <a
            className="button button-primary mt-4 w-full"
            href={view.invoiceUrl}
            download={`invoice-${request.number}.pdf`}
          >
            Скачать счёт
            <span aria-hidden="true">↓</span>
          </a>
        )}
      </section>
      <section
        className="panel panel-body payer-details"
        aria-labelledby="payer-heading"
      >
        <h2 id="payer-heading" className="text-sm font-bold text-muted">
          Реквизиты плательщика
        </h2>
        <p className="mt-2 font-semibold">{request.payer.name}</p>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="detail-row">
            <dt>ИНН</dt>
            <dd>{request.payer.inn}</dd>
          </div>
          <div className="detail-row">
            <dt>КПП</dt>
            <dd>{request.payer.kpp}</dd>
          </div>
          <div className="detail-row">
            <dt>Адрес</dt>
            <dd>{request.payer.address}</dd>
          </div>
          <div className="detail-row">
            <dt>Почта</dt>
            <dd>{request.payer.email}</dd>
          </div>
        </dl>
      </section>
    </aside>
  );
}
