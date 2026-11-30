# PROJECT_RULES.md

## Project Identity

### Name and Description

- **Project name:** branded-short-links
- **Description:** A short link manager for branded links with direct analytics tracking running on Cloudflare Workers.
- **Primary language:** TypeScript
- **Framework / runtime:** Cloudflare Workers and Node.js CLI, with native Apple and Android clients plus Docusaurus documentation

### Repository URL

- **URL:** https://github.com/cbnventures/branded-short-links

## Repository Structure

### Repository Layout

```
branded-short-links/
├── .github/                       — Nova-generated workflows and repository forms
├── apps/
│   ├── android/                   — Native Android client and Gradle wrapper
│   ├── apple/                     — Shared iOS and macOS SwiftUI application
│   └── docs/                      — Docusaurus documentation site
├── packages/
│   └── branded-short-links/       — Published CLI and Cloudflare Worker package
├── scripts/                       — Root development, packaging, and log helpers
├── tests/                         — Root tooling and package-script contracts
├── config.sample.json             — User configuration example
├── nova.config.json               — Project identity, workspaces, recipes, and workflows
├── package.json                   — Private npm workspace coordinator
└── README.md                      — Nova-generated project overview
```

### Source Structure

```
packages/branded-short-links/src/
├── worker/
│   ├── index.ts                — Worker entry point
│   ├── handlers.ts             — Request routing and redirect behavior
│   ├── trackers.ts             — Analytics and notification integrations
│   ├── app-api.ts              — Native client API surface
│   └── landing/page.ts         — Branded landing page
├── cli/
│   ├── index.ts                — Commander entry point
│   ├── commands/
│   │   ├── access.ts           — App-access token management
│   │   ├── config-io.ts        — Configuration import and export
│   │   ├── deploy.ts           — Worker deployment
│   │   ├── generate.ts         — Wrangler configuration generation
│   │   ├── links.ts            — Link management
│   │   ├── settings.ts         — Global settings
│   │   ├── trackers.ts         — Tracker management
│   │   └── validate.ts         — Configuration validation
│   └── menu/interactive.ts     — Interactive management UI
├── lib/
│   ├── schema.ts               — Zod configuration and API response schemas
│   ├── regex.ts                — Shared regex patterns
│   ├── item.ts                 — Shared enumerations and item data
│   ├── cloudflare.ts           — Cloudflare API client (token, zone, permissions, custom domains)
│   ├── public-dns.ts           — Public DNS over HTTPS adapter (custom domain readiness)
│   ├── notification.ts         — Versioned notification payloads
│   ├── notifiers/              — Notifier interface: one file per service, registry.ts picks one
│   └── package-runtime.ts      — Installed-package path and version resolution
├── types/                      — Declarations mirroring package source
└── tests/                      — Package tests mirroring runtime behavior
```

### Key Files

| File                                                       | Purpose                    | When to modify                                  |
|------------------------------------------------------------|----------------------------|-------------------------------------------------|
| `packages/branded-short-links/src/worker/index.ts`         | Worker entry point         | Changing exported Worker handlers               |
| `packages/branded-short-links/src/worker/handlers.ts`      | Request and redirect flow  | Changing request routing or shortcode behavior  |
| `packages/branded-short-links/src/worker/trackers.ts`      | Tracker dispatcher         | Adding or changing tracker types                |
| `packages/branded-short-links/src/cli/index.ts`            | CLI entry point            | Adding or changing CLI commands                 |
| `packages/branded-short-links/src/cli/menu/interactive.ts` | Interactive management UI  | Changing the guided menu flow                   |
| `packages/branded-short-links/src/lib/schema.ts`           | Configuration schemas      | Changing the user configuration contract        |
| `apps/apple/project.yml`                                   | Apple project definition   | Changing native Apple targets or build settings |
| `apps/android/app/build.gradle.kts`                        | Android application config | Changing Android build or application metadata  |
| `apps/docs/docusaurus.config.ts`                           | Documentation config       | Changing site metadata, search, or deployment   |
| `config.sample.json`                                       | Sample configuration       | Changing the user configuration contract        |
| `nova.config.json`                                         | Nova source of truth       | Changing workspaces, recipes, or workflows      |

## Build and Tooling

### Prerequisites

| Tool              | Version                    | Purpose                                       |
|-------------------|----------------------------|-----------------------------------------------|
| Node.js           | See root `engines`         | Runtime, CLI, documentation, and build        |
| npm               | See root `packageManager`  | Package manager and workspace orchestration   |
| Wrangler          | See package dependency pin | Cloudflare Workers development and deployment |
| Xcode             | See Apple project settings | Native Apple application                      |
| Android toolchain | See Gradle version catalog | Native Android application                    |

### Commands

| Command             | What it does                                           |
|---------------------|--------------------------------------------------------|
| `npm install`       | Install every workspace dependency                     |
| `npm run dev`       | Run available workspace development processes          |
| `npm run prod`      | Run available compiled production processes            |
| `npm run manage`    | Launch the package's interactive configuration UI      |
| `npm run tail`      | Stream and persist Cloudflare Worker logs              |
| `npm run check`     | Run root and workspace linting, type checks, and tests |
| `npm run build`     | Build the package, native clients, and documentation   |
| `npm run deploy`    | Validate, generate Worker configuration, and deploy    |
| `npm run clean`     | Remove root and workspace build output                 |
| `npm run changelog` | Record or release Nova changelog entries               |
| `npm run recipes`   | Apply enabled Nova recipes across the repository       |

### Environment Variables

Nova supplies `NODE_ENV`, `LOG_LEVEL`, and `LOG_TIME` in generated dotenv files. Product configuration lives in `config.json`, while Cloudflare credentials come from `wrangler login` or the configured deployment workflow environment.

## Workspace Rules

### Naming Conventions

| Entity       | Convention                   | Example                                                          |
|--------------|------------------------------|------------------------------------------------------------------|
| Source files | kebab-case                   | `trackers.ts`, `landing-page.ts`                                 |
| Config keys  | snake_case                   | `base_domain`, `fallback_url`, `shortcode`                       |
| Link names   | user-defined free text       | `"github"`, `"linkedin"`, `"resume"`                             |
| Type files   | Mirror package source path   | `packages/branded-short-links/src/types/worker/trackers.d.ts`    |
| Test files   | Mirror source path + `.test` | `packages/branded-short-links/src/tests/worker/trackers.test.ts` |
| CLI commands | kebab-case noun              | `links`, `trackers`, `settings`                                  |

### Do / Don't

**Do:**
- Keep Worker code (`packages/branded-short-links/src/worker/`) and CLI code (`packages/branded-short-links/src/cli/`) cleanly separated. They run on different runtimes (Cloudflare Workers vs Node.js).
- Use Zod schemas for all external input validation (config, tracker payloads).
- Mask sensitive values (tokens, API keys, measurement IDs) in any user-visible output.
- Mirror package source structure in `packages/branded-short-links/src/types/` and `packages/branded-short-links/src/tests/` exactly.
- Fire trackers directly via server-side APIs (GA4 Measurement Protocol, Meta Pixel, PostHog capture, ntfy publish, Reverse Proxy for ntfy, plain-text webhooks). No client-side JavaScript or GTM.
- Keep third-party API code (URLs, auth, request and response shapes) inside its adapter: `lib/cloudflare.ts` for the Cloudflare API, `lib/public-dns.ts` for public DNS lookups, one file per notifier service in `lib/notifiers/`, and `worker/trackers.ts` for trackers. Deploy, the Worker, and CLI commands only call the adapters' project-owned methods, and pick a notifier through `lib/notifiers/registry.ts`.

**Don't:**
- Don't put Cloudflare-specific settings (compatibility_date, routes) in the user-facing config. Those are generated.
- Don't commit `config.json` or `wrangler.toml`. Both are gitignored. Only `config.sample.json` is committed.
- Don't expose API keys, measurement IDs, or access tokens in GET landing page debug output or response output.
- Don't silently swallow tracker failures. Log errors and continue with remaining trackers.

## Architecture and Data

### Architecture

URL shortening architecture with two entry points:

```
HTTP Request (Cloudflare Worker)
  |
  v
Receive -> HTTPS Redirect -> Match Shortcode -> Fire Trackers -> Redirect to Destination

CLI (Node.js)
  |
  v
Interactive Menu / Direct Commands -> Config Read/Write -> Validate -> Generate wrangler.toml
```

The worker handles incoming requests: matches the path against configured shortcodes, fires analytics trackers in parallel, and redirects to the destination URL. The CLI manages the config file that the worker reads at runtime.

### Data Flow and Ownership

1. **Receive** — HTTP request arrives at Cloudflare Worker. Extract method, URL, headers, and user agent. Module: `packages/branded-short-links/src/worker/index.ts`.
2. **Match shortcode** — Match the URL path against configured link items. If no match, use the fallback URL. Module: `packages/branded-short-links/src/worker/handlers.ts`.
3. **Fire trackers** — For the matched link, fire all configured trackers in parallel. Module: `packages/branded-short-links/src/worker/trackers.ts`.
4. **Redirect** — Return an HTTP redirect response to the destination URL. Module: `packages/branded-short-links/src/worker/handlers.ts`.
5. **Landing page** — For browser GET requests to the base domain, serve a branded HTML page. Module: `packages/branded-short-links/src/worker/landing/page.ts`.

### Error Strategy

| Layer              | Strategy                                                                                               |
|--------------------|--------------------------------------------------------------------------------------------------------|
| Worker entry point | Try/catch entire request handler. Return redirect or error response with HTTP status.                  |
| Shortcode matching | No match returns redirect to fallback URL. Never 404.                                                  |
| Tracker firing     | Fire all trackers in parallel via `Promise.allSettled`. Log failures, don't block the redirect.        |
| Individual tracker | Each tracker type handles its own errors. Failed trackers don't affect other trackers or the redirect. |
| CLI                | Try/catch at command level. Chalk-formatted errors. Non-zero exit code on failure.                     |
| Config validation  | Zod schemas on load. Checks: duplicate shortcodes, missing fields, invalid tracker config, URL format. |

## Project Guardrails

No additional project-specific guardrails are currently documented beyond the workspace rules and shared convention files.

## Testing and Verification

The supported verification commands are documented under Build and Tooling. Changes must pass every check applicable to the affected workspaces and platforms.

## Documentation and Ownership

### Documentation Structure

- **Framework:** Docusaurus via `@cbnventures/docusaurus-preset-nova`
- **Source directory:** `apps/docs/`
- **Build output:** `apps/docs/build/`

Use `npm run dev --workspace branded-short-links-docs` for local documentation development and the matching `check`, `build`, and `i18n` workspace commands for validation and translation maintenance.

## Publishing and Deployment

### Release Process

1. Record user-facing changes through `npm run changelog` while developing.
2. Preview the lock-step release with `npm run changelog -- --release --dry-run`, then run the real release after approval.
3. Run a clean install, `npm run check`, and `npm run build` against the released working copy.
4. Run the package CLI validation command before deployment.
5. Commit and tag the verified release with the released version; the publish workflow builds the workspaces, publishes the package, and deploys documentation.

### CI/CD Workflows

| Workflow file                                       | Trigger                  | What it does                                   |
|-----------------------------------------------------|--------------------------|------------------------------------------------|
| `nova-check-sponsor-gated-issues-sponsor-check.yml` | Issue open/close/comment | Apply GitHub Sponsors-based support policy     |
| `nova-lock-inactive-issues-lock-inactive.yml`       | Weekly cron or manual    | Lock inactive issues and pull requests         |
| `nova-publish-project.yml`                          | Version tag or manual    | Check, build, publish package, and deploy docs |

### Environments

| Environment        | URL / Identifier                        | Purpose                                 |
|--------------------|-----------------------------------------|-----------------------------------------|
| Cloudflare Workers | Custom domains via `base_domain` config | Production URL shortener and redirector |

## Additional Project Rules

No additional project rules are currently documented.
