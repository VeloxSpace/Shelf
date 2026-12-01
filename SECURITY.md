# Security Policy

## Supported Versions

Security fixes are intended for the latest released version on the `main` branch.

## Reporting a Vulnerability

Do not publish passwords, session secrets, D1 database IDs, or live Worker URLs in a public issue. Open a private security advisory for this repository when private reporting is available. If private advisories are unavailable, contact the repository maintainer through a verified GitHub account channel and provide only the minimum reproduction details required.

## Deployment Requirements

- Keep `PASSWORD` and `SESSION_SECRET` as Cloudflare Worker secrets. Never commit them, and never put real values in `.dev.vars` files that leave your machine.
- The dashboard requires login; short links (`/<slug>`) are public redirects by design.
- Bind the Worker to your own Cloudflare account and D1 database. Do not share account access or API tokens.
- Keep the Worker runtime and D1 bindings managed through Cloudflare; Shelf itself has no npm dependencies or build step to patch.
