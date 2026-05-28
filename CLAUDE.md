# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project

Angular 19 starter template for admin / back-office portals. JWT auth, role-based
guards, feature flags, and a library of Tailwind UI primitives.

## Stack

- Angular 19, standalone components, signals, control-flow syntax (`@if`/`@for`)
- TailwindCSS 3 with a brand palette in `tailwind.config.js`
- `@angular/cdk` for headless behaviour only. **No Angular Material.**
- `lucide-angular` for icons
- `@jsverse/transloco` for i18n (wired up but not yet used)
- `ng-apexcharts` for charts when needed
- Karma + Jasmine for tests, headless Chrome, MSW available for HTTP mocking

## Layout

```
src/app/
  app.{component,config,routes}.ts
  core/
    auth/                    # JWT service, HTTP interceptor, guards (auth, no-auth, role)
    flags/                   # feature flags service, directive, guard
  shared/
    components/              # Tailwind UI primitives + back-office layout/sidebar/topbar/footer
    services/                # confirm, toast, api-error
    data/                    # static reference data (countries)
  modules/
    auth/                    # sign-in, sign-up, forgot/reset password, verify email
    landing/                 # public marketing/landing page (replace per project)
    secure/                  # authenticated app
      client/dashboard/      # placeholder dashboard
      admin/users/           # users admin (list, invite, suspend/reactivate)
      admin/flags/           # feature flags admin
      secure.routes.ts
```

## Commands

```bash
npm start              # dev server at http://localhost:4200
npm run build          # production build
npm run lint           # eslint
npm run typecheck      # tsc --noEmit -p tsconfig.app.json
npm test               # karma + jasmine, headless Chrome, with coverage
```

## Critical patterns

### Standalone components only
Every component sets `standalone: true` and imports its dependencies directly.
No NgModules. Lazy routes via `loadComponent` / `loadChildren`.

### Selector prefix is `app-`
Configured in `angular.json` (`prefix: app`) and enforced by ESLint.
Attribute directives use camelCase `app...`.

### UI primitives in `shared/components/`
Build new ones with Tailwind classes; reach for `@angular/cdk` for headless
behaviour (overlay, focus-trap, a11y); icons from `lucide-angular`.
**Do not add Angular Material.**

### Tailwind theme is the source of truth for design tokens
`brand` and `navy` palettes in `tailwind.config.js`. Per-project, replace
these palettes; component templates already reference them by name.

### Auth model
`AuthService` in `core/auth/` is signal-based. JWT stored in `localStorage`
under `app.access_token`. Payload is decoded for `sub`, `email`, `userType`
(`CLIENT` | `STAFF`), and optional `role`. The `authInterceptor` attaches the
token to every outgoing request.

Route guards:
- `authGuard` — requires a token
- `noAuthGuard` — redirects authed users away from sign-in/sign-up
- `roleGuard(['ADMIN', ...])` — requires a specific role

### Feature flags
`FlagsService` bootstraps from `GET /flags` on app init (only when authed) and
again after login. Use the `*appFeatureFlag` directive or `featureFlagGuard`
to gate features.

## Path aliases (`tsconfig.json`)

- `@core/*` → `src/app/core/*`
- `@shared/*` → `src/app/shared/*`
- `@modules/*` → `src/app/modules/*`
- `@env/*` → `src/environments/*`

## Per-project setup checklist

Things to change when starting a new project from this template:

1. `package.json` — `name`
2. `angular.json` — `projects` key (`admin-portal` by default), `outputPath`
3. `src/index.html` — `<title>`
4. `src/environments/environment*.ts` — `apiUrl`
5. `tailwind.config.js` — `brand` and `navy` color palettes
6. `src/assets/brand/` — drop logo files (see folder README)
7. Brand strings in layout components:
   - `src/app/shared/components/back-office-sidebar/back-office-sidebar.component.ts` (`PRODUCT_NAME`)
   - `src/app/shared/components/back-office-footer/back-office-footer.component.ts` (`PRODUCT_NAME`, `COMPANY_NAME`)
   - `src/app/shared/components/client-layout/client-layout.component.ts` (`PRODUCT_NAME`, `COMPANY_NAME`)
   - `src/app/modules/landing/landing.component.ts` (`PRODUCT_NAME`, `COMPANY_NAME`)
8. `src/app/modules/secure/admin/users/users-admin.service.ts` — `StaffRole` union (default: `'ADMIN' | 'STAFF' | 'VIEWER'`); then update the role chips and `ROLE_LABELS` in `users-admin.component.ts` and the `ROLES` array in `invite-user-dialog.component.ts` to match.
9. Decide on the landing page — generic placeholder under `modules/landing/`. Either replace with project marketing content or remove the route in `app.routes.ts`.

## Backend contract

The auth/users/flags scaffolding expects:

- `POST /auth/login`, `/auth/sign-up`, `/auth/password-reset/{request,confirm}`, `/auth/verify-email`, `/auth/verify-email/resend`
- `GET /flags` (JWT-protected) returning a map of `{ key: enabled }`
- `GET /users`, `POST /users/invite`, `PATCH /users/:id/deactivate`, `PATCH /users/:id/reactivate`

JWT payload: `sub`, `email`, `userType` (`'CLIENT' | 'STAFF'`), optional `role`.
