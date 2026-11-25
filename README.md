# FABRIC Portal

FABRIC Portal is a web-based interface for the [FABRIC testbed](https://fabric-testbed.net). It reflects the user's rights and project associations, allowing them to view resources, manage projects and experiments. Portal relies on [CILogon](https://www.cilogon.org/home)/[COmanage](https://www.cilogon.org/comanage) for federated authentication and on FABRIC system services for authorization.

## Overview

Portal provides a graphical user interface to testbed functions:

- **Dashboard (homepage)** — testbed totals (slices, users, projects, publications), testbed capacity, most loaded / most available sites, and facility updates.
- **Resources** — interactive topology map with a site detail panel; tables of sites, links (with live traffic), and facility ports; per-site detail pages; a list of measurement and monitoring tools.
- **Experiments** — project, slice, token, SSH key, and artifact management (UI varies by user privileges).
  - **Project Management** — create/edit projects, manage permissions and memberships via the Core API.
  - **Credential Management** — link to the Credential Manager app for creating/refreshing/revoking tokens.
  - **SSH Key Management** — view, generate, upload, or delete sliver/bastion keys.
  - **Slice Builder** — graphical topology editor for defining experiment slices.
  - **Slice Viewer** — visualize slice topology and information.
  - **Artifacts** — browse artifacts, with a link to the Artifact Manager app.
- **User Profile** — account info, roles, SSH keys, slices, artifacts, publications, and editable bio/pronouns/title/website.
- **Top bar links** — monitoring tools, JupyterHub, Knowledge Base, Contact Us, and About / Community menus. The Community entries (events, news, newsletter, funding opportunities, publications, and others) link to external FABRIC sites; they are not pages of this application.

### System Components

- **Portal** — this Next.js application; proxies all API calls through server-side route handlers.
- **FABRIC Core API** — people, project, and SSH key management.
- **Orchestrator API** — slice/sliver management and resource availability.
- **CILogon/COmanage** — federated OIDC authentication and identity attributes.
- **Credential Manager** — issues tokens for testbed access.
- **Artifact Manager** — stores and serves experiment artifacts.
- **Publications Tracker** — FABRIC user publications.
- **Public Metrics** — Prometheus endpoint behind the link-traffic figures on the resource map.
- **QA Bot** (optional) — backs the in-portal chatbot.
- **Knowledge Base** — documentation, user guides, and community forum.
- **JupyterHub** — on-demand notebooks for experimenters.

## Prerequisites

- [Node.js](https://nodejs.org/en/) v22 LTS (npm is included)
- [Docker](https://www.docker.com/) and Docker Compose (for deployment)
- SSL certificates (`ssl/fullchain.pem` and `ssl/privkey.pem`). The repository ships a self-signed `CN=localhost` placeholder pair for local use; replace it for any real deployment
- A [CILogon OIDC client](https://cilogon.org/oauth2/register) registration

## Configuration

Backend URLs come from environment variables, falling back to a `config.json` file at the project root (`lib/api/config.js`). An environment variable wins over the matching `config.json` key. There are no built-in defaults: a URL that is set in neither place is `undefined`, and the features that use it fail at request time (the build still succeeds).

Copy both templates, then replace every `<placeholder>` in `config.json` with your endpoint. The templates contain no real hosts, and a placeholder left in place still builds but fails at request time.

```bash
cp config.json.template config.json   # replace every <placeholder>
cp env.template .env                  # URL overrides are commented out; uncomment only the ones you set
```

| `config.json` key | Environment override | Required | Used for |
|---|---|---|---|
| `fabricCoreApiUrl` | `FABRIC_CORE_API_URL` | yes | Core API — people, projects, SSH keys |
| `orchestratorApiUrl` | `ORCHESTRATOR_API_URL` | yes | Orchestrator — slices, resources |
| `credentialManagerApiUrl` | `CREDENTIAL_MANAGER_API_URL` | yes | Credential Manager API — token creation/refresh/revoke |
| `credentialManagerAppUrl` | `CREDENTIAL_MANAGER_APP_URL` (server render only, see below) | yes | Credential Manager app — browser-facing URL |
| `artifactManagerApiUrl` | `ARTIFACT_MANAGER_API_URL` | yes | Artifact Manager API — artifact CRUD |
| `artifactManagerAppUrl` | `ARTIFACT_MANAGER_APP_URL` (server render only, see below) | yes | Artifact Manager app — browser-facing URL |
| `publicationsTrackerApiUrl` | `PUBLICATIONS_TRACKER_API_URL` | yes | Publications tracker API |
| `publicMetricsUrl` | `PUBLIC_METRICS_URL` | yes | Public metrics (Prometheus) API — link traffic on the resource overview map |
| `qaToolApiUrl` | none (`config.json` only) | no | QA Bot tool API — the chatbot is hidden when unset |
| `qaToolApiKey` | none (`config.json` only) | no | QA Bot tool API key |

Things to know:

- `config.json` is compiled into the build. Create or change it **before** `npm run build` / `docker compose build`; editing or mounting it afterwards has no effect.
- `.env` is also picked up at build time and travels with the build. Environment variables set on the running process or container (for example under `environment:` in `docker-compose.yml`) are read at start-up and need no rebuild.
- Set `credentialManagerAppUrl` and `artifactManagerAppUrl` in `config.json`. They are used by components that run in the browser, where the environment override is not available, so an override alone leaves the link empty or inconsistent.
- Everything in `config.json` is included in the JavaScript sent to the browser, including the backend URLs and `qaToolApiKey`. Do not put anything in it that must stay secret.
- `config.json.template` and `env.template` list every setting the portal uses. (`lib/api/config.js` also reads `resourceLinkApiUrl` / `RESOURCE_LINK_API_URL` for `/api/links`, which no page currently calls, so it is not in the templates.) When upgrading an existing deployment, compare your files against the templates for new keys:

  ```bash
  diff <(grep -oE "\"[A-Za-z]+\":" config.json.template | sort) <(grep -oE "\"[A-Za-z]+\":" config.json | sort)
  ```

## Local Development

Complete [Configuration](#configuration) first, then:

```bash
npm install
npm run dev          # starts on http://localhost:3001
```

The dev server on its own serves the public (logged-out) pages only. Signing in goes through Nginx and Vouch Proxy (`/login`, `/auth`, `/logout` are handled there), so authenticated pages need the full stack from [Deployment](#deployment) in front of the app.

## Deployment

The application is deployed as three Docker containers behind Nginx with Vouch Proxy for OIDC authentication.

### 1. Configure backend URLs

Create `config.json` and `.env` as described in [Configuration](#configuration). Do this before building the image in step 6: both files are copied into the build.

### 2. Configure Docker Compose

Copy the template and adjust ports or service settings as needed:

```bash
cp docker-compose.yml.template docker-compose.yml
```

The default exposes Nginx on ports `8080` (HTTP redirect) and `8443` (HTTPS). To override a backend URL per container without rebuilding, add its environment variable under the `portal-app` service `environment` key (the template lists them, commented out). Mounting a `config.json` into the container does not work, because it is compiled in at build time.

### 3. Configure Vouch Proxy

Copy the template and fill in your CILogon client credentials:

```bash
cp vouch/config.yml.template vouch/config.yml
```

Edit `vouch/config.yml` — set at minimum:
- `vouch.jwt.secret` — a random string (>= 44 characters)
- `vouch.cookie.domain` — your deployment domain
- `vouch.cookie.name` — the JWT cookie name (e.g. `fabric-service-alpha`)
- `vouch.cookie.secure` — `true` for any HTTPS deployment (the template ships `false`)
- `oauth.client_id` and `oauth.client_secret` — from your CILogon registration
- `oauth.callback_url` — `https://<your-domain>/auth`
- `vouch.post_logout_redirect_uris` — `https://<your-domain>`

### 4. Configure Nginx

Copy the template and update for your deployment:

```bash
cp nginx/default.conf.template nginx/default.conf
```

Key values to verify:
- HTTPS redirect port in the HTTP server block (default: `8443`)
- SSL certificate paths (default: `/etc/ssl/fullchain.pem`, `/etc/ssl/privkey.pem`)
- Cookie name and domain in the `/logout` block. The template hardcodes `fabric-service-alpha` and `fabric-testbed.net`; they must match `vouch.cookie.name` and `vouch.cookie.domain`, otherwise logout does not clear the session cookie

### 5. Add SSL Certificates

Place your certificates in the `ssl/` directory, replacing the self-signed placeholder files:

```
ssl/fullchain.pem
ssl/privkey.pem
```

### 6. Build and Run

```bash
docker compose up -d --build
```

The portal will be available at `https://<your-domain>:8443`.

### Service Architecture

```
┌──────────┐       ┌──────────────┐        ┌─────────────┐
│  Client  │──443──│    Nginx     │──9090──│ Vouch Proxy │──→ CILogon
│ (browser)│       │ (SSL + auth) │        │   (OIDC)    │
└──────────┘       └──────┬───────┘        └─────────────┘
                          │ 3000
                   ┌──────┴───────┐
                   │  Portal App  │──→ Core API
                   │  (Next.js)   │──→ Orchestrator API
                   └──────────────┘──→ Credential Manager
```

The portal app also calls the Artifact Manager, the Publications Tracker and the Public Metrics endpoint. The diagram shows container-internal ports; the compose template publishes Nginx on host ports `8080` and `8443`.

## Scripts

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Development server with hot reload (port 3001) |
| `npm run build` | Production build (Next.js standalone output) |
| `npm start` | Production server on port 3000 (`node .next/standalone/server.js`). Requires `npm run build`, then copy the static assets next to the server as the `Dockerfile` does: `cp -r .next/static .next/standalone/.next/static && cp -r public .next/standalone/public`. Without that step pages load but scripts, styles and images return 404 |
| `npm run lint` | ESLint |
