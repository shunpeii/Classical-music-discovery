# Development rules

- Preserve existing behavior and public URL.
- Run npm run check (lint, typecheck, build) for every change; fix failures before deployment.
- Never claim checks passed without actual results.
- Centralize shared components and URL resolution; avoid unrelated changes.
- Verify data references and image assets; do not label unverified concerts as verified.

- Direct commits to main are authorized by the user; separate branches are optional.
- Run npm run check before deployment and report actual verification status.
