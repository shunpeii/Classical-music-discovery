# Development rules

- Preserve existing behavior and public URL.
- Run npm run check locally when possible. If unavailable, validate changes with available tools, commit to main, and rely on the existing Pages workflow mandatory check before deployment. Record CI as pending or unverified until actual results are available.
- Never claim checks passed without actual results.
- Centralize shared components and URL resolution; avoid unrelated changes.
- Verify data references and image assets; do not label unverified concerts as verified.

- Direct commits to main are authorized by the user; separate branches are optional.
- Never bypass the Pages workflow check. Do not stop solely because local npm or push-triggered CI logs are unavailable; implement a bounded change and record limitations. Fix known failures before deployment.

## Queue-based execution

- Long-term goals: ROADMAP.md.
- Follow tasks/README.md and tasks/queue.json. Execute at most one implementation task per scheduled run. Do not invent tasks or expand scope. Empty queue means stop.
- Planning is separate from execution. Preserve copyright and robots.txt; no unapproved external SaaS or paid services.
