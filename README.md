# LessonCraft

A lesson-planning workspace for Grade 9 and 10 teachers, built with React, Express, MongoDB, and CSS Modules.

## Setup

Requires Node.js 20.19 or later. On a new checkout, install dependencies first:

```powershell
npm.cmd install
```

```powershell
Copy-Item .env.example .env
```

Set `MONGODB_URI` to your MongoDB connection string and generate a session secret locally:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Put the generated value in `SESSION_SECRET` in `.env`. Add your Gemini key to `GEMINI_API_KEY` to enable outline generation. Keep `.env` private; it is ignored by Git. Never add these values to React code or `VITE_` variables.

Use a dedicated MongoDB database user with only read/write access to this app's database, and restrict Atlas network access to the server that runs Express. Do not use an administrator database account.

Start the API and frontend together:

```powershell
npm.cmd run dev
```

The Vite dev server proxies `/api` to Express, so browser requests stay same-origin. A new account starts with an empty outline list. Existing browser-stored data is not automatically imported.

## Current features

- Email/password registration and login with MongoDB-backed sessions.
- Per-account teacher preferences and lesson outlines stored in MongoDB.
- My Outlines library with title, subject, and subtopic search and grade and subject filters.
- Gemini outline generation through the Express API; the key is never sent to the browser.
- Outline deletion, responsive navigation, and a getting-started dialog.

## Security

- Passwords are hashed with bcrypt. Session IDs are opaque, rotated after login, stored in MongoDB, and delivered only in `HttpOnly`, `SameSite=Strict` cookies (`Secure` in production).
- Mutating requests require a same-origin check and a session-bound CSRF token. API bodies and Gemini output are validated with strict Zod schemas.
- Helmet headers, request-size limits, per-IP rate limits, strict Mongoose schemas, and per-user database filters are enabled. CORS is intentionally not enabled; serve the frontend and API on the same origin in production.
- The in-memory rate limiter is suitable for a single server process. Use a shared rate-limit store for multi-instance production deployments and configure `TRUST_PROXY` only for a trusted reverse proxy.
- In production, serve the frontend and `/api` on the same HTTPS origin. Set `NODE_ENV=production`, `APP_ORIGIN` to that exact origin, and `HOST=0.0.0.0` if the host requires it. Set `TRUST_PROXY=true` only when there is exactly one trusted proxy in front of Express.
- This is a hardened baseline, not a guarantee of maximum security. It does not yet include email verification, password reset, or multi-factor authentication. Restrict MongoDB network access and use a database account with only the required database permissions.

## Source structure

```text
public/             Favicon
src/
  components/       Shared UI, navigation, and outline displays
  context/          Authenticated workspace state
  data/             Curriculum options
  lib/              API and formatting helpers
  pages/            Page components and their CSS Modules
  App.jsx           Page routes
  main.jsx          React entry point and providers
  global.css        Shared fonts, colors, and base styles
server/
  middleware/       Session authentication and CSRF/origin checks
  models/           User and outline schemas
  routes/           Auth, workspace, and Gemini API routes
  validation.js     Strict request and generated-output schemas
```

`package.json` lists packages and commands; `package-lock.json` records dependency versions. `index.html` is the HTML entry point, and `vite.config.js` configures Vite and the development API proxy.

## Frontend guides

- [Frontend file guide](docs/FRONTEND_GUIDE.md)
- [React handbook](docs/REACT_HANDBOOK.md)

## Viva concepts

| Concept              | Example in this project                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| Components           | Reusable buttons, page headings, cards, and dialogs                      |
| Props                | Passing an outline to OutlineDocument or OutlineTable                    |
| useState             | Form selections and dialog visibility                                    |
| Context / useContext | Sharing authenticated profile and outline data across pages             |
| useEffect            | Updating the page title and opening/closing a dialog                     |
| useRef               | Referring to the native dialog element                                   |
| React Router         | Selecting a page from the URL without a full page reload                 |
| CSS Modules          | Keeping component styles separate                                        |
| Session cookies      | Keeping the login session in an HttpOnly cookie                          |
| map / filter / loops | Rendering lists, filtering examples, and counting lesson totals          |
| Controlled inputs    | Inputs read their value from state and update it through change handlers |

## Explain the flow

`main.jsx` starts React. `App.jsx` defines routes. `AppLayout` supplies shared navigation and renders the active page through `Outlet`.

`LessonDetailsForm` owns its selections. Changing a class or subject clears dependent topic and subtopic selections. Submitting calls the Express API; Gemini generates a validated draft, and MongoDB saves it under the signed-in user.

`WorkspaceProvider` loads the signed-in user's workspace and exposes profile, outline, and authentication actions. Express validates requests, enforces session ownership, and accesses MongoDB. API responses omit internal fields such as password hashes and database ownership IDs.

## Demo order

Create account → Settings → Create outline → Generate and review → Delete or create a similar outline → Sign out and sign back in.

## Build

`npm.cmd run build` bundles the frontend into the generated `dist` folder.

To check a build in the browser, follow the demo order above.

## Keeping the code easy to explain

- Dashboard totals use a regular `for...of` loop.
- Form updates use object spread (`...`) to copy existing values before changing one field. React needs a new object when state changes.
- Named functions handle selection changes and saving preferences.
- Notifications stay visible until their close button is clicked. There are no notification timers.
- CSS uses ordinary classes, borders, spacing, Flexbox, Grid, and media queries. A media query changes the layout for smaller screens.
- Shared CSS variables keep colors consistent. For example, `var(--color-primary)` reads the main button color defined in `global.css`.
- There are no animations, transitions, transforms, blur effects, or complex CSS selectors.

## Saved Outlines backup

My Outlines opens at `/outlines` and lists the current account’s saved lessons. The previous Saved Outlines implementation is preserved in a local recovery copy at `backups/saved-outlines-backup.json`.
