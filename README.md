# Admin Portal Template

An opinionated Angular 19 starter for back-office / admin portals.

Standalone components throughout. Tailwind for styling. JWT auth scaffolding,
role-based route guards, feature flags, and a library of UI primitives
(table, modal, tabs, filter bar, bulk action bar, KPI card, toast, etc.) —
all built with `@angular/cdk` for headless behaviour. **No Angular Material.**

## Use as a template

Click **Use this template** on GitHub to create a new repo, then:

```bash
git clone <your-new-repo>
cd <your-new-repo>
npm install
npm start              # http://localhost:4200
```

## Configure for your project

These are the things you'll typically change first:

| File | What to change |
| --- | --- |
| `package.json` | `name` |
| `angular.json` | `projects` key (default: `admin-portal`), `prefix` (default: `app`), `outputPath` |
| `src/index.html` | `<title>` |
| `tailwind.config.js` | `brand` and `navy` color palettes |
| `src/environments/environment*.ts` | `apiUrl` |
| `src/assets/brand/` | drop your logo files (see `README.md` in that folder) |
| Layout components | brand name in `src/app/shared/components/{back-office-sidebar,back-office-footer,client-layout}/` |
| `src/app/modules/secure/admin/users/users-admin.service.ts` | `StaffRole` union — replace with your project's roles |

## Structure

```
src/app/
  app.{component,config,routes}.ts
  core/
    auth/                    # JWT auth: service, interceptor, guards (auth, no-auth, role)
    flags/                   # feature flags: service, directive, guard
  shared/
    components/              # Tailwind UI primitives + back-office layout, sidebar, topbar, footer
    services/                # confirm, toast, api-error
    data/                    # static reference data (countries, etc.)
  modules/
    auth/                    # sign-in, sign-up, forgot/reset password, verify email
    landing/                 # public landing page (replace or remove)
    secure/                  # authenticated app
      client/dashboard/      # placeholder dashboard
      admin/users/           # users admin (list, invite, suspend/reactivate)
      admin/flags/           # feature flags admin
      secure.routes.ts
```

## Backend contract

The auth scaffold expects a JWT-issuing backend at `environment.apiUrl` with
these endpoints:

- `POST /auth/login` → `{ accessToken }`
- `POST /auth/sign-up`
- `POST /auth/password-reset/request`
- `POST /auth/password-reset/confirm`
- `POST /auth/verify-email`
- `POST /auth/verify-email/resend`
- `GET /flags` (requires JWT) → feature flags map
- `GET /users` / `POST /users/invite` / `PATCH /users/:id/(de|re)activate`

The JWT payload should include `sub`, `email`, `userType` (`CLIENT` | `STAFF`),
and optionally `role` — see `src/app/core/auth/auth.service.ts`.

## Commands

```bash
npm start              # dev server (http://localhost:4200)
npm run build          # production build
npm run lint           # eslint
npm run typecheck      # tsc --noEmit
npm test               # karma + jasmine, headless Chrome, with coverage
```

## Tech

- Angular 19, standalone components, signals
- TailwindCSS 3
- `@angular/cdk` (headless behaviour only)
- `lucide-angular` (icons)
- `@jsverse/transloco` (i18n, optional — wire up when needed)
- `ng-apexcharts` (charts, optional)
- `msw` (mock service worker, available for tests)
