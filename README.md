# VAYORA GLOBAL

VAYORA GLOBAL is an international import and export website with a product catalogue, enquiry forms, and an administrator dashboard. The repository is an npm workspaces monorepo containing a React client and an Express API backed by PostgreSQL and Prisma.

## Technology

- **Client:** React, TypeScript, Vite, React Router, Tailwind CSS
- **API:** Node.js, Express, TypeScript
- **Database:** PostgreSQL with Prisma
- **Deployment:** Two independent Vercel projects from this repository
- **Node.js:** 22.12 or newer

## Repository layout

```text
client/                 React application and Vite configuration
server/                 Express API, Prisma schema, migrations, and seed
package.json            Workspace scripts
package-lock.json       Shared npm lockfile
```

## Local development

1. Install Node.js 22.12+ and npm, then install dependencies from the repository root:

   ```sh
   npm install
   ```

2. Create the server environment file and configure it:

   ```sh
   cp .env.example server/.env
   ```

   At minimum, set `DATABASE_URL` to a PostgreSQL connection string and `JWT_SECRET` to a long, random value. For local development, set `NODE_ENV=development`, `CLIENT_URL=http://localhost:5173`, and `CORS_ORIGINS=http://localhost:5173`. `DIRECT_DATABASE_URL` is optional; use it when migrations need a direct database connection rather than the pooled `DATABASE_URL`.

3. If you need to change the client API target, copy the client environment template:

   ```sh
   cp client/.env.example client/.env.local
   ```

   Leave `VITE_API_URL` empty for local development. Vite proxies `/api` to `http://localhost:4000` by default. Set `VITE_API_TARGET` if your local API uses a different address.

4. Generate the Prisma client and apply local migrations:

   ```sh
   npm run db:generate
   npm run db:migrate
   ```

   To create or update the initial administrator, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`, then run:

   ```sh
   npm run db:seed
   ```

5. Start both applications:

   ```sh
   npm run dev
   ```

   The Vite client runs at `http://localhost:5173`; the API runs at `http://localhost:4000`.

## Useful commands

Run these commands from the repository root unless noted otherwise:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API and client in development mode |
| `npm run dev:server` | Start only the API |
| `npm run dev:client` | Start only the Vite client |
| `npm run build` | Generate Prisma Client and build both applications |
| `npm run typecheck` | Type-check the server and client |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Create/apply development migrations |
| `npm run db:seed` | Seed the administrator account |
| `npm run db:studio` | Open Prisma Studio |
| `npm run test:api` | Run the API smoke test against an already-running API |

For production migrations, run `npm --workspace server run db:deploy`. **Do not use `db:reset` against a production database**; it resets the database.

The API smoke test creates and deletes test records and temporarily changes the administrator password. Use a local or disposable staging database only. It requires `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Remote targets additionally require `ALLOW_REMOTE_SMOKE_TESTS=true` and a matching `SMOKE_TEST_ORIGIN`.

## Environment variables

The templates are [.env.example](./.env.example) for the server and [client/.env.example](./client/.env.example) for the client. Never commit real secrets or copy production credentials into these templates.

### Server

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by the API |
| `DIRECT_DATABASE_URL` | No | Direct PostgreSQL connection for migrations; falls back to `DATABASE_URL` |
| `JWT_SECRET` | Yes | Secret used to sign administrator sessions; use a high-entropy value |
| `NODE_ENV` | No | Use `production` for deployment |
| `CLIENT_URL` | No | Client origin, for example `https://www.example.com` |
| `CORS_ORIGINS` | No | Comma-separated list of exact allowed client origins |
| `ADMIN_EMAIL` | For seeding | Email for the initial administrator |
| `ADMIN_PASSWORD` | For seeding | Initial administrator password; the seed requires at least 10 characters |
| `ADMIN_NAME` | No | Initial administrator display name |
| `MAIL_ENABLED` | No | Set `true` to enable email delivery |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | For email | SMTP server configuration |
| `MAIL_FROM_NAME`, `MAIL_FROM_EMAIL`, `MAIL_NOTIFY_TO` | No | Sender and notification addresses |
| `PORT` | No | Local standalone API port; defaults to `4000` |

### Client

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | For separate deployment | API origin without `/api`, for example `https://api.example.com`; the client appends `/api` |
| `VITE_API_TARGET` | No | Local Vite proxy target; defaults to `http://localhost:4000` |

All `VITE_*` values are public build-time settings. Do not put database credentials, JWT secrets, or other private values in client environment variables.

## Deploying to Vercel

Create **two Vercel projects** connected to this repository. Keep the root `package-lock.json` committed and let Vercel detect npm.

### API project

1. Set **Root Directory** to `server`.
2. Use Node.js **22.x** and build command `npm run build`.
3. Configure the server environment variables in the Vercel project settings. Set at least `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL`, and `CORS_ORIGINS`. Add SMTP variables only if email is enabled.
4. If the runtime connection string uses a pooler, set `DIRECT_DATABASE_URL` for migration commands.
5. Before serving traffic, apply migrations against the production database:

   ```sh
   npm --workspace server run db:deploy
   ```

   Run this from the repository root with the production database environment available. Seed the initial administrator with `npm run db:seed` only if required.

The server build and [Vercel configuration](./server/vercel.json) use the default Express app export in `server/src/index.ts`.

### Client project

1. Set **Root Directory** to `client`.
2. Select the Vite framework preset, build command `npm run build`, and output directory `dist`.
3. Set `VITE_API_URL` to the API origin **without** an `/api` suffix.
4. The [client Vercel configuration](./client/vercel.json) rewrites client-side routes to `index.html`.

### Domains, CORS, and sessions

Use the exact deployed client origin in both `CLIENT_URL` and `CORS_ORIGINS`; add any required preview origins explicitly. Avoid wildcard CORS origins.

Administrator authentication uses an HTTP-only, secure production cookie with `SameSite=Lax`. Use client and API custom domains under the same registrable domain (for example, `www.example.com` and `api.example.com`) so browsers send the session cookie as expected. Store all server secrets in Vercel environment settings, not in Git.

## Before production

- Review `npm audit` and resolve outstanding advisories.
- Confirm production environment variables and exact CORS origins.
- Apply migrations and verify database connectivity before directing traffic.
- Test login, cookie sessions, enquiries, and email delivery against a staging deployment.
- Keep backups and do not run database reset commands in production.
