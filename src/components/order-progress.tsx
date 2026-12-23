import type { buildRequestView } from "../hooks/use-request";
import type { ProcessingStage } from "../model/request";

type ProgressProps = Pick<
  ReturnType<typeof buildRequestView>,
  "stageLabel" | "stages" | "description" | "action" | "requiresAction"
> & { onSelectStage: (stage: ProcessingStage) => void };

export function OrderProgress({
  stageLabel,
  stages,
  description,
  action,
  requiresAction,
  onSelectStage,
}: ProgressProps): React.JSX.Element {
  return (
    <section className="panel" aria-labelledby="progress-heading">
      <div className="panel-body">
        <h2 className="text-sm font-bold text-muted" id="progress-heading">
          Ход обработки
        </h2>
        <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <p className="text-2xl font-bold tracking-tight">{stageLabel}</p>
          <p className="text-sm text-muted">{description}</p>
        </div>
        <p id="stage-hint" className="mt-5 text-xs text-muted">
          Выберите этап для просмотра.
        </p>
        <ol className="steps mt-2" aria-describedby="stage-hint">
          {stages.map(({ id, label, position, state }) => (
            <li key={id} className="flex min-w-0">
              <button
                type="button"
                className="step"
                data-state={state}
                aria-current={state === "current" ? "step" : undefined}
                aria-label={
                  state === "complete" ? `${label}, этап пройден` : undefined
                }
                onClick={() => onSelectStage(id)}
              >
                <span className="step-marker" aria-hidden="true">
                  {state === "complete" ? "✓" : position}
                </span>
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p
        className="next-action"
        data-action={requiresAction}
        aria-live="polite"
      >
        <span className="font-bold">
          {requiresAction ? "Ваш следующий шаг" : "Что дальше"}
        </span>
        <span>{action}</span>
      </p>
    </section>
  );
}
