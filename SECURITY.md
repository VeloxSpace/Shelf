# Security Policy

## Supported Versions

Security fixes are intended for the latest released version on the `main` branch.

## Reporting a Vulnerability

Do not publish passwords, session secrets, D1 database IDs, or live Worker URLs in a public issue. Open a private security advisory for this repository when private reporting is available. If private advisories are unavailable, contact the repository maintainer through a verified GitHub account channel and provide only the minimum reproduction details required.

## Deployment Requirements

- Keep `ADMIN_TOKEN` as a Cloudflare Worker secret. Never commit it, and never put real values in `.dev.vars` files that leave your machine.
- The dashboard API requires `ADMIN_TOKEN` authentication; short links (`/<slug>`) are public redirects by design (with optional per-link password gates).
- Bind the Worker to your own Cloudflare account, D1 database, and KV namespace. Do not share account access or API tokens.
- Keep the Worker runtime, D1/KV bindings, and npm dependencies up to date.
