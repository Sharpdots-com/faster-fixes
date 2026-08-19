# Sharpdots Heroku deployment

This file documents the Sharpdots-specific deployment layer. Keep these changes isolated from FasterFixes product changes so upstream updates remain easy to review and merge.

## Runtime

- Node.js 22.x
- pnpm 10.4.1 from the root `packageManager` field
- Standard Heroku Node.js buildpack
- One Next.js web dyno; no separate worker dyno

## Processes

The root `Procfile` declares:

- `release`: applies committed Prisma migrations with `prisma migrate deploy`
- `web`: starts the `apps/web` Next.js server and uses Heroku's injected `PORT`

## Required staging services

- Heroku Postgres attached as `DATABASE_URL`
- A staging-only Cloudflare R2 bucket and bucket-scoped credentials
- Optional: Inngest Cloud connected to `https://<staging-host>/api/inngest`
- Resend transactional email with a verified Sharpdots sender domain

## Required config vars

Set the variables documented in `apps/web/.env.example`, including:

- `DOMAIN_NAME`, `BASE_URL`, `DATABASE_URL`, `DATABASE_SSL=true`
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
- `STORAGE_REGION`, `STORAGE_BUCKET_NAME`, `NEXT_PUBLIC_STORAGE_BASE_URL`
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`
- `RESEND_API_KEY`, `MAIL_FROM`
- `NEXT_PUBLIC_FF_API_ORIGIN`
- `NEXT_PUBLIC_IS_CLOUD=false`

Stripe variables stay unset for self-hosted deployments. The Stripe authentication plugin is loaded only when `NEXT_PUBLIC_IS_CLOUD=true`.

Inngest variables stay unset for the initial Sharpdots proof of concept. Email
verification and password reset are delivered directly through Resend; welcome
email, contact-segment, tracker-sync, and Slack background jobs remain disabled.

GitHub, Linear, Slack, and Jira credentials also stay unset until those integrations are enabled. Their credentials are validated lazily when an integration operation runs, so disabled integrations do not block a self-hosted build or boot.

## Upstream synchronization

Keep the canonical repository configured as the `upstream` remote:

```bash
git remote add upstream https://github.com/manucoffin/faster-fixes.git
git fetch upstream
git merge upstream/main
```

Resolve upstream conflicts on a temporary integration branch and rerun the locked build before merging into the Sharpdots deployment branch.
