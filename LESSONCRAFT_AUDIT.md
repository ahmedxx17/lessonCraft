# LessonCraft project audit

**21 December 2026 · React, Express, MongoDB and Gemini · Report only**

## What to fix first

1. **Keep workspaces separate when accounts change.** A stale browser tab can retry a save using the next teacher's session. Copied notes and late responses also need to be cleared or discarded.
2. **Make generation reliable.** I reproduced HTTP 502 with three syntactically valid Gemini responses. The server rejects fields that it then replaces with the teacher's original selections.
3. **Make errors readable.** The API's global rate limit can return text. The client assumes JSON and loses the HTTP status.
4. **Make older lessons reachable.** The server loads every lesson, but the dashboard links to only the newest four. Add a searchable, paginated library.

The three project JSON files parse successfully. No application code, dependency manifests, configuration, or backup contents were changed for this report.

## Security and privacy

### S1 · High priority · A save can follow an account switch

**Evidence from a simulated session change.** In [api.js](src/lib/api.js#L22), any 403 on a write triggers a fresh CSRF token request and one automatic retry. The client test recorded a profile save returning 403, a token refresh for a different session, and the same save being sent again under that session. [The profile route](server/routes/workspace.js#L23) correctly uses the user ID of the current session. On a shared computer the person viewing the old tab may therefore change the newly signed-in teacher's preferences or save a lesson to that account. No real account was accessed.

**Recommended change.** Stop automatic replay of authenticated writes on 403. Distinguish an expired session, a failed token check and a rejected origin. Refresh the workspace, verify the active account and require a deliberate resubmission if the session changed. Notify other tabs of login and logout. Keep server-side ownership checks.

**Acceptance check.** Switch between two test accounts in separate tabs. An old form must never save to the new account, even when the old tab missed the logout event.

### S2 · High priority · Old data can survive a change of user

**Found in code.** [OutlinePage.jsx](src/pages/outline/OutlinePage.jsx#L36) puts the copied lesson, including teaching notes, in browser history state. [LessonDetailsForm.jsx](src/pages/create/LessonDetailsForm.jsx#L15) accepts that state without checking its owner. Signing out leaves the current route in place. Also, [WorkspaceProvider.jsx](src/context/WorkspaceProvider.jsx#L104) applies completed profile and generation requests even if the user changed while they were pending.

**Recommended change.** Pass only an outline ID to the builder and resolve it against the active user's authorized data. Clear drafts and navigation state on logout. Cancel pending work where possible and ignore responses from previous sessions. On a protected request returning 401, clear private state and return to sign-in. Today a failed logout can leave stale data visible after session expiry.

**Acceptance check.** Start a similar lesson with a recognizable fake note, sign out and switch test accounts. Verify that Back, Forward and a delayed generation response never show the previous user's information. See [OWASP session management guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

### S3 · Before sharing · Keep credentials out of deliverables

The local `.env` contains populated database, session and Gemini settings. [Git ignore rules](.gitignore) cover it, but a manually zipped project may still include it. This folder has no Git history to inspect. The exact configured secret values were absent from the checked frontend build, existing `dist` files and backup. There is no evidence here that they were publicly exposed.

Exclude `.env`, browser profiles, caches and private exports from submissions. Supply a placeholder-only `.env.example`. If anyone outside the intended team received the populated file, rotate the affected credentials and invalidate old sessions. Never include secret values in logs or screenshots.

### S4 · Medium priority · Explain where teaching notes go

[The form](src/pages/create/LessonDetailsForm.jsx#L215) says notes are included with the outline. [The generator](server/routes/generation.js#L38) also sends them to Gemini and saves them in MongoDB. Explain this before submission and advise teachers to omit student names and sensitive records. Consider a separate private notes field excluded from generation.

## JSON files and API responses

| Item | Result | What it means |
| --- | --- | --- |
| [package.json](package.json) | Passed | Valid JSON. Name, version and dependency declarations agree with the lockfile root. All top-level dependencies were installed. |
| [package-lock.json](package-lock.json) | Passed | Valid JSON. No version discrepancies were found among lockfile entries with a corresponding installed package file. This does not establish dependency security. |
| [saved-outlines-backup.json](saved-outlines-backup.json) | Passed | All 49 entries matched their recorded SHA-256 hashes. All listed feature and integration files were present. Both embedded package files also parsed. |

**The backup contains old frontend source code, not saved teacher lessons.** Escaped newlines and quotes inside its strings are expected. Fifteen snapshot files differ from their current counterparts, including both package files. The old package scripts omit the backend. Restore the library selectively and connect it to today's authenticated workspace. Do not overwrite the current manifests or expect this file to restore MongoDB records.

### J1 · High priority · Valid JSON can still fail generation

[The Gemini request](server/routes/generation.js#L53) asks for JSON and lists fields in prose. [The validator](server/validation.js#L56) requires exact types, lengths, arrays and nested properties. The server validates the entire response before replacing title, grade, subject, subtopics, duration and instructions with the original selection.

I ran the Express route with simulated Gemini replies and in-memory persistence. Each case below changed just one field from the accepted example.

| Mock reply | Observed response |
| --- | --- |
| Grade `"9"`, duration `45`, instructions `""`, complete lesson with 45 minutes of sections | 201 Created |
| Grade changed to the number `9` | 502 Validation failed |
| Duration changed to the string `"45"` | 502 Validation failed |
| Empty optional teaching notes omitted from the model reply | 502 Validation failed |

**Recommended change.** Ask Gemini for only objectives, materials, sections, assessment and homework using a [structured output schema](https://ai.google.dev/gemini-api/docs/structured-output). Validate these fields, merge them with server-validated selections, then validate the complete lesson and section timing before saving. Keep the owner ID exclusively server-controlled. Log a request ID, failure stage and failing field paths without recording teacher notes, credentials or raw model output.

**Model maintenance.** [Server configuration](server/config.js#L12) and the local setting select `gemini-2.5-flash`. [Google's deprecation schedule](https://ai.google.dev/gemini-api/docs/deprecations#gemini-2.5-flash-models) says requests have been routed to `gemini-3.5-flash-lite` since 1 December 2026. Test the replacement explicitly and review pricing. The mocked failures above establish a schema mismatch, not a live provider outage.

### J2 · Medium priority · Some errors are treated as invalid JSON

[The global limiter](server/app.js#L13) uses the package's default text message. The auth and generation limiters already use JSON. [The API helper](src/lib/api.js#L19) calls `response.json()` before checking the status for every response except 204. A simulated text 429 produced a `SyntaxError` with no HTTP status. An HTML error page from a proxy can produce the same symptom.

Return a consistent JSON error object from every API limiter. In the client, preserve the status, handle empty bodies, check the content type and provide a safe fallback if parsing fails. Test JSON 400, empty 204, text 429 and HTML 502 responses. Show a retry time when available.

## Other backend and interface findings

| Priority | Finding and impact | Suggested improvement |
| --- | --- | --- |
| Medium | [Workspace](server/routes/workspace.js#L15) returns all full outlines on each load. [Dashboard](src/pages/dashboard/DashboardPage.jsx#L142) displays only four and [routing](src/App.jsx) has no library page. Older records remain stored but are hard to open. | Add owner-scoped pagination and search, lightweight list entries, a detail endpoint and separate totals. Verify that a fifth lesson is reachable and totals include every page. |
| Medium | [Generation](server/routes/generation.js#L12) limits all teachers sharing an IP to six attempts per hour per server process. Invalid submissions and upstream failures consume attempts. [Login and registration](server/routes/auth.js#L15) also share a limit. | Use an authenticated per-user generation allowance with a broader IP safeguard. Keep independent abuse controls for authentication. Show remaining quota and reset time. Use a shared store for multiple instances. |
| Medium | [Startup](server/index.js#L8) awaits Mongoose. [Sessions](server/session.js#L14) use a separate MongoDB connection. [Health](server/app.js#L26) checks only Mongoose. A session-store failure can leave sign-in unavailable even when the main database is connected. | Coordinate both connections, handle startup failures explicitly, include session readiness in service checks and close both connections on shutdown. Test with the session store unavailable. |
| Medium | [Registration](server/routes/auth.js#L30) creates the user before saving the session. If the second step fails, a 503 can leave an account that already exists. | Distinguish account creation from sign-in failure and offer a sign-in recovery path. Test a failed session save after a successful insert. |
| Medium | [Setup instructions](README.md#L7) recommend Node 20.19 and reference a missing `.env.example`. Installed Helmet, Google GenAI and concurrently declare Node 22 or newer. | Document a tested supported Node release, add an engines declaration and include a safe environment template. Check setup on a clean machine. |
| Medium | [Deletion text](src/pages/outline/OutlinePage.jsx#L90) says removal affects this browser. [The API](server/routes/workspace.js#L37) deletes the account's database record. [Help](src/components/layout/AppLayout.jsx#L225) also describes sample content and browser-local preferences. | Clarify that deletion affects the account across devices. Explain account storage and AI generation consistently. Add undo or a trash folder. |
| Low | [Password fields](src/pages/AuthPage.jsx) limit characters while [the server](server/validation.js#L15) limits UTF-8 bytes. Some multilingual passwords pass browser checks and receive a generic error. | Match the 72-byte check in the UI and give clear feedback before submitting. |
| Low | The isolated server run emitted a deprecation warning for the default import of `express-rate-limit`. | Use the named `rateLimit` import in the app, authentication and generation modules. |

## Useful additions in suggested order

| Feature | First useful version | Effort |
| --- | --- | --- |
| Searchable saved lessons | Browse every lesson, search by title and filter by subject, grade and date. Reuse the backed-up library UI selectively. | Medium |
| Edit and save | Let teachers change objectives, activities and homework without another Gemini call. Show the remaining minutes as they edit. | Medium |
| Print and PDF | Add print styles, page breaks and a print button. Exclude navigation and let teachers omit personal notes. | Small |
| Recovery and history | Let users restore a deleted lesson and return to a previous revision. | Medium |
| Weekly planner | Assign a lesson to a class and date, then show total planned time for the week. | Medium |
| Account recovery | Add verified email and expiring, single-use password reset links before opening registration widely. | Medium |

## Verification and limits

- Reviewed active React and Express source, validation, models, middleware, configuration, package metadata, backup contents and existing audit notes.
- All five existing tests passed with `npm.cmd run test:server`. These cover validation. The regular suite has no route or browser integration tests.
- An isolated local Express run returned 200 for CSRF initialization, 201 for registration, 200 for workspace loading, 204 for logout and 401 for workspace access after logout. Session storage, database calls and Gemini were simulated. The account-switch and text-429 checks used mocked client responses.
- The usual Vite build hit a filesystem access restriction loading its config. Importing that same config directly and running Vite in memory with output disabled succeeded across 1,948 modules.
- The npm advisory endpoint was unreachable, so dependency advisory status remains unknown. No live MongoDB, Gemini, production HTTPS, reverse proxy or full browser session was tested.
- Existing safeguards include bcrypt password hashing, session rotation, HttpOnly and SameSite cookies, production Secure cookies, origin and CSRF checks, request size limits, strict input validation and owner-scoped outline queries. Preserve these controls when making changes.

**Recommended release checks.** Add repeatable tests for two-account isolation, expiry during a save, failed session persistence, malformed or incomplete model output, section totals, non-JSON API errors, and browsing more than four lessons. Run the dependency advisory check in a connected environment and smoke-test the deployed HTTPS origin with disposable test data.
