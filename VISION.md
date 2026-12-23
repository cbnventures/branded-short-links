# VISION.md

## Purpose

### Origin

This project was originally built by Jacky to manage personal branded short links on a short domain with analytics tracking, so he could share clean, memorable URLs that redirect to his profiles and projects while capturing visit analytics.

### Problem Statement

There is no simple way to manage branded short links with analytics tracking on a custom domain without running a full URL shortener platform. Existing solutions either lack direct analytics integration, require complex server infrastructure, or don't support custom domains cleanly. Developers and personal brand owners who want clean short links (e.g., `yourdomain.com/github`) with built-in tracking have to cobble together multiple services or self-host heavy platforms.

### Target Audience

- **Developers** — Engineers who want clean short links on their own domain with direct analytics integration, managed through a CLI rather than a web dashboard.
- **Personal brand owners** — People who maintain a personal domain and want branded short links (e.g., `yourdomain.com/github`, `yourdomain.com/linkedin`) that look professional and track engagement.
- **Privacy-conscious users** — Users who want direct analytics tracking without relying on Google Tag Manager as a middleman, keeping the tracking pipeline simple and transparent.

### Value Proposition

Branded Short Links redirects short links on a custom domain from a Cloudflare Worker and reports each click server-side to the trackers you configure, without a GTM middleman. An interactive CLI configures, validates, and deploys the Worker, so no config file needs hand-editing, and native Apple and Android apps show links and clicks from a deployed Worker.

## Product Direction

### Principles

<!-- List the durable product beliefs and trade-offs that should guide future decisions. -->

### Scope

- **Redirects** — A Cloudflare Worker on the user's own domain that answers short links, the root page, and unknown paths.
- **Click reporting** — Server-side tracker events and operational notifications sent from the Worker.
- **Management** — The `branded-short-links` (`bsl`) CLI for configuration, validation, deployment, and Database mode.
- **Apps** — Native Apple and Android clients that sign in to a deployed Worker with an access token.
- **Documentation** — The public documentation site.

### Explicit Non-Goals

<!-- List responsibilities the project intentionally does not accept, with a short rationale for each. -->

## Product Design

### Core Capabilities

- **Redirects** — A matched shortcode redirects with its configured HTTP status. Unknown paths go to the fallback URL when one is set; otherwise the root shows the landing page and other paths show a 404 page.
- **Trackers** — Every configured tracker fires in the background on each redirect, so tracking never delays the visitor.
- **Notifiers** — A separate notifier list delivers operational events, such as rejected app sign-ins, unknown short links, invalid Worker configuration, and failed tracker deliveries.
- **Config mode** — Links, trackers, and app access live in `config.json` and are bundled into the Worker on deploy.
- **Database mode** — Links, trackers, and access tokens live in Cloudflare D1, so they change without a redeploy and can be managed from the apps with roles, daily click counts, export, and restore.
- **Apps** — The Apple and Android apps show links and clicks. Editing links, trackers, and access tokens in the apps needs Database mode and a one-time in-app purchase; a demo Worker lets people try the editing screens first.

### User Experience

<!-- Describe the intended user journey, important interaction expectations, and the experience the project should create. -->

### Domain Model

<!-- Define the durable entities, relationships, states, or concepts that shape the product. Use a diagram or table when it improves clarity. -->

## Positioning

### Alternatives

<!-- Identify realistic alternatives, including doing nothing or using a manual workflow. State what each alternative does well. -->

### Differentiators

| This project                                                                            | Alternatives                                                               |
|-----------------------------------------------------------------------------------------|----------------------------------------------------------------------------|
| Direct analytics via server-side tracker APIs                                           | Client-side tracking via GTM/JavaScript tags that can be blocked           |
| Runs on the Cloudflare Workers edge, with no origin server                              | Traditional URL shorteners require a server or VPS                         |
| Interactive CLI for config management                                                   | Manual JSON/YAML/TOML editing or web dashboards                            |
| Custom domain short links                                                               | Generic short link services with limited analytics customization           |
| Config mode needs only one Worker; Database mode adds D1 in the same Cloudflare account | Full platforms with their own databases, admin panels, and user management |

## Risks and Future

### Risks

<!-- Record assumptions, technical constraints, adoption risks, or product risks that could materially affect success. -->

### Open Questions

<!-- Record unresolved product decisions. Remove an entry after its answer is incorporated into the appropriate canonical section. -->

### Roadmap

<!-- Describe the sequence of outcomes the project should pursue without hard-coding release numbers or dates. Remove an outcome once it ships and describe it in the canonical section that now owns it. -->

### Success Criteria

<!-- Describe the observable outcomes that would indicate the project is succeeding or failing. -->

## Marketing Copy

### Tagline

Branded short links on Cloudflare Workers, with server-side analytics you host yourself.

### Elevator Pitch

Branded Short Links runs on Cloudflare Workers and redirects branded short links on your custom domain. Each click is reported server-side to GA4, Meta Pixel, PostHog, ntfy, or any plain-text webhook, without routing through Google Tag Manager. Configure, validate, and deploy from an interactive CLI, then follow your links and clicks from the Apple and Android apps.

### Key Features

- **Direct analytics tracking** — Trackers fire from the Worker. No GTM middleman, no client-side JavaScript, no tag containers.
- **Operational notifications** — Notifiers report problems such as unknown short links or failed tracker deliveries through the services defined in `lib/notifiers/`.
- **Interactive CLI** — Manage links, trackers, notifiers, and settings through a terminal UI. Cloudflare config is generated on deploy.
- **Custom domain support** — Run short links on any domain you own (e.g., `yourdomain.com/github`) via Cloudflare Workers custom domains.
- **Database mode** — Keep links and trackers in Cloudflare D1 and change them live from the CLI or the apps.
- **Native apps** — Apple and Android apps for viewing links and clicks, and editing them in Database mode.
- **Edge deployment** — Runs on Cloudflare Workers for low-latency, globally distributed redirects and tracker firing.

### Voice

<!-- Record words, phrases, claims, or tones that product and documentation copy should use or avoid. -->

## Glossary

| Term          | Definition                                                                                                                                                                                                                       |
|---------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Shortcode     | The path segment of a short link (e.g., `github` in `yourdomain.com/github`). Maps to a destination URL and HTTP redirect status.                                                                                                |
| Link item     | A single shortcode-to-URL mapping with its redirect status.                                                                                                                                                                      |
| Tracker       | An analytics integration that fires on every redirect. Types are defined in `lib/schema.ts`: GA4 (Measurement Protocol), Facebook (Meta Pixel), PostHog (event capture), ntfy, Reverse Proxy for ntfy, and plain-text (webhook). |
| Notifier      | A delivery target for operational events, separate from trackers. Services are defined in `lib/notifiers/`.                                                                                                                      |
| Landing page  | The HTML page served at the domain root when the root page is on, with optional masked debug config output.                                                                                                                      |
| Fallback URL  | The redirect destination for a request that matches no shortcode.                                                                                                                                                                |
| Base domain   | The custom domain (e.g., `yourdomain.com`) bound to the Worker; every path on it reaches the Worker.                                                                                                                             |
| Config        | The `config.json` file managed by the CLI and gitignored. It always holds settings and notifiers; in Config mode it also holds links, trackers, and app access.                                                                  |
| Config mode   | The default mode: the Worker serves the links bundled from `config.json` at deploy time.                                                                                                                                         |
| Database mode | The mode where links, trackers, and access tokens live in Cloudflare D1 and change without a redeploy.                                                                                                                           |
| Access token  | A named `bsl_` key that lets an app or the CLI sign in to a Worker. In Database mode it has a role: viewer, editor, or admin.                                                                                                    |

## Additional Vision Notes

<!--
Place genuinely project-specific vision material here under descriptive third-level headings.
Do not create additional second-level sections. Prefer a canonical section above whenever one
fits, and do not use this section as a duplicate backlog or implementation log.
-->
