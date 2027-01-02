# branded-short-links

## 2.3.3 - 2027-01-02

### FIXED
- Manage notifiers in Database mode configs without requiring Config mode keys.

## 2.3.2 - 2027-01-01

### UPDATED
- Nova and Docusaurus Preset Nova to 0.71.1.

## 2.3.1 - 2026-12-26

No changes.

## 2.3.0 - 2026-12-23

### UPDATED
- Access keys now always use the `bsl_` format: the five-word and compact formats were removed, and `--format` with any value other than `random` stops with an error. The next `npx branded-short-links deploy` asks before it gives every old-format key a new one, and first writes a `config.backup-<time>.json` copy of `config.json`. Each replaced key's `replaced_key_hash` and `replaced_at` stay in `config.json` for 90 days, so the apps can tell a changed key from a wrong one.
- A `.env` always lives with its `config.json`: secrets come only from the `.env` beside the active `config.json`, then the shell. A `.env` in your working or project folder is no longer read unless the `config.json` sits beside it, so move `CLOUDFLARE_API_TOKEN` into the `.env` next to the `config.json` you deploy. In Database mode, keep `BSL_TOKEN_PEPPER` in that same `.env`, or existing access keys stop working. The CLI prints a one-line reminder when the shared `~/.config/branded-short-links/.env` holds a key that the worker folder's `.env` doesn't. Wrangler no longer picks up a `.env` from the folder you run the command in: it now runs in the folder that holds the `wrangler.toml` it uses. The CLI ignores `NODE_OPTIONS` and other `NODE_*` keys in a worker folder's `.env` when loading it, and names each one it skips, including keys from a Nova `.env.<profile>` file. New worker folders and the config root the CLI creates are readable only by you (`0700`); folders that already exist keep their mode. Temp files that an interrupted `config.json` or `.env` write leaves behind are removed on the next write once they're a minute old. `npm run dev` and `npm run tail` now run the Wrangler installed with the package instead of `npx wrangler`, and `wrangler dev` no longer binds the worker `.env` into the local Worker. `npm run tail` passes the Worker's Cloudflare account ID to Wrangler, so the API token doesn't need permission to list your account memberships.

### FIXED
- The CLI accepts Cloudflare account API tokens (created under **Manage account > Account API tokens**). It used to check tokens only against the user token endpoint, so it rejected account tokens as invalid. A token that Cloudflare reports as disabled or expired is now rejected too. The CLI's token setup hints, the Cloudflare deployment guide, and the troubleshooting page now mention account API tokens.

### ADDED
- Database mode keeps links, trackers and access tokens in two Cloudflare D1 databases, so they can be managed from the Branded Short Links apps with Admin, Editor and Viewer roles. Turn it on with `npx branded-short-links database enable`; `npx branded-short-links database disable` writes everything back to `config.json`, and `npx branded-short-links database restore` rewinds links, trackers and settings to an earlier time.
- Worker folders let one computer look after several Workers. Each folder under `~/.config/branded-short-links/<name>/` holds one Worker's `config.json` and `.env`; manage them with `npx branded-short-links worker list`, `create`, `migrate`, `rename` and `delete`, and pick one with `--worker <name>`.
- Deploy without a custom domain: leave `base_domain` out of `config.json` (or blank in Settings) and the Worker runs on its free `https://<worker_name>.<subdomain>.workers.dev` address. The CLI picks the Cloudflare account (`CLOUDFLARE_ACCOUNT_ID` from the `.env` beside `config.json` or the shell wins, else the only one the API token reaches, else it asks in a terminal), checks only the account permissions, and uses the `workers.dev` address for short links, Add Worker QR codes and the apps. The `www.` address and the custom domain checks are skipped. The deploy reads the `workers.dev` subdomain before uploading and prints `Worker URL: https://…`; when the account has none yet, it stops with nothing uploaded and links the dashboard page to set one up. A Worker with a `base_domain` now deploys with `workers_dev = false`, so its `workers.dev` address stops answering on the next deploy. `npm run dev` works without a base domain, and `npm run tail` picks the account the same way but stops instead of asking when the token reaches several accounts.
- A `BSL_TOKEN_PEPPER` secret in the worker folder's `.env`, which Database mode creates and uploads to the Worker, so access keys are stored only as keyed hashes. `npx branded-short-links database rotate-pepper` replaces it and gives every access token a new key.
- List access tokens with `npx branded-short-links access list` or **List** in the Manage Access Tokens menu. Each token shows its username and the last 4 characters of its key, such as `bsl_…abcd`; full keys are never printed. In Database mode the list also shows each role and marks the tokens that terminals sign in with "(this computer)" or "(another computer)". It only reads, so it takes no lock and needs no `BSL_TOKEN_PEPPER`.

## 2.2.3 - 2026-12-06

### UPDATED
- Nova 0.57.0, Cloudflare deploy token secret naming in the publish workflow, and an Apple App Store link in the documentation footer.

## 2.2.2 - 2026-12-01

### UPDATED
- Nova 0.56.0, which points the support request form at the `SPONSOR_EXEMPT` file for heavy contributors.

### FIXED
- Trackers whose service answers with an HTTP error, such as `401` from a revoked ntfy token, count as failures, so the Worker logs them and sends `tracker-failed` notifications.
- `bsl notifier test` reports a missing notifier or a failed test request as one error line with a failing exit status instead of a stack trace.

### ADDED
- A reminder at the end of `bsl deploy` that names each private app access user and the `bsl access qr <username>` command that shows their setup QR code, without printing access keys.

## 2.2.1 - 2026-11-30

### FIXED
- QR codes from `bsl access` draw every module as a solid square, so they scan in terminals that add spacing between lines, and the Paste Link link prints on its own line.

## 2.2.0 - 2026-11-30

### UPDATED
- The configuration is bundled with the Worker, so deployments can support thousands of links without Workers variable limits.
- The package's internal file layout now places compiled files in `build/cli/` and `build/worker/` instead of `build/src/`. The `branded-short-links` and `bsl` commands are unchanged.
- Tests now report coverage through a `check:coverage` script, which fails when line, function, branch or statement coverage drops below the project minimum, and the README badges now include that coverage.
- Generate and deploy write wrangler.toml next to the config.json they use.
- Root visits with a fallback URL show a five-second redirect page with a Stay here button instead of redirecting immediately, and the service and not-found pages have a new design.
- The documentation homepage shows the CLI in terminal previews and introduces the BSL companion app with links to CBN Ventures on the App Store and Google Play, and docs pages have edit links.
- The documentation has its own Privacy Policy and Terms of Use pages, reorganized navigation and footer, rewritten guides, and a last-updated date on each page, and its analytics use Google Analytics, Meta Pixel and Microsoft Clarity instead of Google Tag Manager.
- Nova 0.55.0, which keeps error stack traces on one line in non-interactive output such as CI logs, and type-checks the package without `skipLibCheck`.
- Node.js 26 is a supported engine.
- The package description now reads "Branded short links on Cloudflare Workers, with server-side analytics you host yourself".

### FIXED
- Deployment reminders appear after configuration changes, and the missing-token guidance for direct CLI use is corrected.
- Tracker type changes are atomic, so cancellation or validation failure keeps the original tracker.
- Invalid configurations return a failing exit status, and direct deployments use the installed Wrangler executable.
- Worker names, base domains, and shortcode paths are validated before they are saved and whenever a configuration is checked, so existing configurations that break these rules now fail validation, and editing a link rejects a shortcode that is already in use.

### ADDED
- A custom domain check at the end of `bsl deploy` confirms the base domain, and its www host on an apex, are attached to the Worker and resolve on public DNS, waiting up to a minute and naming any host that is still pending.
- A Notifications page in the documentation covers each notifier and its events, and the settings page covers `links.root_page`.
- QR code and `bsl://add-worker` link from `bsl access add` and `bsl access rotate` that set up the app in one scan, plus `bsl access qr <username>` to show them again.
- Notifications through Apprise, Discord, email, Gotify, Matrix, ntfy, Reverse Proxy for ntfy, Pushover, Slack, Telegram, and webhooks for rejected app sign-ins, unknown short links, Worker config errors, and failed trackers, chosen per notifier and managed with `bsl notifier` commands or the interactive menu. `bsl notifier test` sends a test to every type except email, which needs the deployed Worker's Cloudflare email binding, and names the notifier when its service fails or doesn't answer within 10 seconds.
- A `links.root_page` setting turns off the root page, redirecting immediately when a fallback URL is configured or returning a JSON 404 error when it is not.

## 2.1.1 - 2026-10-18

### UPDATED
- The project toolchain moves to Nova 0.33.0, including native workspace orchestration and the dedicated custom-rule preset entry point.

## 2.1.0 - 2026-10-13

### UPDATED
- Regenerated the bug-report template with sentence-aware pronoun capitalization.
- Nova and Docusaurus Preset Nova are now 0.30.1.
- Adopted role-based TypeScript preset layers.
- Standardized root-owned tests under the shared project layout.
- Aligned JSDoc hierarchies with the function-level contract.
- Standardized configuration serialization and examples to the canonical links, trackers, app_access, settings order.

### FIXED
- Passed generated Cloudflare Pages project and branch values through the workflow environment so deployment commands remain shell-safe.

### ADDED
- Opt-in private app access for deployment owners, with config-managed users and an authenticated read-only endpoint that returns branded links, destinations, response codes, fallback details, and tracker configuration without exposing app login credentials.
- CLI commands to add, rotate, and remove app users with a choice of five-word memorable, five-chunk compact, or long random access keys.

## 2.0.11 - 2026-10-11

### UPDATED
- Nova is now 0.29.0 across the project, CLI package, and docs, plus the Docusaurus preset at 0.29.0 in docs.
- Completed JavaScript, TypeScript, browser, Node.js, Cloudflare Workers, and Docusaurus preset coverage, and consolidated custom Nova lint rules into the shared rule bundle while preserving workspace-specific overrides.
- Declared the root workspace as ESM and expanded Vitest configuration and setup type-check coverage.
- Wrangler, Cloudflare Workers types, and TSX are now on their latest compatible releases, and the Worker runtime declarations are regenerated.
- Recorded README badge and Node.js bug-report settings explicitly in Nova configuration.

## 2.0.10 - 2026-10-03

### UPDATED
- Nova is now 0.28.0 across the project, CLI package, and docs, plus the Docusaurus preset at 0.28.0 in docs, including the runtime-only Vitest resolution fix.
- Assigned explicit child environments to development, production, build, and deployment script groups.

## 2.0.9 - 2026-09-23

### UPDATED
- Nova is now 0.27.3 across the project, CLI package, and docs, the Docusaurus preset is 0.27.3 in docs, and the generated inactive-thread workflow has write access to pull requests.

## 2.0.8 - 2026-09-18

### UPDATED
- Nova is now 0.27.2 across the project, CLI package, and docs, and the Docusaurus preset is 0.27.2 in docs.

## 2.0.7 - 2026-09-16

### UPDATED
- Developer tooling moves to Nova 0.27.0, Wrangler 4.131.1, and Workers Types 5.20260911.1 while normalizing generated type output for repository checks.
- Dependencies are on their latest compatible versions, and the ExecutionContext mock type is fixed for Vitest 4.1.11 compatibility.
- Disabled Turbo caching for build and check tasks so repository commands no longer accumulate persistent Turbo cache artifacts.
- Declared reviewed dependency install scripts as denied while retaining an exact-version approval for node-pty's required native build.
- The node-pty package is now the official 1.2.0-beta.14 pre-release so clean macOS installs use executable upstream prebuilds.

### FIXED
- Removed Markdown escaping from request URLs and header values in ntfy notifications so clients without Markdown support no longer display added backslashes, while continuing to flatten carriage returns and newlines to spaces.
- Installed CLI setup and deployment work by packaging a valid starter config, resolving the bundled Worker entry at runtime, reading the installed version, and keeping repository-only linting out of deploys.
- Interactive CLI integration tests run in restricted environments and report child-process failures immediately.

## 2.0.6 - 2026-08-20

### UPDATED
- The @cbnventures/nova package is now 0.25.2 and @cbnventures/docusaurus-preset-nova is now 0.25.2.

## 2.0.5 - 2026-08-20

### UPDATED
- Bumped @cbnventures/nova and @cbnventures/docusaurus-preset-nova from 0.25.0 to 0.25.1

## 2.0.4 - 2026-08-19

### UPDATED
- The @cbnventures/nova package is now 0.25.0 and @cbnventures/docusaurus-preset-nova is now 0.25.0.

## 2.0.3 - 2026-08-18

### UPDATED
- Added .strict() to every Zod object schema (settingsSchema, linkItemSchema, linksSchema, configSchema) so unknown keys in config files are rejected instead of silently stripped.
- The package description reflects the self-hosted Cloudflare Workers branding, and a new check:types-config script handles type-checking configuration files.
- Regenerated the ESLint flat config for Nova 0.24.0 (renamed eslint.config.ts to eslint.config.mts), adding rules that require a node: protocol prefix on Node.js built-in imports, require a JSDoc block on every declaration, enforce brace-only @returns types and canonical JSDoc tag ordering, lint MDX files for raw text in code blocks, scope the Cloudflare Workers runtime preset to worker source files, and change the type-alias naming convention from PascalCase to hierarchical UnderscorePascalCase.
- Renamed every type alias across the CLI, worker, and test source to the new hierarchical UnderscorePascalCase convention (e.g. WorkerIndexHandleRequestRequest to Worker_Handlers_HandleRequest_Request), reorganized .d.ts files to mirror their corresponding source file one-to-one, added node: protocol prefixes to Node.js built-in imports, filled in missing JSDoc blocks, parenthesized ternary conditions, and reformatted multi-property object literals to one property per line throughout the package.
- Added a per-package MIT LICENSE file and wrapped README.md sections in nova-region markers so nova README management recipe can keep the package README in sync.
- Migrated the hand-rolled type-declarations.test.ts suite (and its 173-line supporting type file) to nova published registerTypeDeclarationSuite helper, and added a new dotenv.test.ts that uses nova registerDotenvSuite helper to check .env and .env.sample quote conventions at the monorepo root.
- The @cbnventures/nova dependency moves from 0.17.0 to 0.24.0, vitest is now 4.1.3, and Node.js 20 is dropped from the supported engines range (now ^22 || ^24 only).
- Added root-level eslint and @types/node to devDependencies and aligned no-shared-type-import sharedFiles across all three eslint configs. Removed unused @cloudflare/vitest-pool-workers devDependency. Re-added runtimeCloudflareWorkers ESLint preset.
- Upgrade Wrangler from 4.78.0 to 4.124.0, tsx from 4.21.0 to 4.23.12, Zod from 4.3.6 to 4.4.3, @types/node from 22.10.10 to 26.2.0, Chalk from 5.6.2 to 6.0.0, Commander from 14.0.3 to 15.0.0, and jiti from 2.6.1 to 2.7.0.

### FIXED
- The maskConfig() function masks ntfy-reverse-proxy tracker secrets (url and token) and the fallback URL in landing page and 404 debug output. Added escapeHtml() to HTML-entity-escape masked config JSON in the landing page and 404 debug pre tags, preventing XSS in debug output. Added escapeMarkdown() to sanitize client-controlled request URL, User-Agent, and X-Real-IP values in Markdown-enabled ntfy notifications, preventing injection of clickable links. Stopped exposing Zod validation error details in the 500 response body, logging them server-side instead. Added an Allow header to the 405 Method Not Allowed response. Logged Promise.allSettled tracker failures instead of silently discarding them. Wrapped GA4 and Facebook tracker config values in encodeURIComponent. Removed the unreachable URL hash from fallback redirect construction.
- The envLinePattern regex supports digits in environment variable key names and requires matched quote pairs instead of accepting mismatched opening and closing quotes.
- Cancelling a prompt in the link edit or tracker edit flow now aborts the edit and returns to the sub-menu instead of saving partial changes or crashing.
- The interactive CLI now shows a "Go back" option on all data-selection prompts (edit/remove links, edit/remove trackers) so the user can return to the sub-menu without restarting the CLI.

### ADDED
- Unit tests for the deploy module covering loadEnvToken, saveEnvToken, and printLinksSummary, and for the worker request handler covering routing, method validation, and error responses.

## 2.0.2 - 2026-04-23

### UPDATED
- The nova dependency is now v0.17.0.

## 2.0.1 - 2026-04-21

### FIXED
- Docs deployment no longer silently fails to reach Cloudflare Pages — nova v0.16.2 workflow template update configures the download-artifact step with the correct workspace build path, so the generated site now lands at `apps/docs/build/` for the Pages upload to pick up, instead of being extracted to the repo root.

## 2.0.0 - 2026-04-18

### UPDATED
- Plain-text webhook tracker with Bearer token authentication
- Per-shortcode HTTP response code configuration (301/302/303/307/308)
- PostHog tracker for product analytics event forwarding
- Package restructured into monorepo layout with packages and apps workspaces
- Configuration masking system that replaces sensitive values in debug output
- The ntfy tracker with Markdown-formatted push notifications
- GA4 tracker via Measurement Protocol for server-side event collection
- Geolocation data capture from Cloudflare edge included in tracker notifications
- Meta Pixel tracker via noscript endpoint for Facebook conversion tracking
- Parallel tracker execution that fires all configured trackers without blocking redirects

### ADDED
- Custom landing page and 404 page generation with dark mode
- Interactive CLI with commands for config-io, deploy, generate, links, settings, trackers, and validate
- The ntfy-reverse-proxy tracker for topic-based notification routing

### FIXED
- Wrangler type generation no longer fails on CI — committed worker-configuration.d.ts as a build dependency and wrapped the generate step to gracefully skip when wrangler.toml is not present
- The GitHub Packages workflow no longer fails to install cross-repo scoped dependencies — resolved by nova v0.15.2 workflow template update that configures the registry after npm install
- Strip GlobalProps from generated worker types to prevent type-check failures when build output does not exist

### REMOVED
- GTM-based analytics integration replaced by direct server-side trackers
- Linkgen SPA frontend for link management

## 1.2.2 - 2025-06-30

### ADDED
- PostHog Cloud pre-fill preset in the linkgen tool for generating a `POST` tracking tag that forwards captured request data to PostHog's `/capture/` endpoint

## 1.2.1 - 2025-04-25

### UPDATED
- Removed the legacy `.eslintrc.json` config file and disabled the `no-var` rule for TypeScript declaration files in the flat ESLint config

### FIXED
- Redirects are no longer altered when Cloudflare WAF Managed Challenge is enabled — responses are now built manually with an explicit `Location` header instead of `Response.redirect()`, and the fallback redirect now uses a 301 status code
- The linkgen tool link in the README now points to the live tool instead of its GitHub source listing

## 1.2.0 - 2025-01-26

### UPDATED
- Package dependencies and build scripts are up to date

### ADDED
- Linkgen tool, a browser-based generator for `BSL_GET_REQ`/`BSL_POST_REQ` tracking tag URLs with pre-fill presets for Google Analytics 4, ntfy, and Facebook Pixel, replacing the manual setup instructions in the README

## 1.1.2 - 2025-01-21

### UPDATED
- Changed the project license from Apache-2.0 to MIT
- Package dependencies are up to date and the ESLint configuration is migrated to the new flat config format

### FIXED
- An import ordering issue and incorrect type definitions surfaced by the dependency update are resolved

### ADDED
- Sponsor-gated support workflow limiting GitHub issue support to project sponsors

## 1.1.1 - 2024-03-13

### UPDATED
- Package dependencies are up to date

### FIXED
- Requests with a trailing slash (e.g. `/url-1/`) now match their configured shortcode instead of falling through to the fallback URL

## 1.1.0 - 2024-03-09

### UPDATED
- Shortcodes in `wrangler.toml` must now include a leading `/` (e.g. `/url-1` instead of `url-1`) to match the request path directly
- Package dependencies are up to date
- Clarified README instructions

### FIXED
- The tag request processor no longer has a stray `console.log` that printed decoded `bsl_data` payloads

## 1.0.2 - 2024-03-02

### UPDATED
- Changed the recommended Cloudflare WAF rule for limiting bad traffic to use Managed Challenge with revised field conditions (known bots, threat score, URI path)

## 1.0.1 - 2024-02-27

### FIXED
- The `POST` tag requests to third-party endpoints no longer strip the `gtmcb` cache-busting parameter forwarded by Google Tag Manager
- Silence a TypeScript type-check failure on the Cloudflare Workers `Response` type used by the tag request processor

## 1.0.0 - 2024-02-26

### ADDED
- Cloudflare Worker-based branded short link redirector with configurable shortcodes, per-link HTTP response codes (301/302/303/307/308), and a fallback URL for unmatched requests
- Google Tag Manager integration via the `noscript` custom image tag feature, enabling `GET`/`POST` tag requests so GA4 Measurement Protocol events, ntfy notifications, and other server-side tags can fire without client-side JavaScript
- Cloudflare request data (geolocation, ASN, headers) exposed as Google Tag Manager data layer variables for use in tags
- Debug mode and force-HTTPS settings
