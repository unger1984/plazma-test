# Plazma buyer portal

## Scope

- Build a static React, TypeScript, Vite, and Tailwind CSS prototype for one buyer request.
- Use the supplied training materials and invoice. Keep the candidate portal link and token out of source, fixtures, and documentation.
- Keep request processing and payment status independent. Derive subtotals and totals from priced lines, and show unquoted lines as pending. Demo controls should switch between coherent request scenarios.
- Use semantic HTML. Show the buyer's current stage, next action, and whether they need to act. Check long item names, totals, and invoice download on desktop and mobile.

## Architecture

- Organize the single-page prototype by responsibility. Use the files below as their responsibilities are implemented. Keep Feature-Sliced Design and its reduced variants out of the structure.
- `src/store/request.store.ts` uses Zustand as the single source of truth for the current request and selected demo scenario. Keep state in memory and give the store explicit updates. Keep derived values out of the store.
- `src/hooks/use-request.ts` reads state through Zustand selectors and owns the buyer workflow: validated scenario selection, the preliminary total, and the buyer's next action. Use pure functions inside the hook module for calculations and transition rules that can be tested without React.
- `src/model/request.ts` defines request types, including separate processing and payment states. `src/api/request-api.ts` loads `public/data/order.json` over HTTP. Keep the fixture in JSON and derive demo stages in the hook. Serve the supplied invoice as a local PDF.
- `src/app.tsx` calls the request hook and composes the screen. Components under `src/components/` render the state through props and invoke callbacks supplied by the hook. Desktop and mobile layouts receive the same rows and totals.

## Frontend conventions

- Use kebab-case filenames, PascalCase for components and types, camelCase for functions and variables, UPPER_SNAKE_CASE for constants, and `is`, `has`, `can`, or `should` for booleans. Use named exports and `import type` for type-only imports. Group external imports before relative imports.
- Prefer guard clauses, pure calculations, explicit return types for public functions, and readable names. Use discriminated unions for distinct states and exhaustive checks when mapping them. Avoid mutation of arguments, unsafe casts, implicit coercion, and TypeScript or ESLint suppressions. Explain the reason for an exception in code.
- Handle each promise explicitly using async/await and try/catch when handling errors. Write Russian comments only where the reason is not apparent from the code.
- Declare shared colors, typography, and other visual tokens in the Tailwind theme. Reuse tokens and components for repeated UI.

## Verification and release

- Use pnpm and the Node version in `.nvmrc`. Run `pnpm check` before handoff. The local pre-commit hook and GitHub Actions run the same checks.
- Add focused tests for the partial quote total, valid scenario selection, and next actions across demo scenarios. Check the deployed HTTPS page and invoice with no session.
- Update the README when setup or deployment changes. Document how to run and publish the demo, status decisions, limits, and AI use.
- Commit, push, publish, and submit only when the user explicitly authorizes that action.
