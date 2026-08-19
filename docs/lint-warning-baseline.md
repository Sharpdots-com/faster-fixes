# Lint warning baseline

The repository contains legacy ESLint warnings that predate the self-hosting
deployment work. The root lint commands use a per-rule warning baseline so new
warnings fail CI while the existing debt can be reduced incrementally.

## Commands

```bash
pnpm lint
pnpm lint:agent-rules
```

Both commands fail when a rule exceeds its recorded count or a new warning rule
appears. A warning reduction passes without requiring an immediate baseline
edit, so cleanup changes can land independently. Update
`scripts/lint-warning-baseline.json` only in a dedicated cleanup change after
confirming the lower counts.

Generated directories (`.next`, `.source`, and `dist`) are excluded because
their contents are owned by build and documentation generators rather than the
source tree.

## Cleanup order

1. Declare environment variables used by Turbo tasks.
2. Remove unused values and replace explicit `any` types.
3. Adopt schema, tRPC output, and client-component naming conventions.
4. Replace raw Tailwind palette classes with semantic design tokens, validating
   affected screens as each feature area is migrated.

Do not raise the baseline or disable a rule to make an unrelated change pass.
