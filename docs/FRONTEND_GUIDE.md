# LessonCraft frontend guide

This guide follows the code at commit `97ae10a` on `refactor/code-quality-all`, plus the six local textbook files present during the review. File links are relative to this guide. Open the guide in Markdown preview to follow them.

**Start with a single click.** A teacher picks Biology in the lesson builder. `LessonSelect` reads the browser’s new value. `useLessonForm` asks `changeSelection` to clear the old topic and subtopics. React renders the form again, and `lessonOptions` now supplies Biology topics. No request goes to the server for this change. The first lesson-generation request happens on **Generate outline**.

That example explains the main split in this project. Components display the screen, hooks remember the user’s choices, plain JavaScript helpers calculate the next values, and services communicate with the server.

## Contents

1. [Starting the app and finding a page](#starting-the-app-and-finding-a-page)
2. [Shared workspace state](#shared-workspace-state)
3. [Requests and response data](#requests-and-response-data)
4. [Sign-in and missing pages](#sign-in-and-missing-pages)
5. [Layout and navigation](#layout-and-navigation)
6. [Reusable UI components](#reusable-ui-components)
7. [Dashboard and recent outlines](#dashboard-and-recent-outlines)
8. [Building a lesson](#building-a-lesson)
9. [Reading, copying and deleting outlines](#reading-copying-and-deleting-outlines)
10. [Profile and lesson preferences](#profile-and-lesson-preferences)
11. [Curriculum, shared rules and formatting](#curriculum-shared-rules-and-formatting)
12. [Stylesheet directory](#stylesheet-directory)
13. [Practice walkthrough and debugging](#practice-walkthrough-and-debugging)

## Starting the app and finding a page

### What the React terms mean here

| Term | Example in LessonCraft |
|---|---|
| Component | A function such as `OutlineRow` that returns the HTML-like JSX for part of a screen. Capitalized tags refer to components. Lowercase tags such as `tr` refer to browser elements. |
| Props | Inputs supplied by a parent. `OutlineTable` passes one `outline` into each `OutlineRow`. |
| Children | Content between a component’s opening and closing tags. `Modal` places this content below its title. |
| State | Values React remembers between renders. `menuOpen` controls whether the mobile menu is visible. A setter requests a new render. |
| Hook | A function called during rendering to access React features. The custom hook `useLessonForm` groups the state and actions for one form. |
| Derived value | Something calculated from existing data. The number of selected subtopics comes directly from `selection.subtopics.length`. |
| Effect | Work React performs after rendering, such as loading the workspace or changing the browser tab title. |
| Context | A way to supply data and actions to many descendants. A settings page can read the profile without passing it through every layout component. |
| Service | A plain JavaScript object that knows which endpoint to call and which fields to send. |
| CSS Module | A stylesheet imported as an object. `styles.header` resolves to a scoped class so different components can each have a class called `header`. |

### Project entry files

| File | What it does |
|---|---|
| [package.json](../package.json) | Lists packages and scripts. React renders the UI, React Router manages URLs, Lucide supplies icons, and Vite serves or builds the client. `npm run dev` starts the API and web client together. `npm run dev:client` starts only the client. `npm run build` creates production assets. `npm run preview` serves the built frontend. |
| [package-lock.json](../package-lock.json) | Records exact installed package versions and dependency relationships so installs can be reproduced. It contains no page logic. |
| [vite.config.js](../vite.config.js) | Enables React support, maps `@` to `src`, and forwards development requests beginning with `/api` to `http://127.0.0.1:3001`. Thus `@/lib/lesson` resolves to `src/lib/lesson.js`. A deployment needs its own way of serving the same API paths. |
| [index.html](../index.html) | Provides the initial title, description, viewport, theme color, Google font links and `div#root`. Its module script loads `src/main.jsx`. |
| [public/favicon.svg](../public/favicon.svg) | The green book icon used in the browser tab. The HTML refers to it as `/favicon.svg`. |
| [src/main.jsx](../src/main.jsx) | Imports global styles, finds `#root`, creates the React root and renders the wrapper hierarchy below. It runs when the browser starts the app. |

```text
StrictMode
└── BrowserRouter
    └── WorkspaceProvider
        └── App
            ├── AuthPage while connecting, signed out, or handling a load error
            └── Routes when signed in
                └── AppLayout
                    ├── Sidebar
                    ├── Topbar
                    ├── Outlet → current page
                    ├── Footer
                    ├── WorkspaceToast
                    └── GettingStartedModal when help is open
```

`StrictMode` enables development checks. It can run an effect an extra time in development, which can explain repeated startup requests. `BrowserRouter` reads the address and tracks navigation. `WorkspaceProvider` stays above the routes so a page change can reuse the loaded profile and outlines.

### [src/App.jsx](../src/App.jsx) — App

`App` reads `user`, `status`, `connectionError` and `loadWorkspace`. It checks the loading state first, then a connection error, then whether a user exists. Only a signed-in user reaches the route table. The same sign-in screen can appear at any URL, so there is no separate `/login` route. Signing in from a bookmarked outline can take the teacher directly to that outline.

| Browser URL | Component in the layout | What the teacher sees |
|---|---|---|
| `/` | `DashboardPage` | Overview, statistics and recent outlines |
| `/create` | `CreateOutlinePage` | Form for creating a lesson |
| `/outlines/:outlineId` | `OutlinePage` | One saved outline. The last segment becomes `outlineId`. |
| `/settings` | `SettingsPage` | Profile and preferred defaults |
| Any unmatched path | `NotFoundPage` | A link back to the overview |

`Route` declares which component belongs to a URL. `Routes` chooses the match. `Outlet` in `AppLayout` marks where the matched page appears. For example, clicking Settings swaps the main content while keeping the surrounding navigation mounted.

## Shared workspace state

### [src/context/WorkspaceContext.js](../src/context/WorkspaceContext.js)

`createContext(null)` defines the channel used by the provider and readers. The initial fallback is `null`. Components that destructure workspace values need to run under a provider, including when rendered in a test.

### [src/context/useWorkspace.js](../src/context/useWorkspace.js)

`useWorkspace()` returns `useContext(WorkspaceContext)`. A component can write `const { outlines, profile } = useWorkspace()` to access the latest shared values. The hook itself makes no HTTP request. React updates readers when the provider’s value changes.

### [src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx) — WorkspaceProvider

This component owns the data shared across pages. It renders its `children` inside `WorkspaceContext.Provider`. Its first effect calls `loadWorkspace()`.

| State | Initial value | How the UI uses it |
|---|---|---|
| `outlines` | Empty array | Dashboard statistics, recent table and outline lookup |
| `profile` | `defaultProfile` with six blank strings | Greeting, initials, settings, default subject, grade and duration |
| `user` | `null` | Determines whether the signed-in routes can render |
| `status` | `loading` | Moves through `authenticated`, `unauthenticated` or `error` after loading |
| `connectionError` | Empty string | Supplies the connection failure message and retry screen |
| `toast` | Empty string | Supplies a dismissible workspace notification |

**How the provider changes state**

| Function | What happens |
|---|---|
| `setWorkspace(workspace)` | Copies the returned user, nested profile and outline array into React state. |
| `resetWorkspace()` | Empties outlines, clears the user and restores blank preferences. Callers set the appropriate status. |
| `loadWorkspace()` | Clears an earlier connection error and calls `workspaceService.initialize()`. A successful load fills the workspace. HTTP 401 gives the sign-in screen. Other failures show a connection error with Retry. |
| `authenticate(action, credentials)` | Sends login or registration, loads the full workspace, then returns an empty string on success or a message on failure. `AuthPage` displays that string. |
| `logout()` | Calls the logout service. On success it clears workspace data, updates the status and sets a message. Returns a boolean. The workspace toast itself only renders while the layout is mounted. |
| `updateProfile(next)` | Sends the permitted settings fields and merges the returned profile into `profile`. Sets a success or failure toast and returns a boolean. |
| `generateOutline(selection)` | Calls the generation endpoint. On success it inserts the returned outline at the front of the list and returns that outline. On failure it sets a toast and returns `null`. |
| `deleteOutline(id)` | Waits for a successful delete response before filtering the ID out of the array. Returns `true` or `false` and supplies a toast. |
| `clearToast()` | Replaces the message with an empty string so the notification disappears. |

`setOutlines(current => [result.outline, ...current])` builds a new array using the latest state. This lets the dashboard update immediately when the teacher returns from a successful generation.

**Which copy of the profile should you follow?** Settings, the dashboard and the lesson form read the separate `profile` value. A successful save updates that value. The nested `user.profile` can retain the earlier data until the next workspace load.

## Requests and response data

### [src/lib/api.js](../src/lib/api.js)

This is the shared `fetch` wrapper. Each service supplies a path and, when needed, a method and body.

1. `request` defaults to GET and asks for JSON. It sets the JSON content type when there is a body.
2. For a method other than GET, HEAD or OPTIONS, it obtains a CSRF token if needed and includes it in the `X-CSRF-Token` header. The token is held in a module variable.
3. It sends same-origin credentials and converts the body to JSON.
4. A 204 response becomes `null`. Otherwise it reads JSON and stores any returned `csrfToken`.
5. On a 403 for a modifying request, it clears the token, fetches another and retries once. The internal `refreshCsrf` flag prevents an unlimited retry loop.
6. For an unsuccessful response it throws an `Error` with the server’s `error` message or a fallback and sets `error.status`. Successful requests return the decoded data.

`api.clearCsrf()` resets the cached token. One debugging detail matters here. A non-JSON response other than 204 can fail during parsing before the wrapper attaches an HTTP status to an error.

### [src/lib/authService.js](../src/lib/authService.js)

`authService.authenticate(action, credentials)` builds the login or registration path using the mode chosen by `AuthPage`. `logout()` waits for the server response before clearing the cached token. The provider handles the changes visible on screen.

### [src/lib/workspaceService.js](../src/lib/workspaceService.js)

`initialize()` obtains the token and then calls `load()`. After a successful login, the provider calls `load()` directly. `updateProfile` explicitly selects five writable fields. `deleteOutline` URL-encodes its ID. `generateOutline` forwards the lesson selection.

| Method and path | Frontend sends | Successful result used by the UI |
|---|---|---|
| `GET /api/auth/csrf` | No body | `csrfToken` |
| `POST /api/auth/register` | `email`, `password` | 201 with `user` and `csrfToken`, followed by a workspace load |
| `POST /api/auth/login` | `email`, `password` | 200 with `user` and `csrfToken`, followed by a workspace load |
| `POST /api/auth/logout` | No body | 204 with no body |
| `GET /api/workspace` | No body | `user` including `profile`, plus `outlines` |
| `PUT /api/profile` | `name`, `school`, `subject`, `grade`, `duration` | `profile` including the account email |
| `POST /api/generate` | `grade`, `subject`, `topic`, `subtopics`, `duration`, `instructions` | 201 with a saved `outline` |
| `DELETE /api/outlines/:id` | ID in the URL | 204 with no body |

The server handles persistence and calls the generation provider. React holds a working copy of the account’s data. Reloading the page requests that data again. The frontend has no local-storage database of saved lessons.

## Sign-in and missing pages

### [src/pages/AuthPage.jsx](../src/pages/AuthPage.jsx) — AuthPage

- `initializing` displays the connection screen. `connectionError` and `onRetry` supply the retry message and button.
- `mode` starts as `login`. `changeMode` switches between login and registration and clears the form error. The form keeps the entered email and password while switching.
- `email` and `password` are controlled inputs. Their values come from state and each change updates that state. Registration shows a 12-character minimum hint. Login permits a one-character minimum. The password field caps input at 72 characters. The server also checks UTF-8 byte length.
- `handleSubmit` prevents a full page reload, clears the old error, sets `pending`, awaits `authenticate` and displays any returned message. The submit button is disabled while pending.
- Once the provider has a user, `App` renders the requested workspace route. The form needs no separate redirect.

### [src/pages/NotFoundPage.jsx](../src/pages/NotFoundPage.jsx) — NotFoundPage

Renders `EmptyState` with an explanation and **Back to overview**. A URL such as `/unknown` comes here. A URL such as `/outlines/missing` matches the outline route and gets its own missing-outline message instead.

## Layout and navigation

These files share [AppLayout.module.css](../src/components/layout/AppLayout.module.css). The layout owns the two open or closed states so several controls can operate the same menu and help dialog.

### [src/components/layout/AppLayout.jsx](../src/components/layout/AppLayout.jsx) — AppLayout

- `useLocation()` supplies `pathname`. `getPageLabel` translates it into Overview, Create outline, Settings, Outline details or Page not found.
- An effect scrolls to the top and sets the browser title to the page label followed by LessonCraft when the location changes.
- `menuOpen` controls the small-screen navigation and the backdrop button. `closeMenu` sets it to false. `guideOpen` controls whether the help dialog is mounted.
- The layout reads `profile`, `logout`, `toast` and `clearToast` from context. It computes initials once for the sidebar and top bar.
- A keyboard skip link targets the main content. The `Outlet` goes inside that content, followed by a footer that calculates the current year.

### [src/components/layout/Sidebar.jsx](../src/components/layout/Sidebar.jsx)

| Component or helper | Responsibility |
|---|---|
| `Sidebar` | Displays the brand link, teacher workspace label, main navigation and account section. Uses `menuOpen` to add the mobile visibility class. |
| `navigation` | Holds the two primary destinations, labels and icons for Overview and Create outline. |
| `navigationClass` | Receives React Router’s `isActive` value and computes the CSS classes for an active or inactive link. Settings uses it too. |
| `SidebarNavigation` | Maps the two destinations to `NavLink` elements. The home link uses exact matching. Clicking either link calls `closeMenu`. |
| `SidebarNote` | Displays the decorative leaf icon and short message. It reads no workspace data. |
| `SidebarAccount` | Shows Settings, Help, the profile link with initials and name, and Sign out. Help closes the mobile menu before opening the guide. Sign out invokes the provider’s `logout` action. |

### [src/components/layout/Topbar.jsx](../src/components/layout/Topbar.jsx) — Topbar

Receives `menuOpen`, `setMenuOpen`, `pageLabel`, `setGuideOpen` and `initials`. The menu button switches between the menu and close icons and updates `aria-expanded`. The current label appears in the breadcrumb. The help icon opens the same dialog as the sidebar, and the avatar links to Settings.

### [src/components/layout/GettingStartedModal.jsx](../src/components/layout/GettingStartedModal.jsx) — GettingStartedModal

Wraps a three-step help list in the shared `Modal`. The close callback sets `guideOpen` to false. **Create an outline** closes the dialog and navigates to `/create`. The text about sample content and browser storage is older copy. Follow the workspace service and generation request to see how the current app actually saves lessons.

### [src/components/layout/WorkspaceToast.jsx](../src/components/layout/WorkspaceToast.jsx) — WorkspaceToast

Keeps a polite live region on the page so assistive technology can announce changes. A nonempty `toast` displays a check icon, message and dismiss button. Clicking dismiss calls `clearToast`. The component receives a string with no separate success or error type, so both use the same icon. It has no automatic timer.

## Reusable UI components

### [src/components/ui/index.js](../src/components/ui/index.js)

Re-exports five default components under named exports. That is why pages can import `Button`, `PageHeading` and `EmptyState` together from `@/components/ui`. This file adds no elements to the screen.

### [src/components/ui/Button.jsx](../src/components/ui/Button.jsx) — Button

| Usage | What it renders and why |
|---|---|
| `<Button to="/create">Create</Button>` | A React Router `Link`. It changes the URL and can carry `state`, as the copy-outline action does. |
| `<Button type="submit">Save</Button>` | A native button that submits the enclosing form. |
| `<Button onClick={onClose}>Keep outline</Button>` | A normal button. Its default type is `button`, avoiding accidental form submission. |

`variant` chooses primary, secondary, ghost or danger styling. `size="small"` adds compact spacing. `className` adds caller styles and `children` supplies text or icons. The native button branch applies `disabled` and turns `descriptionId` into `aria-describedby`. The link branch forwards `state` and `onClick`.

### [src/components/ui/EmptyState.jsx](../src/components/ui/EmptyState.jsx) — EmptyState

Displays a book icon, `title` and `description`. If `actionTo` exists, it adds a button using `actionLabel`. The dashboard uses it for an empty library. The missing page and missing-outline screens use it for recovery links.

### [src/components/ui/Modal.jsx](../src/components/ui/Modal.jsx) — Modal

Uses `useRef` to reach a native `dialog`. An effect calls `showModal()` on mount and closes the dialog during cleanup. The close icon, Escape cancellation and a click on the dialog background reach `onClose`. The target comparison prevents a click on the inner content from acting as a backdrop click. The parent decides when to remove the modal. `title` supplies the heading and accessible name, while `children` supplies the body.

### [src/components/ui/PageHeading.jsx](../src/components/ui/PageHeading.jsx) — PageHeading

Always renders `title` as the main heading. It can also render an `eyebrow` above it, a `description` below it, and `children` in an actions area. The dashboard places its date in this slot. Settings uses the text portion alone.

### [src/components/ui/SubjectBadge.jsx](../src/components/ui/SubjectBadge.jsx) — SubjectBadge

Receives a subject string and uses `subjectColors[subject]` to select a CSS class. Unrecognized subjects use green. Both the recent-outline table and the document header render this component, keeping their labels consistent.

## Dashboard and recent outlines

### [src/pages/dashboard/DashboardPage.jsx](../src/pages/dashboard/DashboardPage.jsx)

| Component or helper | How it works |
|---|---|
| `DashboardPage` | Reads `profile` and `outlines`. It trims the name, takes the first word or falls back to “teacher”, gets the local date and composes the page. |
| `getGreeting(hour)` | Before noon gives Good morning, noon to before 18:00 gives Good afternoon, and 18:00 onward gives Good evening. The time is evaluated when the component renders. |
| `formatDashboardDate(date)` | Formats the visible short weekday, month and day. The `time` element also receives an `en-CA` date value. |
| `DashboardHero` | Renders the introductory panel, **Create a lesson outline** link and decorative `LessonIllustration`. |
| `RecentOutlines` | Shows the full count, then passes `outlines.slice(0, recentOutlineLimit)` to the table. `recentOutlineLimit` is four. An empty array produces the invitation to create a first lesson. |
| `DashboardTips` | Provides the two static teaching and curriculum messages at the bottom. |

The dashboard uses the order supplied by the workspace. The backend loads newest first, and successful generation inserts the new item at the front. No sorting happens inside the table.

### [src/pages/dashboard/DashboardStats.jsx](../src/pages/dashboard/DashboardStats.jsx)

`summarizeOutlines(outlines)` goes through the full array, keeps a list of unique subjects and adds each numeric duration. It divides total minutes by 60, rounds down for hours and uses the remainder for minutes.

`DashboardStats` builds three cards using label, value, note, icon and color. Counts are padded to two digits. For example, five 45-minute Biology lessons produce **05 saved outlines**, **01 subject** and **3h 45m**. Only four rows appear below because the summary and recent list use different input sizes.

### [src/pages/dashboard/LessonIllustration.jsx](../src/pages/dashboard/LessonIllustration.jsx) — LessonIllustration

Draws the small example lesson sheet in the dashboard banner using JSX and CSS. The Grade 10 Biology text is fixed. `aria-hidden` marks the illustration as decorative. It can appear even when the teacher has never created a lesson.

### [src/components/outlines/OutlineTable.jsx](../src/components/outlines/OutlineTable.jsx)

- `OutlineTable({ outlines })` creates the scroll wrapper, column headings and table body. It maps each item to `OutlineRow` using `outline.id` as the React key.
- `OutlineRow({ outline })` computes one destination, `/outlines/<id>`, for both the title and arrow links. It displays the title, subtopic count, `SubjectBadge`, grade, duration and a formatted creation date. The arrow has an accessible name containing the lesson title.

The caller decides which outlines to display. This file handles rows and links without fetching data.

## Building a lesson

### [src/pages/create/CreateOutlinePage.jsx](../src/pages/create/CreateOutlinePage.jsx)

`CreateOutlinePage` lays out a page heading, `LessonDetailsForm` and `BlankOutlinePreview`. The preview is a static illustration with instructions and a draft-saving label. Typing notes or changing the topic updates the form. After a successful request the app navigates to a separate outline page to display the generated content.

### [src/pages/create/LessonDetailsForm.jsx](../src/pages/create/LessonDetailsForm.jsx)

| Component or helper | Inputs and behavior |
|---|---|
| `LessonDetailsForm` | Calls `useLessonForm()` once, connects its `handleSubmit` to the form and passes selection values, options and callbacks to each control. |
| `LessonSelect` | Produces a label, optional step number, disabled placeholder, select and chevron. Its `id` is also the selection key passed to `updateSelection(id, value)`. Subject, topic and duration reuse this markup. |
| `formatDuration` | Changes the displayed label from `45` to “45 minutes”. The submitted option value stays the string `"45"`. |
| `TeachingNotes` | Controls the optional `instructions` textarea. It uses `lessonLimits.instructions` for the length cap and calls `updateSelection` as text changes. |
| `GenerationControls` | Disables submission when `generating` is true or `isLessonComplete(selection)` is false. It switches the label during generation and connects the review reminder to the button with `descriptionId`. |

Subject needs a grade. Topic needs a subject. Both selects are marked required. The duration select relies on the completeness check. Changing the displayed option text does not change the stored duration value.

### [src/pages/create/GradeSelector.jsx](../src/pages/create/GradeSelector.jsx) — GradeSelector

Maps the shared grades to radio inputs in one group. `selection.grade === grade` determines the checked choice, its selected styling and the check icon. Choosing a new radio calls `updateSelection('grade', grade)`. The dependent-field rules live in `lessonSelection.js`.

### [src/pages/create/SubtopicSelector.jsx](../src/pages/create/SubtopicSelector.jsx)

`SubtopicSelector` shows a prompt when no subtopics are available. With a valid topic it displays the count when nonzero, a **Select all** or **Clear all** button, and one `SubtopicCheckbox` per option.

`SubtopicCheckbox` gets the subtopic text, a `selected` boolean and `toggleSubtopic`. The same boolean drives the native checkbox and highlight class. Clicking the label or checkbox updates the form through the callback.

### [src/pages/create/lessonSelection.js](../src/pages/create/lessonSelection.js)

This file contains three plain functions. They can be called in a Node test without rendering React.

- `initialSelection(profile, copiedSelection)` uses the copied selection when supplied. Otherwise it takes grade, subject and duration from the profile and starts with blank topic, empty subtopics and blank instructions.
- `lessonOptions(selection)` follows the curriculum from grade to subject to topic and returns `availableSubjects`, `availableTopics` and `availableSubtopics`. Empty objects and arrays let partially completed forms render.
- `changeSelection(current, key, value)` makes a new object, assigns the changed field and clears any choices that depend on it. It leaves the previous object intact.

| Teacher changes | Values cleared | Values retained |
|---|---|---|
| Grade | Subject, topic, subtopics | Duration, notes |
| Subject | Topic, subtopics | Grade, duration, notes |
| Topic | Subtopics | Grade, subject, duration, notes |
| Duration or notes | None | All other fields |
| Subtopic selection | None | All fields except the updated list |

The reset prevents an old Biology subtopic from being submitted with a newly selected Physics topic.

### [src/pages/create/useLessonForm.js](../src/pages/create/useLessonForm.js)

This hook connects the pure functions to React, the current location and the workspace.

1. `useLocation()` reads a copied selection from `state?.selection`. The lazy `useState` initializer runs when this form mounts, so a normal re-render preserves what the teacher typed.
2. `lessonOptions(selection)` derives the available choices. `allSelected` compares selected and available counts. With no available items the selector displays its placeholder.
3. `updateSelection` passes the latest state to `changeSelection`. `toggleSubtopic` removes an existing item using `filter` or appends a new one. `toggleAllSubtopics` copies the available list or clears it.
4. `handleSubmit` prevents a browser reload and checks completeness again. It sets `generating`, awaits the provider’s `generateOutline(selection)` and clears the busy flag.
5. When an outline comes back, `navigate` changes the URL to its details page. On failure the provider shows the error and the form remains available with its current choices.

### Worked example from input to output

A teacher chooses Grade 9, Biology, Biodiversity, Conservation, 45 minutes and a note. This is an illustrative request body matching the form fields.

```json
{
  "grade": "9",
  "subject": "Biology",
  "topic": "Biodiversity",
  "subtopics": ["Conservation"],
  "duration": "45",
  "instructions": "Use pairs."
}
```

```text
LessonDetailsForm submits
  → useLessonForm.handleSubmit
  → WorkspaceProvider.generateOutline
  → workspaceService.generateOutline
  → api.request sends POST /api/generate
  → server returns { outline }
  → provider puts the outline first in the list
  → hook navigates to /outlines/<id>
  → OutlinePage finds the saved object
  → OutlineDocument renders its content
```

Two names matter when following this path. The request uses `topic` and the saved record uses `title`. The form duration is a string, while the returned duration is numeric so statistics can add it. `selectionFromOutline` reverses those conversions when the teacher copies a lesson.

## Reading, copying and deleting outlines

### [src/pages/outline/OutlinePage.jsx](../src/pages/outline/OutlinePage.jsx) — OutlinePage

`useParams()` reads the ID from the URL. The page searches the full context array with `outlines.find(...)`. A direct visit works because the provider loads the workspace before `App` renders the signed-in routes. The details page makes no separate GET request for one outline.

- **Found** — shows a back link, heading with the saved date, `OutlineDocument`, actions and review guidance.
- **Missing** — returns `EmptyState` with a link to the overview. This also covers an outline that is absent from the current account.
- **Create a similar outline** — `selectionFromOutline(outline)` builds form fields. The link passes `state={{ selection }}` to `/create` through React Router. Opening that link fills the builder. A new record is created only after successful generation.
- **Delete outline** — sets `confirmDelete` so the confirmation dialog mounts. `handleDelete` awaits the provider’s deletion result. Success navigates home. Failure closes the dialog and leaves the saved record in the list.

### [src/components/outlines/OutlineDocument.jsx](../src/components/outlines/OutlineDocument.jsx)

This is a read-only view. It receives one `outline` and requires no knowledge of the current URL or request status.

| Component | Content |
|---|---|
| `OutlineHeader` | Title, subject badge, grade, duration and the review reminder |
| `OutlineSection` | A reusable section wrapper with a number, title and supplied `children` |
| `LessonTimeline` | Maps `sections` into numbered steps showing each `title`, `minutes` and `content`. The index starts at zero, so `index + 1` gives the displayed step number. |
| `OutlineDocument` | Combines the header, five sections, optional teacher notes and footer |

The five numbered sections use `objectives` for a bullet list, `materials` for labels, `sections` for the timeline, `assessment` for a numbered question list, and `homework` for the final paragraph. The separate teacher notes block appears only when `instructions` has a value. This file is the place to read when a saved lesson contains the right data but displays it incorrectly.

### [src/pages/outline/DeleteOutlineModal.jsx](../src/pages/outline/DeleteOutlineModal.jsx) — DeleteOutlineModal

Receives `outline`, `setConfirmDelete` and `handleDelete`. The shared `Modal` displays the lesson title. **Keep outline** and the modal close control set confirmation to false. The danger button calls `handleDelete`. Opening and dismissing the modal sends no deletion request. Despite the browser-specific wording, the confirmed action calls the account’s server endpoint.

## Profile and lesson preferences

### [src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx)

| Component | Role |
|---|---|
| `SettingsPage` | Calls `useProfileForm`, binds its submit handler to the form, assembles the sections and shows the account-storage explanation. |
| `ProfileSection` | Provides the heading and a live preview calculated from the current typed name. The preview shows initials and falls back to “Your name” for an empty value. |
| `ProfileFields` | Renders the required full name, read-only email and `SchoolField`. The name must contain a non-whitespace character. |
| `SchoolField` | Optional school input using the shared 120-character limit. Its `name="school"` connects it to the generic change handler. |
| `PreferenceSelect` | Builds an ID from the field name, connects the label and select, and inserts a selectable blank option before its children. This permits clearing a default. |
| `PreferenceFields` | Supplies subject, grade and duration options from the shared choices, formatting labels such as “Grade 9” and “45 minutes”. |
| `SaveControls` | Displays saved or unsaved status. It disables the submit button when the form is unchanged or a save is in progress. |

### [src/pages/settings/useProfileForm.js](../src/pages/settings/useProfileForm.js)

`useProfileForm` starts a local copy of `profile` called `values`. Editing a name changes the preview immediately, while the sidebar and dashboard continue to use the saved profile until the update succeeds.

- `profileHasChanges` uses `Object.keys(values).some(...)` to compare the editable copy with the stored profile. Reverting all edits makes the button inactive again.
- `handleChange` reads `event.target.name` and `value`. The computed property `[name]` replaces just that field in a new object.
- `normalizeProfile` trims the name, email and school. The service only sends writable fields, so the email stays out of the PUT body.
- `handleSubmit` prevents a reload, refuses a whitespace-only name, sets `saving`, awaits `updateProfile` and replaces local values with the trimmed copy on success. A failure leaves the edits available for another try.

**Trace a preference.** Save Grade 9, Biology and 45 minutes in Settings, then open **Create outline** from the sidebar. The newly mounted form takes those three defaults. Opening **Create a similar outline** instead gives the copied lesson priority. Neither path preselects a new topic from the settings form.

## Curriculum, shared rules and formatting

### [src/data/curriculum.js](../src/data/curriculum.js)

`curriculum` is the active lesson hierarchy. It contains two grades, five subjects per grade, two topics per subject and three subtopics per topic. The builder uses the keys at each level as options. The generation route also imports this hierarchy to check that selections belong together.

```js
curriculum['9'].Biology.Biodiversity
// ['Classification of organisms', 'The five kingdoms', 'Conservation']
```

`subjectColors` maps Biology to green, Chemistry to amber, Physics to blue, Mathematics to purple and English to rose. The file also re-exports `subjects` from the shared choices for Settings. The builder obtains its subjects from the selected grade’s curriculum keys.

### Local textbook files

These six English-medium PCTB files are present in the working folder and were untracked at review time. Each contains `subject`, `class`, `medium`, `book_version` and `chapters`. A chapter has a number, title, starting page and topics. Topic entries contain a title, order index, page range and text.

| File | Chapters | Topic entries |
|---|---:|---:|
| [src/data/9_biology_en.json](../src/data/9_biology_en.json) | 11 | 56 |
| [src/data/9_chemistry_en.json](../src/data/9_chemistry_en.json) | 13 | 62 |
| [src/data/9_physics_en.json](../src/data/9_physics_en.json) | 9 | 75 |
| [src/data/10_biology_en.json](../src/data/10_biology_en.json) | 10 | 37 |
| [src/data/10_chemistry_en.json](../src/data/10_chemistry_en.json) | 8 | 35 |
| [src/data/10_physics_en.json](../src/data/10_physics_en.json) | 9 | 91 |

The current frontend imports none of these JSON files. Editing them alone will not change the menu or attach textbook text to a generation request. To understand the options on screen, start with `lessonOptions` and `curriculum.js`.

### [shared/lessonChoices.js](../shared/lessonChoices.js)

Defines the ordered strings for grades 9 and 10, the five subjects and durations 30, 40, 45 and 60. Both sides of the project use these lists. The profile allows blank preferences. A saved outline has a numeric duration, so the outline model converts the duration choices to numbers.

### [shared/fieldLimits.js](../shared/fieldLimits.js)

`profileLimits` sets name to 80 characters and school to 120. The settings page and server refer to these same values. `lessonLimits` supplies the 1,000-character notes cap. It also names server-side limits for title, subtopic length and count, objectives, materials, section title, minutes and content, assessment and homework. These output limits do not create additional form fields.

### [src/lib/lesson.js](../src/lib/lesson.js)

- Re-exports `grades` and `durations` for the selectors.
- `isLessonComplete(selection)` requires grade, subject, topic, a nonempty subtopic list and duration. Notes are optional. Both the submit button and submit handler use it. The backend performs the curriculum and content checks.
- `selectionFromOutline(outline)` keeps the grade, subject and subtopics, maps title to topic, converts duration to a string and defaults missing instructions to an empty string. The saved ID, timestamps and generated prose stay out of the new request.

### [src/lib/format.js](../src/lib/format.js)

`formatDate(value)` converts the value into a Date and renders an English short month, numeric day and year for saved outlines. The dashboard’s current-day display uses a different helper because it includes a weekday. `getInitials(name)` trims the name and collects the first letters of up to two nonempty space-separated words, then uppercases them. “Ada Khan” becomes “AK”. A blank name gives “T”.

## Stylesheet directory

Use the component file for the data or event behind a screen. Use its stylesheet for spacing, size, color, visibility or layout. The page-level modules are shared by several child components.

| File | What it controls |
|---|---|
| [src/global.css](../src/global.css) | Shared color variables, DM Sans body text, Lora heading variable, sizing, document margins, focus outlines, inputs, selects and textareas. The minimum body width is 320px. |
| [src/components/layout/AppLayout.module.css](../src/components/layout/AppLayout.module.css) | Sidebar, main area, top bar, skip link, footer, guide and toast. At 900px or narrower, the sidebar becomes a menu with a backdrop. At 560px or narrower the breadcrumb is simplified. |
| [src/components/ui/Button.module.css](../src/components/ui/Button.module.css) | Primary, secondary, ghost and danger variants, hover styles, compact size and disabled appearance. |
| [src/components/ui/EmptyState.module.css](../src/components/ui/EmptyState.module.css) | Empty-state icon, heading, text spacing and alignment. |
| [src/components/ui/Modal.module.css](../src/components/ui/Modal.module.css) | Native dialog surface, backdrop, content padding, heading and close button. |
| [src/components/ui/PageHeading.module.css](../src/components/ui/PageHeading.module.css) | Heading, description and action layout. The actions move below the text at 680px or narrower. |
| [src/components/ui/SubjectBadge.module.css](../src/components/ui/SubjectBadge.module.css) | Common badge shape and the five subject color classes used by `SubjectBadge`. |
| [src/components/outlines/OutlineTable.module.css](../src/components/outlines/OutlineTable.module.css) | Scrollable table, title links, cells, date and action icons. Cell spacing tightens at 1180px. |
| [src/components/outlines/OutlineDocument.module.css](../src/components/outlines/OutlineDocument.module.css) | Paper-like document, metadata, lists, numbered headings, lesson timeline, notes and footer. Padding and title size reduce at 560px. |
| [src/pages/AuthPage.module.css](../src/pages/AuthPage.module.css) | Loading screen, authentication panel, labels, messages and mode switch. Padding reduces at 520px. |
| [src/pages/dashboard/DashboardPage.module.css](../src/pages/dashboard/DashboardPage.module.css) | Greeting date, hero, stats, recent section and teaching tips. At 680px or narrower the illustration and stat icons hide and the tip panels stack. |
| [src/pages/dashboard/LessonIllustration.module.css](../src/pages/dashboard/LessonIllustration.module.css) | The small example page in the dashboard hero, including its heading, subject and objectives. |
| [src/pages/create/CreateOutlinePage.module.css](../src/pages/create/CreateOutlinePage.module.css) | Builder columns, form, numbered steps, grade and subtopic selections, notes, generation controls and blank preview. Form and preview stack at 740px. |
| [src/pages/outline/OutlinePage.module.css](../src/pages/outline/OutlinePage.module.css) | Surrounding detail layout, actions, advice panel and delete confirmation. The sidebar moves below the document at 740px and its panels stack at 560px. |
| [src/pages/settings/SettingsPage.module.css](../src/pages/settings/SettingsPage.module.css) | Profile preview, field grid, preference cards, save footer and account note. The layout becomes one column at 740px and fields stack at 560px. |

## Practice walkthrough and debugging

### Follow one complete journey

1. Run `npm run dev` with the project’s backend configuration available. Open the local URL printed by Vite. Open the browser’s developer tools, choose **Network**, and filter to **Fetch/XHR**.
2. Reload. Look for `/api/auth/csrf` and `/api/workspace`. A 401 on the workspace request while signed out leads to the login screen.
3. Sign in. Look for the authentication request and the follow-up workspace load. Compare the response’s `user.profile` and `outlines` with the greeting and statistics.
4. Open **Create outline**. Pick a grade, subject, topic and subtopic. Watch the form update locally. Change the grade to see dependent choices reset.
5. To inspect the request without creating a record, put a breakpoint in `useLessonForm.handleSubmit` before `generateOutline(selection)`. Inspect `selection` and reload the page while paused to abandon the submission. Completing the request uses the configured generation service and saves an outline on success.
6. From a saved outline, click **Create a similar outline**. Compare the filled fields with `selectionFromOutline`. The copy link alone does not save a second record.
7. Open **Delete outline**, then choose **Keep outline**. The modal closes without a DELETE request.

### Where to look first

| Question | Start here | Follow next |
|---|---|---|
| Why am I seeing the sign-in screen instead of a route? | `App.jsx` | `WorkspaceProvider.loadWorkspace` and the workspace response |
| Why is the sidebar missing on a phone? | `AppLayout.module.css` | `menuOpen` in `AppLayout`, toggled in `Topbar` |
| Why do I have five lessons but see four rows? | `RecentOutlines` | `recentOutlineLimit` and the full array passed to `DashboardStats` |
| Why is a topic missing? | `curriculum.js` | `lessonOptions` and the selected grade and subject |
| Why is generation disabled? | `GenerationControls` | `isLessonComplete`, `generating` and the selected subtopic array |
| Why did grade or duration change when copying? | `selectionFromOutline` | `initialSelection` and the router location’s `state.selection` |
| Why does a saved title show the wrong value? | `OutlineHeader` and `OutlineRow` | The `title` field in the returned outline |
| Why did the preview name change before the sidebar? | `ProfileSection` | Local `values` compared with the provider’s saved `profile` |
| Why did a message appear? | `WorkspaceToast` | The relevant action in `WorkspaceProvider` and its service call |

**A useful reading exercise** is to start at the button you see, find its callback, locate the state it changes, and follow that state back to the component displaying the result. For a server action, insert the provider, service and `api.request` between the callback and the new state.
