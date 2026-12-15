# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep React Router routes and the shared API client. Each page (Activities, Teams, Leaderboard, Workouts) fetches from relative `/api` paths, shows a meaningful empty state when the list is empty (for example "No teams yet"), and announces API failures with an element using `role="alert"`. Replace the "Implementation pending" placeholder.
- Logic tier decision: Implement Express routes and services in `octofit-tracker/backend/src`. Validate input before touching the database and return deliberate 4xx responses (400 for invalid input, 404 for unknown user or team) so Mongoose cast errors never surface as 500s.
- Data tier decision: Use the existing Mongoose models and seed script in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts`. Do not change the database port (27017) or add authentication; keep the API port private behind the Vite proxy.
- Activity tracking approach: `POST /api/activities` validates that `userId` and `teamId` are well-formed IDs and reference an existing user and team, then stores `user`, `team`, `type`, and `minutes` with computed `points` and `occurredAt`. `GET /api/activities` lists records.
- Team management approach: `POST /api/teams` rejects a missing `name` with 400 and stores `name` and `mascot`. `GET /api/teams` returns the stored teams with their members.
- Leaderboard approach: Aggregate activity points per team, sort by total descending, and return `teamName`, `totalPoints`, and a 1-based `rank`.
- Workout suggestions approach: Look up the seeded user by email (404 if not found), read recent activity, and return suggestions whose first `focus` matches the user's goal or recent activity, each with a `reason`.

Implementation order (smallest safe steps): data tier first (models and seed), then teams, then activities (they depend on users and teams), then leaderboard (depends on activities), then workout suggestions, and the frontend last, one page at a time against its failing tests.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`. A failure means a model, schema, or seed problem, or that MongoDB is not running on 27017.
- API command: `npm run test:api --prefix octofit-tracker/backend`. A failure means a route is missing or does not follow the API contract (status code, response shape, validation).
- Frontend command: `npm test --prefix octofit-tracker/frontend`. Baseline: 15 tests fail because pages still show "Implementation pending". They expect an empty-state message and a `role="alert"` on API errors. Done when all 15 pass.
- Backend build command: `npm run build --prefix octofit-tracker/backend`. A failure means a TypeScript error.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`. A failure means a TypeScript or bundling error.

Acceptance: all data, API, and frontend tests pass and both builds succeed.
