import { OrderDetails } from "./components/order-details";
import { OrderItems } from "./components/order-items";
import { OrderProgress } from "./components/order-progress";
import { formatMoney, useRequest } from "./hooks/use-request";

export function App(): React.JSX.Element {
  const { load, view, retry, selectScenario } = useRequest();

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="page flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="flex items-center gap-2 font-bold">
            <span className="brand-mark" aria-hidden="true">
              П
            </span>
            Кабинет покупателя
          </p>
        </div>
      </header>
      <main className="page py-7 sm:py-10">
        {load.status === "loading" && <p role="status">Загружаем заявку…</p>}
        {load.status === "error" && (
          <section className="panel panel-body">
            <p role="alert">Не удалось загрузить заявку.</p>
            <button type="button" className="button mt-4" onClick={retry}>
              Повторить
            </button>
          </section>
        )}
        {load.status === "ready" && view && (
          <>
            <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
              Заявка №{load.request.number}
            </h1>
            <OrderProgress
              stageLabel={view.stageLabel}
              stages={view.stages}
              description={view.description}
              action={view.action}
              requiresAction={view.requiresAction}
              onSelectStage={selectScenario}
            />
            <div className="content-grid mt-5">
              <OrderDetails request={load.request} view={view} />
              <OrderItems
                items={view.items}
                quoteCount={view.quoteCount}
                unquotedItemLabel={view.unquotedItemLabel}
                unquotedShippingLabel={view.unquotedShippingLabel}
                formatMoney={formatMoney}
              />
            </div>
          </>
        )}
      </main>
    </>
  );
}
