# Development rules

- Preserve existing behavior and public URL.
- Run npm run check locally when possible. If unavailable, validate changes with available tools, commit to main, and rely on the existing Pages workflow mandatory check before deployment. Record CI as pending or unverified until actual results are available.
- Never claim checks passed without actual results.
- Centralize shared components and URL resolution; avoid unrelated changes.
- Verify data references and image assets; do not label unverified concerts as verified.

- Direct commits to main are authorized by the user; separate branches are optional.
- Never bypass the Pages workflow check. Do not stop solely because local npm or push-triggered CI logs are unavailable; implement a bounded change and record limitations. Fix known failures before deployment.

## Long-term roadmap

- Build an integrated classical music discovery, learning and concert service.
- Content: enrich all 61 composer profiles and all 691 works (including future additions). Milestones: at least one detailed article per composer, then 200 articles, then full coverage. Aim for 400–600 Japanese characters per article, with historical context, structure, listening guidance and reliable references. Distinguish drafts from verified articles; never invent sources.
- Improve music history, composer relationships and life timelines.
- Expand to 30 official concert sources, respecting robots.txt and improving deduplication and matching.
- Improve mobile UX, search, calendar, favorites and recommendations; design SEO and privacy-conscious analytics without introducing paid services or external SaaS without approval.
- Each iteration should read current progress, implement the highest-priority unfinished work, validate it, and record actual results and remaining blockers. Do not treat a successful commit as a successful build or deployment.
- Continue until all acceptance criteria are verified; preserve existing behavior and public URL.
