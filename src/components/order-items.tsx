import type { RequestItem } from "../model/request";

type ItemsProps = {
  items: readonly RequestItem[];
  quoteCount: number;
  unquotedItemLabel: string;
  unquotedShippingLabel: string;
  formatMoney: (kopecks: number) => string;
};

export function OrderItems({
  items,
  quoteCount,
  unquotedItemLabel,
  unquotedShippingLabel,
  formatMoney,
}: ItemsProps): React.JSX.Element {
  return (
    <section className="panel order-items" aria-labelledby="items-heading">
      <div className="panel-body flex flex-wrap items-center justify-between gap-3">
        <h2 id="items-heading" className="text-lg font-bold">
          Товарные позиции
        </h2>
        <span className="pill">
          Подобрано {quoteCount} из {items.length}
        </span>
      </div>
      <table
        className="order-table"
        role="table"
        aria-labelledby="items-heading"
      >
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col">В заявке / предложение</th>
            <th scope="col">Кол-во</th>
            <th scope="col">Цена</th>
            <th scope="col">Сумма</th>
            <th scope="col">Отгрузка</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {items.map((item) => (
            <tr key={item.id} role="row">
              <td role="cell">
                <p className="font-semibold">{item.clientName}</p>
                {item.status === "matched" ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Предложение: {item.supplierName}
                  </p>
                ) : (
                  <p className="mt-1 text-xs font-semibold text-warning">
                    {unquotedItemLabel}
                  </p>
                )}
              </td>
              <td role="cell">
                <span className="mobile-label">Количество</span>
                {item.quantity} {item.unit}
              </td>
              <td role="cell">
                <span className="mobile-label">Цена</span>
                {item.unitPriceKopecks === null
                  ? "—"
                  : formatMoney(item.unitPriceKopecks)}
              </td>
              <td role="cell" className="font-semibold">
                <span className="mobile-label">Сумма</span>
                {item.lineTotalKopecks === null
                  ? "—"
                  : formatMoney(item.lineTotalKopecks)}
              </td>
              <td role="cell" className="text-xs leading-relaxed text-muted">
                <span className="mobile-label">Отгрузка</span>
                {item.status === "pending"
                  ? unquotedShippingLabel
                  : (item.shippingEta ?? "Уточняется")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
