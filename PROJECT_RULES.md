# PROJECT_RULES.md

## Project Identity

### Name and Description

- **Project name:** branded-short-links
- **Description:** Branded short links on Cloudflare Workers, with server-side analytics you host yourself.
- **Primary languages:** TypeScript, Swift, Kotlin
- **Frameworks / runtimes:** Cloudflare Workers and Cloudflare D1, Node.js CLI, SwiftUI (iOS and macOS), Android, and Docusaurus documentation

### Repository URL

- **URL:** https://github.com/cbnventures/branded-short-links

## Repository Structure

### Repository Layout

```
branded-short-links/
├── .changelog/                    — Pending Nova changelog entries
├── .github/                       — Nova-generated workflows, issue forms, and funding
├── apps/
│   ├── android/                   — Native Android client and Gradle wrapper
│   ├── apple/                     — Shared iOS and macOS SwiftUI application
│   └── docs/                      — Docusaurus documentation site
├── assets/                        — App Store Connect and Google Play Console store assets
├── conventions/                   — Nova-generated coding conventions
├── packages/
│   └── branded-short-links/       — Published CLI and Cloudflare Worker package
├── scripts/                       — Root development, packaging, and log helpers
├── tests/                         — Root tooling and package-script contracts
├── config.sample.json             — User configuration example
├── nova.config.json               — Project identity, workspaces, recipes, and workflows
└── package.json                   — Private npm workspace coordinator
```

### Source Structure

- `packages/branded-short-links/src/worker/` — Cloudflare Worker: request routing, redirects, trackers, notifications, the app API (Config and Database mode), D1 access, edge caching, and access-key checks.
- `packages/branded-short-links/src/worker/landing/` — Branded HTML pages (landing, redirect, and 404).
- `packages/branded-short-links/src/cli/` — Commander entry point for the `branded-short-links` / `bsl` binary.
- `packages/branded-short-links/src/cli/commands/` — One module per command area: access tokens, links and trackers, notifiers, settings, validation, Wrangler config generation, deploy, Database mode, and their shared helpers.
- `packages/branded-short-links/src/cli/menu/` — Interactive management menus.
- `packages/branded-short-links/src/lib/` — Shared schemas, regex, enumerations, notification payloads, package-runtime resolution, and the third-party adapters (Cloudflare API, public DNS, Wrangler, and the deployed Worker's API and session routes).
- `packages/branded-short-links/src/lib/notifiers/` — One adapter per notifier service plus the registry that picks one.
- `packages/branded-short-links/migrations/` — D1 migrations for the content database (`content/`) and the auth database (`auth/`).
- `apps/apple/Sources/` — SwiftUI code split into `App`, `Shared` (models, services, controllers, components, helpers), `iOS`, and `MacOS`.
- `apps/apple/Tests/` — Apple unit tests.
- `apps/apple/StoreKit/` — StoreKit configuration for the in-app purchase.
- `apps/apple/scripts/`, `apps/android/scripts/` — Node wrappers that run XcodeGen, Xcode, and Gradle for the workspace scripts, plus screenshot scripts.
- `apps/android/app/src/` — Android `main` (data, UI, theme, billing, helpers), `debug` and `release` screenshot fixtures, and `test`.
- `apps/docs/docs/` — Documentation pages grouped into getting started, configuration, deployment, and reference.
- `apps/docs/blog/` — Project blog posts.
- `apps/docs/src/` — Site pages, tests, and types.
- `scripts/lib/` — Helpers shared by the root scripts.

### Key Files

| File                                                           | Purpose                                               | When to modify                                                    |
|----------------------------------------------------------------|-------------------------------------------------------|-------------------------------------------------------------------|
| `packages/branded-short-links/src/worker/index.ts`             | Worker entry point; picks Config or Database mode     | Changing exported Worker handlers                                 |
| `packages/branded-short-links/src/worker/handlers.ts`          | Config-mode request and redirect flow                 | Changing request routing or shortcode behavior                    |
| `packages/branded-short-links/src/worker/database-handlers.ts` | Database-mode request flow, click counting, and cache | Changing Database-mode routing                                    |
| `packages/branded-short-links/src/worker/trackers.ts`          | Tracker dispatcher                                    | Adding or changing tracker types                                  |
| `packages/branded-short-links/src/cli/index.ts`                | CLI entry point                                       | Adding or changing CLI commands                                   |
| `packages/branded-short-links/src/cli/commands/generate.ts`    | `wrangler.toml` generation                            | Changing Worker bindings, triggers, or routes                     |
| `packages/branded-short-links/src/cli/menu/interactive.ts`     | Interactive management UI                             | Changing the guided menu flow                                     |
| `packages/branded-short-links/src/lib/schema.ts`               | Configuration and API schemas                         | Changing the user configuration contract                          |
| `packages/branded-short-links/src/lib/notifiers/registry.ts`   | Notifier selection                                    | Adding a notifier service                                         |
| `apps/apple/project.yml`                                       | Apple project definition                              | Changing native Apple targets or build settings                   |
| `apps/android/app/build.gradle.kts`                            | Android application config                            | Changing Android build or application metadata                    |
| `apps/docs/docusaurus.config.ts`                               | Documentation config                                  | Changing site metadata, search, or deployment                     |
| `config.sample.json`                                           | Sample configuration                                  | Changing the user configuration contract                          |
| `nova.config.json`                                             | Nova source of truth                                  | Changing workspaces, recipes, workflows, or environment variables |

## Build and Tooling

### Prerequisites

| Tool               | Version source                                             | Purpose                                                       |
|--------------------|------------------------------------------------------------|---------------------------------------------------------------|
| Node.js            | Root `package.json` `engines`                              | Runtime, CLI, documentation, and build                        |
| npm                | Root `package.json` `packageManager`                       | Package manager and workspace orchestration                   |
| Wrangler           | `packages/branded-short-links/package.json` dependency pin | Cloudflare Workers development, D1 migrations, and deployment |
| Xcode and XcodeGen | `apps/apple/project.yml`                                   | Native Apple application                                      |
| Android toolchain  | `apps/android/gradle/` version catalog                     | Native Android application                                    |

### Commands

| Command             | What it does                                                       |
|---------------------|--------------------------------------------------------------------|
| `npm install`       | Install every workspace dependency                                 |
| `npm run dev`       | Run available workspace development processes                      |
| `npm run prod`      | Run available compiled production processes                        |
| `npm run manage`    | Launch the package's interactive configuration UI                  |
| `npm run tail`      | Stream Cloudflare Worker logs and append them to `tail-logs.jsonl` |
| `npm run check`     | Run root and workspace linting, type checks, and tests             |
| `npm run build`     | Build the package, native clients, and documentation               |
| `npm run deploy`    | Validate, generate Worker configuration, and deploy                |
| `npm run clean`     | Remove root and workspace build output                             |
| `npm run changelog` | Record or release Nova changelog entries                           |
| `npm run recipes`   | Apply enabled Nova recipes across the repository                   |

### Environment Variables

| Variable                            | Required                          | Sensitive | Purpose                                                                                                                                                                                         |
|-------------------------------------|-----------------------------------|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `NODE_ENV`                          | No                                | No        | Node.js mode; set in the Nova-generated `.env.sample` and by the root scripts                                                                                                                   |
| `LOG_LEVEL`                         | No                                | No        | Nova CLI log level                                                                                                                                                                              |
| `LOG_TIME`                          | No                                | No        | Nova CLI log timestamps                                                                                                                                                                         |
| `CLOUDFLARE_API_TOKEN`              | Yes, for deploy and Database mode | Yes       | Cloudflare API token. Declared in `nova.config.json`; the CLI reads it from the environment or the `.env` in its config folder                                                                  |
| `CLOUDFLARE_ACCOUNT_ID`             | No                                | No        | Picks the Cloudflare account for a Worker without `base_domain` when the token reaches several. Declared in `nova.config.json`; read from the `.env` in its config folder, then the environment |
| `BSL_TOKEN_PEPPER`                  | Yes, in Database mode             | Yes       | Hashes access keys. The CLI writes it to the `.env` in its config folder and uploads it as a Worker secret                                                                                      |
| `ANDROID_HOME` / `ANDROID_SDK_ROOT` | No                                | No        | Android SDK location for the Android workspace scripts; standard locations are used when unset                                                                                                  |

## Workspace Rules

### Workspace Inventory

Workspaces, roles, and policies are defined under `workspaces` in `nova.config.json`.

| Workspace                                            | Role    | Policy        | Responsibility                                    |
|------------------------------------------------------|---------|---------------|---------------------------------------------------|
| `./` (`branded-short-links-project`)                 | project | freezable     | Root orchestration, scripts, and repository tests |
| `./packages/branded-short-links`                     | package | distributable | Published CLI and Cloudflare Worker               |
| `./apps/apple` (`branded-short-links-app-apple`)     | app     | trackable     | iOS and macOS app                                 |
| `./apps/android` (`branded-short-links-app-android`) | app     | trackable     | Android app                                       |
| `./apps/docs` (`branded-short-links-docs`)           | docs    | freezable     | Documentation site                                |

### Versioning and Release Model

All workspaces release together under one semver version (`settings.lockStepVersioning` and `settings.versionStrategy` in `nova.config.json`). Changelog sections follow `settings.changelog.workspaceOrder`.

### Manifest and Configuration Rules

<!-- Record repository-specific rules for manifests and configuration files, including canonical ordering, ownership, and normalization behavior. -->

### Naming Conventions

| Entity       | Convention             | Example                                    |
|--------------|------------------------|--------------------------------------------|
| Config keys  | snake_case             | `base_domain`, `fallback_url`, `shortcode` |
| Link names   | user-defined free text | `"github"`, `"linkedin"`, `"resume"`       |
| CLI commands | kebab-case noun        | `links`, `trackers`, `database`            |

### Do / Don't

**Do:**
- Keep Worker code (`src/worker/`) and CLI code (`src/cli/`) cleanly separated. They run on different runtimes (Cloudflare Workers vs Node.js).
- Mask sensitive values (tokens, API keys, measurement IDs) in any user-visible output.
- Fire trackers directly via server-side APIs. No client-side JavaScript or GTM.
- Keep third-party API code (URLs, auth, request and response shapes) inside its adapter: `lib/cloudflare.ts` for the Cloudflare API, `lib/public-dns.ts` for public DNS lookups, `lib/wrangler.ts` for the Wrangler CLI, `lib/worker-api.ts` and `lib/worker-session.ts` for a deployed Worker, one file per notifier service in `lib/notifiers/`, and `worker/trackers.ts` for trackers. Deploy, the Worker, and CLI commands only call the adapters' project-owned methods, and pick a notifier through `lib/notifiers/registry.ts`.

**Don't:**
- Don't put Cloudflare-specific settings (compatibility_date, routes, bindings) in the user-facing config. `generate` writes them to `wrangler.toml`.
- Don't commit `config.json`, `config.backup-*.json`, `wrangler.toml`, or `tail-logs.jsonl`. All are gitignored. Only `config.sample.json` is committed.
- Don't expose API keys, measurement IDs, or access tokens in landing page debug output or response output.
- Don't silently swallow tracker failures. Log errors and continue with remaining trackers.

## Architecture and Data

### Architecture

```
HTTP Request (Cloudflare Worker)
  |
  v
Reserved /__bsl/ app API  or  Match Shortcode -> Fire Trackers (background) -> Redirect

CLI (Node.js)
  |
  v
Interactive Menu / Direct Commands -> Config Read/Write -> Validate -> Generate wrangler.toml -> Deploy
                                   -> Database mode: Worker app API (live changes) and D1 migrations
```

The Worker runs in Config mode (links bundled from `config.json` at deploy time) or Database mode (links, trackers, and access tokens in the `BSL_DB` and `BSL_AUTH_DB` D1 bindings). Paths under `/__bsl/` belong to the app API in both modes and never reach a shortcode lookup. The CLI owns `config.json` and the generated `wrangler.toml`; in Database mode it changes content through the deployed Worker's app API.

### Data Flow and Ownership

1. **Receive** — The request arrives at the Worker, which picks Config or Database mode. Module: `src/worker/index.ts`.
2. **Reserved paths** — `/__bsl/` paths go to the app API; unknown ones get a JSON 404. Modules: `src/worker/app-api*.ts`, `src/worker/database-app-api*.ts`.
3. **Match shortcode** — The path is matched against link items. With no match, the Worker redirects to the fallback URL; without one, the root serves the landing page and other paths the 404 page, and an `unknown-short-link` notification is sent. Modules: `src/worker/handlers.ts`, `src/worker/database-handlers.ts`.
4. **Fire trackers** — Every configured tracker fires in the background. Module: `src/worker/trackers.ts`.
5. **Redirect** — The Worker returns a redirect with the link's HTTP status.
6. **Clicks (Database mode)** — Daily click counts are buffered and written to D1; a daily cron deletes rows older than the 400-day retention. Module: `src/worker/database.ts`.

### Error Strategy

| Layer              | Strategy                                                                                                                                                                                                 |
|--------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Worker entry point | Config is validated once at startup. An invalid config returns an error response and sends an invalid-configuration notification.                                                                        |
| Shortcode matching | No match redirects to the fallback URL; without one, the root serves the landing page and other paths return 404. Unknown `/__bsl/` paths return a JSON 404. Methods other than GET and HEAD return 405. |
| Database mode      | A D1 failure serves the cached answer or the fallback, never a 5xx.                                                                                                                                      |
| Tracker firing     | All trackers fire in parallel via `Promise.allSettled`. Failures are logged and notified and never block the redirect.                                                                                   |
| Individual tracker | Each tracker type handles its own errors. Failed trackers don't affect other trackers or the redirect.                                                                                                   |
| CLI                | Errors are caught at command level, printed with Chalk, and set a non-zero exit code.                                                                                                                    |
| Config validation  | Zod schemas on load, plus checks for duplicate shortcodes, tracker names, and notifier names.                                                                                                            |

## Project Guardrails

### Security, Privacy, and Secrets

<!-- Record authentication, authorization, secret-storage, privacy, and sensitive-data rules that contributors must preserve. -->

### Platform and Domain Rules

<!-- Record rules imposed by the project's platforms or domain. Use fourth-level subsections here when different platforms need separate rules. -->

### Compatibility

<!-- Identify supported environments and compatibility contracts by referencing their authoritative declarations rather than copying mutable versions. -->

## Testing and Verification

### Test Strategy

<!-- Describe what is tested at each layer and which behaviors require regression coverage. -->

### Required Verification

<!-- List the checks required for documentation, implementation, packaging, and release changes. Reference commands defined under Build and Tooling. -->

## Documentation and Ownership

### Documentation Structure

- **Framework:** Docusaurus via `@cbnventures/docusaurus-preset-nova`
- **Source directory:** `apps/docs/`
- **Build output:** `apps/docs/build/`

Translation maintenance uses the docs workspace's `i18n` script, which has no root equivalent.

### Ownership and Maintenance

Nova-generated files are changed through `nova.config.json` and regenerated, never hand-edited:

| File                      | Source                                                                        |
|---------------------------|-------------------------------------------------------------------------------|
| `README.md` files         | `nova generate must-haves read-me`                                            |
| `.env.sample`             | `nova generate must-haves dotenv`                                             |
| `.gitignore`              | `nova generate must-haves ignore-files` (`ignoreFiles` in `nova.config.json`) |
| `.github/workflows/`      | `nova generate github workflows` (`workflows` in `nova.config.json`)          |
| `.github/ISSUE_TEMPLATE/` | `nova generate github issue-template`                                         |
| `.github/FUNDING.yml`     | `nova generate github funding`                                                |
| `CHANGELOG.md` files      | `npm run changelog`                                                           |

When the config schema changes, update `config.sample.json` and the configuration docs together with `lib/schema.ts`.

## Publishing and Deployment

### Release Process

<!-- Describe only the release steps unique to this repository, without embedding a release number or a mutable tool version. The general release flow lives in conventions/nova.md; commit, tag, push, publish, and deployment remain user decisions. -->

### CI/CD Workflows

| Workflow file                                       | Trigger                                                 | What it does                                                                                      |
|-----------------------------------------------------|---------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| `nova-check-sponsor-gated-issues-sponsor-check.yml` | Issue opened or closed, issue comment created or edited | Apply GitHub Sponsors-based support policy                                                        |
| `nova-lock-inactive-issues-lock-inactive.yml`       | Weekly cron or manual                                   | Lock inactive issues and pull requests                                                            |
| `nova-publish-project.yml`                          | `v*` tag push or manual                                 | Check, build, publish the package to npm and GitHub Packages, and deploy docs to Cloudflare Pages |

### Environments

| Environment        | URL / Identifier                                                                                              | Purpose                                 |
|--------------------|---------------------------------------------------------------------------------------------------------------|-----------------------------------------|
| Cloudflare Workers | Custom domain from `settings.base_domain` in `config.json`, or the Worker's `workers.dev` address without one | URL shortener and redirector            |
| Cloudflare D1      | `<worker_name>-db` and `<worker_name>-auth`                                                                   | Database-mode content and access tokens |
| npm                | `branded-short-links`                                                                                         | Published CLI and Worker package        |
| GitHub Packages    | `branded-short-links`                                                                                         | Published CLI and Worker package        |
| Cloudflare Pages   | https://bsl.cbnventures.io/                                                                                   | Documentation site                      |

## Additional Project Rules

<!--
Place genuinely repository-specific enforceable rules here under descriptive third-level headings.
Do not create additional second-level sections. Prefer a canonical section above whenever one fits,
move future intentions to VISION.md, and leave historical context to git and the changelog.
-->
