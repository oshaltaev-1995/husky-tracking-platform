# Husky Tracking

A public demonstration of an operations platform for professional sled-dog kennels,
built with fictional kennel data and synthetic dog portraits.

**[Live website](https://huskytracking.com) · [Open the demo](https://huskytracking.com/demo) · [Features](https://huskytracking.com/features) · [About the project](https://huskytracking.com/about)**

The core workflow connects:

**Kennel Map → Dog Profile → Daily Plan → Team Builder → Daily Entry → Analytics**

## Published release

The current public release is
[`public-v1.3.2`](https://github.com/oshaltaev-1995/husky-tracking-platform/tree/public-v1.3.2),
published on 30 November 2026. This patch removes the homepage canonical from the
shared HTML shell; the existing route-aware SEO service creates each public page's
canonical after application startup. It also adds a mobile **Go to map** action in
Ground, moving focus directly to the map without hiding its controls.

The SPA still relies on JavaScript for route-specific canonical metadata; this
patch does not introduce server rendering or promise search-engine indexing.
HTTP → HTTPS, the five-page public sitemap and the exclusion of `/demo` from
robots crawling remain unchanged. See [production deployment](docs/PRODUCTION_DEPLOYMENT.md)
for the existing hosting and release boundaries. Exact commit/image bindings and
verification are recorded in the release evidence.

The published demo includes the spatial kennel map, reviewed housing moves, printable
maps and dog summaries, full portrait viewing, the Training Day example, and a
Groq-powered **AI-assisted review**. OpenRouter reserve remains deferred and disabled.
Historical P12–P14 stage notes in the documentation describe the development and
acceptance sequence; they are not the current publication status.

This is an independent portfolio project demonstrating complete operational workflows
on synthetic data. It is intended for exploration and technical evaluation. Real
kennel, customer, employee, or private animal-health data must not be entered.

## Explore the demo

| Area | What it demonstrates |
| --- | --- |
| Kennel Map | Overview and spatial Ground views, dated housing, five visual layers, zoom/Fit and dog search. At the demo reference date, stage several moves by dragging or selecting dogs, review the combined result, then explicitly confirm it. Occupied destinations and every resident remain visible regardless of nominal capacity. |
| Dog profiles | Overview, pedigree, actual work and dated history for active and archived dogs, with linked relatives and a full portrait viewer. |
| Daily Plan | Ordered activities and selected dog pools, with date-aware eligibility, revision checks and workload guardrails. |
| Training Day | An optional example for 29 March: review and apply four 5 km Training Loops using a 16-dog pool. This creates plans; teams and actual work are saved separately. |
| Team Builder | Deterministic Lead/Team/Wheel lineups, capability and pair constraints, workload context, manual refinement and explicit saving. |
| Daily Entry | Record actual sessions, confirm reviewed plan work, correct records and inspect each dog's work for the selected date. |
| Analytics and Dashboard | Population and workload views derived from the canonical domain records and actual-work ledger. |
| Print | A4 landscape kennel maps retaining the selected layer and spatial arrangement; A4 portrait dog summaries from a frozen profile bundle. |
| AI-assisted review | Explicit review of one selected day's saved plans, teams and recorded work, with earlier recorded workload used as context. |

Visitors receive an anonymous, isolated demo workspace. Temporary edits expire after
24 hours by default and can be removed with **Reset my demo data**. Canonical kennel
data remains shared and immutable; workspace edits do not affect other visitors.

A short first visit: open Ground, find a dog and inspect its profile; try the Training
Day preview; then compare Daily Plan with Daily Entry and Analytics.

## AI-assisted review

The public demo uses Groq with `openai/gpt-oss-20b`. It is an explicitly triggered,
read-only selected-day review. It does not offer an unrestricted chat interface or
perform operational changes.

1. The application captures a bounded, frozen workspace snapshot.
2. A mandatory `validate_day` tool checks that snapshot using the application's
   existing domain rules.
3. The application builds a finite catalog of evidence-bound observations.
4. Groq selects and prioritizes issued observation IDs.
5. The server validates the selection and supplies the factual wording, values, dog
   names and local links shown in the interface.

The model does not author the displayed factual statements. Saved-day facts and
checked findings remain available independently of the model's selection.
A missing Actual record means **not recorded**; it does not establish that an activity
did not occur. Selected dog pools, saved harness teams and actual participation remain
separate.

The review has bounded requests, tools, time and output, lifecycle checks for stale
results, and explicit error states. It never starts a new review automatically.
Groq availability is subject to provider limits; there is no paid fallback. The
optional OpenRouter integration remains deferred and is not part of the published
provider path.

Private notes, Contact messages, cookies, credentials and session identifiers are
excluded from provider data. This feature describes saved records and is not a
medical or training-safety assessment. See the
[Privacy page](https://huskytracking.com/privacy#operations-review) and
[Operations Agent documentation](docs/OPERATIONS_AGENT_FOUNDATION.md).

For local development, `AGENT_ENABLED=false` and
`AGENT_OPENROUTER_RESERVE_ENABLED=false` are the defaults. The application can run
without provider keys. Any separately enabled live QA requires a private project
configuration and an explicit, bounded request budget; automated tests use fake
provider transports.

## Engineering approach

| Layer | Technology and responsibility |
| --- | --- |
| Frontend | Angular 22, TypeScript, RxJS and SCSS; feature-oriented components, shared design tokens and accessible responsive layouts. |
| API and domain | FastAPI, Pydantic and SQLAlchemy 2; explicit read services, shared domain constraints and typed API contracts. |
| Persistence | PostgreSQL 18 and Alembic; dated state histories, relational constraints, plan revisions and a canonical actual-work ledger. |
| Delivery | Docker Compose, Nginx and Caddy; same-origin API access, private backend/database networking, health/readiness checks and explicit release operations. |
| Verification | Pytest, Ruff, mypy, Vitest and ESLint, plus browser acceptance and source-bound release evidence. |

Key design decisions:

- **Plans and recorded work are distinct.** Analytics derives workload from
  `WorkSession`/`WorkParticipation`, rather than planned activities or saved teams.
- **State is date-effective.** Lifecycle, operational class, availability and housing
  are resolved independently for the selected date.
- **Workspace changes are scoped.** Housing moves use one reviewed atomic batch;
  plans and actual-work edits use isolated workspace overlays.
- **The demo is reproducible.** Generation, reset and semantic validation share the
  application domain rules. The baseline checksum excludes visitor edits.
- **AI output has a narrow contract.** The model selects supported observations;
  application code owns their factual presentation.

Development uses AI-assisted coding workflows alongside explicit requirements,
source review, automated checks and independent UI acceptance. The project documents
the distinction between deterministic tests, offline provider simulations and genuine
provider checks.

## Demo data and time

The dataset uses a fixed demo clock rather than the host's current date:

| Setting | Value |
| --- | --- |
| Dataset | `winter-2025-2026-v1` |
| Season | 1 December 2025 – 31 March 2026 |
| Reference date | 31 March 2026 |
| Population | 50 active and 10 archived fictional dogs |
| Portraits | 60 synthetic WebP images |
| Media version | `dog-media-v1` |

Age, class, status, housing and workload interpretation use this application clock.
The independent synthetic portrait set includes active and archived dogs; no real,
stock, scraped or reference-repository dog photograph is used.

The canonical baseline semantic checksum is:

```text
2ad3418ecb5edad1d4676a9a6e0cf43b2cfbfa167c0218e96d9749fd12e24af2
```

See [Demo Data Specification](docs/DEMO_DATA_SPEC.md),
[Domain Model](docs/DOMAIN_MODEL.md) and the
[media manifest](docs/dog-media-manifest.json).

## Local development

Requirements: Docker with Compose. These commands initialize a local development
database; they are not production deployment instructions.

```bash
cp .env.example .env
docker compose up --build -d
docker compose exec backend uv run alembic upgrade head
docker compose exec backend uv run python -m app.demo.seed
```

The seed command initializes an empty domain database and refuses to run if dogs
already exist.

- Website and demo: <http://localhost:4300>
- Interactive demo: <http://localhost:4300/demo>
- API documentation: <http://localhost:8030/api/docs>
- API health: <http://localhost:8030/api/v1/health>
- API readiness: <http://localhost:8030/api/v1/ready>
- Dataset summary: <http://localhost:8030/api/v1/demo-dataset>

The Angular development proxy connects through Docker DNS at `backend:8000` while
preserving the browser Host header. Ports and configuration can be changed in the
local environment file.

Stop the stack with `docker compose down`. The PostgreSQL volume persists until
explicitly removed. Never commit local environment files or provider credentials.

## Local checks

Backend development requires Python 3.11–3.13 and [uv](https://docs.astral.sh/uv/):

```bash
cd backend
uv sync --dev
uv run ruff check .
uv run ruff format --check .
uv run mypy app
uv run pytest
```

Use a disposable local PostgreSQL database for integration tests. Run Alembic first;
`pytest` resets the app-owned demo database to check determinism. Training Day's
destructive integration cases additionally require
`P13F_DISPOSABLE_DB_CONFIRMED=1` and a loopback database named `husky_tracking`.
Set this flag only after identifying a newly created disposable test database;
otherwise those cases are explicitly skipped.

Frontend development uses Node 24:

```bash
cd frontend
npm ci
npm run lint
npm run test:ci
npm run build
```

From the repository root, `make check` runs the aggregate checks when both runtimes
are available. Test totals and release acceptance belong to their dated evidence;
offline tests are not a claim of live provider availability.

## Data and media maintenance

The canonical seed/reset commands are guarded for the non-production database
`husky_tracking` and require `DEMO_RESET_ENABLED=true`.

From `backend/`:

```bash
# Validate the seeded world without changing it.
uv run python -m app.demo.inspect

# Remove expired anonymous workspaces and their scoped records.
uv run python -m app.demo.cleanup

# Explicitly reset the local domain world and all its workspaces.
DEMO_RESET_ENABLED=true uv run python -m app.demo.reset

# Validate the complete synthetic portrait set.
uv run python -m app.media.validate --require-assets --strict-assets
```

Global reset restores the canonical baseline; the in-app **Reset my demo data**
action removes only the current visitor's temporary edits. Media activation keys and
visitor-owned records remain outside the baseline semantic checksum.

The portrait assets live in `frontend/public/media/dogs/`; image bytes are not stored
in PostgreSQL or API responses. See the
[image generation guide](docs/DOG_IMAGE_GENERATION_GUIDE.md) and
[media handoff](docs/P10B_MEDIA_HANDOFF.md).

## Public site, privacy and search visibility

The public product site uses `/`, `/features`, `/about`, `/contact` and `/privacy`.
The operational application has its own route tree under `/demo`.

The canonical public origin is `https://huskytracking.com`; HTTP redirects to HTTPS.
The [public sitemap](https://huskytracking.com/sitemap.xml) lists the product pages.
The [robots policy](https://huskytracking.com/robots.txt) intentionally disallows
crawling `/demo`. Operational demo routes are not intended as search landing pages.
A robots restriction controls crawling; it does not guarantee that a URL can never
appear in search results. Public-page indexing remains a search-engine decision.

Entering the demo creates a strictly necessary, opaque HttpOnly session cookie.
Public pages and Contact/Privacy APIs do not create a workspace cookie. Workspace
expiry and **Reset my demo data** are explained in the application and
[Privacy Data Map](docs/PRIVACY_DATA_MAP.md).

Contact messages are not stored in PostgreSQL. Local development defaults to
`CONTACT_DELIVERY_MODE=sink`, which records field-length metadata only. Optional SMTP
delivery is configured on the server through the environment; credentials and the
recipient address must stay private.

## Production operations

Production Compose keeps FastAPI and PostgreSQL private. Only the Husky frontend
joins the Caddy-facing ingress network; the inner Nginx handles the reviewed API
admission rules. Migrations and baseline initialization are explicit release
operations, never automatic web-worker startup tasks.

Deployment configuration and operational procedures are documented in:

- [Production Deployment](docs/PRODUCTION_DEPLOYMENT.md)
- [P13 upgrade and rollback runbook](docs/P13_RELEASE_RUNBOOK.md)
- [Operations Agent configuration and contracts](docs/OPERATIONS_AGENT_FOUNDATION.md)
- Repository-owned cleanup and backup units under `ops/production/`

Use the runbook appropriate to the deployed version. Historical stage reports do not
authorize a new release or live inference campaign. Do not use
`.env.production.example` unchanged or run development resets against production.
A documentation-only README update does not require application deployment or moving
an existing release tag.

## Further documentation

- [Product Scope](docs/PRODUCT_SCOPE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Domain Model](docs/DOMAIN_MODEL.md)
- [Implementation Roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Demo Data Specification](docs/DEMO_DATA_SPEC.md)
- [Move Together](docs/P13C_MOVE_TOGETHER.md)
- [Privacy Data Map](docs/PRIVACY_DATA_MAP.md)
- [Reference Audit](docs/REFERENCE_AUDIT.md)

