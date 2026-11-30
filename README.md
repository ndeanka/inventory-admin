# inventory-admin

Angular admin UI for the public [inventory-api](https://github.com/ndeanka/inventory-api) showcase.

**Angular 19 · standalone · signals · OnPush · typed HttpClient**

## Run

```bash
# API first
cd ../inventory-api && docker compose up --build

# UI
npm start
```

Open `http://localhost:4200`.

API auth defaults to HTTP Basic `demo` / `demo` (see `src/environments/environment.ts`).

Set API base in `src/environments/environment.ts` if needed.

## What it shows

- Feature folder (`items/`) next to thin app shell
- List + create against `/api/v1/items`
- Clear error states when the API is down

## Author

[William Mlula](https://github.com/ndeanka)

## Sign-in setup

Sign-in uses Auth0 (PKCE). Set these in `src/environments/environment.ts` and `environment.prod.ts`:

- `auth0.domain`: your tenant, for example `your-tenant.us.auth0.com`.
- `auth0.clientId`: a Single Page Application in Auth0. Allow `http://localhost:4200` for callbacks, logout and web origins.
- `auth0.audience`: must equal the API's `APP_SECURITY_JWT_AUDIENCE`.

Users without an organization see the no-organization page. Invitation links open `/accept-invitation?token=…`.
