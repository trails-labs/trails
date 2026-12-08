# Trails home

The home page of [trails.click](https://trails.click): the Trails app catalog and the one Trails sign-in.

- **React 19 + Vite**, a static multi-page site (home, `/privacy/`, `/legal/`). GitHub Pages builds and publishes it
  from `master` (`.github/workflows/publish-site.yml`).
- **Sign-in with any OIDC provider** (Keycloak for Trails): Authorization Code + PKCE from the browser. The page calls no
  API, so the token only shows who you are; it lives in memory. Each visit checks the provider's session quietly in a
  hidden frame (`/auth/silent.html`), so a signed-in person is recognised without a prompt.
  **Create account** asks the provider for its sign-up page (`prompt=create`).
- **Everything that differs per install is in `public/config.json`**: name, contact, sign-in provider, analytics and
  the app tiles. No rebuild needed to change it.

## Run locally

```sh
npm install
npm run dev
```

To try sign-in against another provider, put a `public/config.local.json` next to `config.json` (git-ignored; used
only on localhost).

## Sign-in provider setup

One public OIDC client:

| Setting | Value |
|---|---|
| Client id | `trails-home` (or `auth.clientId`) |
| Client type | public, standard flow (code) with PKCE S256 |
| Redirect URIs | `https://trails.click/`, `https://trails.click/auth/silent.html` |
| Post-logout redirect | `https://trails.click/` |
| Web origins | `https://trails.click` |

The provider must allow its pages in a frame from the home page's site for the quiet check (Keycloak: same site,
works by default). If it cannot be reached, the page says sign-in is paused and the apps still open.

## Self-host

```sh
docker build -t trails-home .
docker run -p 8080:80 -v $PWD/my-config.json:/usr/share/nginx/html/config.json:ro trails-home
```

## config.json

| Key | Meaning |
|---|---|
| `site` | `name`, `tagline`, `contactEmail`, `owner` |
| `auth` | `enabled`, `issuer`, `clientId`, `scope`, `accountUrl` (Manage account link), `signUp` (show Create account) |
| `analytics` | `url` and `app` for Trails Analytics; leave out to turn off |
| `apps[]` | `id`, `name`, `url`, `tagline`, `description`, `icon` (`life`, `money`, `soil`, `play`, `vault`) or `iconUrl`, `accent`, `status` (`live` / `soon`), `sso` (uses the Trails account) |
