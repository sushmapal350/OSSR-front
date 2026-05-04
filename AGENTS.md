# AGENTS.md

Guidelines for AI coding agents contributing to this Angular repository.

## 1) Mission and Constraints

- Keep changes **small, surgical, and consistent** with current architecture.
- Prefer fixing root causes over adding compatibility layers.
- Do not introduce broad refactors unless explicitly requested.
- Preserve existing route URLs and public-facing content structure.

## 2) Tech Stack Snapshot

- Angular 21.2 application (`@angular/build:application`)
- TypeScript 5.9 with strict compiler settings (`strict`, strict templates/injection)
- SCSS styling with include path `src/scss` (configured in `angular.json`)
- Global stylesheet entry is `src/scss/styles.scss` (also bridged by `src/styles.scss`)
- Bootstrap 5 + Font Awesome are imported in `src/scss/_vendors.scss`
- Unit tests run via `ng test` using `@angular/build:unit-test` (Vitest-backed)
- CLI defaults: component style is `scss`, project prefix is `app`, package manager is `npm`

## 3) Repository Architecture

- App shell is bootstrapped in `src/main.ts` with `bootstrapApplication(App, appConfig)`.
- Root component (`src/app/app.ts`) is standalone and renders layout shell (`header` + `router-outlet` + `footer`).
- Top-level lazy loading is defined in `src/app/app.routes.ts`.
- Main feature areas live under `src/app/features/*` and mostly use `FeatureModule + FeatureRoutingModule`.
- Shared reusable UI/directives live in `src/app/shared`.
- Core cross-app layout/services live in `src/app/core`.

### Current architecture reality (important)

- The project uses a mixed style: standalone app shell + mostly NgModule-driven feature areas.
- `SharedModule` imports/exports standalone shared pieces (`ServicesSidebarComponent`, `CountUpOnViewDirective`) alongside `CommonModule` and `RouterModule`.
- `ContactComponent` in `features/contact/pages/contact` is standalone and routed from `ContactRoutingModule`.
- Treat this mixed style as intentional legacy state; avoid broad conversion unless explicitly requested.

### Feature shape (canonical)

For each feature (example: `home`, `about`, `career`):

1. `feature.module.ts` imports `SharedModule` and `FeatureRoutingModule`
2. `feature-routing.module.ts` defines feature-local routes with `RouterModule.forChild(...)`
3. Page components live in `pages/<page-name>/`

### Services feature

- `src/app/features/services/services.module.ts` declares multiple service pages.
- `services-routing.module.ts` owns all service detail routes.
- Sidebar service links are centralized in `SiteDataService.serviceLinks`.

## 4) Routing Conventions

- Keep top-level lazy routes in `src/app/app.routes.ts`.
- Keep feature-specific child routes inside each feature routing module.
- Maintain slug consistency between:
  - route path
  - component folder name
  - `SiteDataService.serviceLinks[].route`
- Preserve wildcard redirect behavior (`{ path: '**', redirectTo: '' }`) unless requested otherwise.

## 5) Component and Module Conventions

- Most feature components are **NgModule-declared** and declared in feature/core modules.
- The app shell component (`App`) and a few feature/shared pieces are standalone.
- `SharedModule` exports `CommonModule`, `RouterModule`, and shared standalone component/directive entries.
- Current codebase has mixed routing patterns (for example `ContactComponent` standalone + routed from feature module). Treat this as legacy/mixed state:
  - Do not convert broad areas between standalone/module styles unless explicitly requested.
  - For new work, follow the dominant pattern in the target feature.

## 6) Styling and UI Rules

- Use Bootstrap utility/layout classes first.
- Place global styles/tokens in `src/styles.scss` only when truly cross-cutting.
- Keep component-specific SCSS in local `*.component.scss` files.
- Reuse existing classes/visual patterns (for example `.page-hero`, `.page-section`, `.btn-red2`) instead of introducing near-duplicates.
- Do not add new CSS frameworks.

## 7) Data and Shared Logic Conventions

- `SiteDataService` is the central source for reusable site navigation/service metadata.
- If adding/removing service pages, update all of:
  - service component files under `features/services/pages/...`
  - `ServicesModule` declarations
  - `ServicesRoutingModule` route entries
  - `SiteDataService.serviceLinks`
  - any header/footer/sidebar rendering assumptions

## 8) Testing and Validation Expectations

Before finishing a non-trivial change, run:

1. `npm run build` (or `ng build`)
2. `npm run test` (or `ng test`) when tests are impacted

Validation notes for this repo:

- Build/test scripts are `npm run build`, `npm run start`, and `npm run test` (from `package.json`).
- `ng test` uses the Angular unit-test builder with Vitest dependencies in `devDependencies`.

Notes:

- Existing tests may not fully reflect current templates/content (e.g., scaffold-style assertions). Avoid unrelated test rewrites unless requested.
- If you touch routed templates/components, prioritize compile/build verification.

Validation matrix:

- Docs-only or comment-only change: no build required.
- Template/SCSS/TypeScript logic change: run `npm run build`.
- Behavior change or touched specs/tests: run `npm run build` and `npm run test`.

## 9) Safe Change Workflow for Agents

1. Identify impacted feature boundary (`core`, `shared`, or specific `features/<name>`).
2. Update minimal files required to satisfy the request.
3. Keep naming and folder conventions consistent with existing feature pages.
4. Verify route + nav consistency when URLs/pages are involved.
5. Run targeted validation (`build` and relevant tests).
6. Summarize changes, risks, and any follow-up required.                                                                                                                                                                    

Execution defaults:

- Prefer project scripts (`npm run build`, `npm run test`, `npm run start`) over ad-hoc CLI invocations.
- Keep edits small and localized; avoid opportunistic formatting-only churn.
- If requirements are ambiguous, choose the smallest change that satisfies the request and preserves current behavior.

## 10) Guardrails (Do / Don’t)

### Do

- Follow existing Angular style and file naming patterns.
- Prefer reuse through `SharedModule`, `CoreModule`, and `SiteDataService`.
- Keep imports clean and localize scope of changes.

### Don’t

- Don’t perform opportunistic large refactors.
- Don’t change URL slugs without updating all route consumers.
- Don’t duplicate service link definitions across components.
- Don’t introduce new architectural paradigms unless explicitly requested.

## 11) Common Task Playbooks

### Add a new non-service feature page

1. Create component under `src/app/features/<feature>/pages/<page>/`.
2. Declare component in `<feature>.module.ts` (if module-declared pattern).
3. Add route in `<feature>-routing.module.ts`.
4. Add navigation links only where requested (header/footer/etc.).

### Add a new services detail page

1. Add page component under `src/app/features/services/pages/<slug>/`.
2. Declare in `services.module.ts`.
3. Add path in `services-routing.module.ts`.
4. Add label/route entry in `SiteDataService.serviceLinks`.
5. Confirm sidebar/header/footer render expected link.

---

When requirements are ambiguous, choose the **simplest implementation consistent with existing feature patterns** and avoid architecture churn.