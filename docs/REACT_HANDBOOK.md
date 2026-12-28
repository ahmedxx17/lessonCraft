# Learn React with LessonCraft

**15 short lessons • 47 project components • One teacher’s journey from sign-in to a saved lesson**

Start with [Lesson 0](#lesson-0-how-the-app-starts). To look up a function you already have open, jump to the [component directory](#component-directory), [supporting files](#files-behind-the-components) or [debugging table](#debugging-table).

This workbook follows the local project on `fix/frontend-bugs` at `d3d7900`, including the local generation route. Open this file in VS Code and press **Ctrl+Shift+V** for the formatted view. File links are relative to this guide. Each numbered explanation uses the line numbers in its source file.

**How to study** — Read one lesson, predict the result of the click, then try it in the running app. Answer both questions in your own words. Send your answers in chat for feedback and say **next** when ready. You can also say **slower**, **skip** or **quiz me**. You can complete the exercises without editing the application.

## Lesson map

| Lesson | Topic | What you will learn |
|---|---|---|
| 0 | [How the app starts](#lesson-0-how-the-app-starts) | Trace the journey from an empty HTML element to a signed-in page. |
| 1 | [Components, JSX and props](#lesson-1-components-jsx-and-props) | Explain how the same component can display different content in different places. |
| 2 | [State and events](#lesson-2-state-and-events) | Follow a click or keystroke from a browser event to the next screen update. |
| 3 | [Effects and the browser](#lesson-3-effects-and-the-browser) | Recognize work that React performs after it updates the screen. |
| 4 | [Routing and navigation](#lesson-4-routing-and-navigation) | Predict which component appears for an address and how navigation carries data. |
| 5 | [Context and the workspace provider](#lesson-5-context-and-the-workspace-provider) | Distinguish shared account data from values that belong to a single screen. |
| 6 | [Talking to the server](#lesson-6-talking-to-the-server) | Trace how the app sends a request, interprets its response and reports errors. |
| 7 | [Signing in from start to finish](#lesson-7-signing-in-from-start-to-finish) | Follow the email and password form through authentication and the workspace load. |
| 8 | [The dashboard and its totals](#lesson-8-the-dashboard-and-its-totals) | Explain why the dashboard counts five saved lessons but displays only four rows. |
| 9 | [Building a lesson](#lesson-9-building-a-lesson) | Predict which selections survive a change of grade, subject or topic. |
| 10 | [Generating and saving an outline](#lesson-10-generating-and-saving-an-outline) | Trace the Generate button through the server and back to the saved document. |
| 11 | [Viewing, copying and deleting](#lesson-11-viewing-copying-and-deleting) | Explain the difference between finding an outline, copying its inputs and removing it. |
| 12 | [Settings and the editable draft](#lesson-12-settings-and-the-editable-draft) | Explain why a form needs a temporary copy even with a single saved profile. |
| 13 | [Styling and responsive layouts](#lesson-13-styling-and-responsive-layouts) | Find the style responsible for a visible change and distinguish CSS from React state. |
| 14 | [Tests and debugging](#lesson-14-tests-and-debugging) | Use a symptom to locate the responsible function and read a test as a statement of expected behavior. |

## Lesson 0 How the app starts

**Goal** — Trace the journey from an empty HTML element to a signed-in page.

**Files** — [src/main.jsx](../src/main.jsx) · [index.html](../index.html) · [src/App.jsx](../src/App.jsx) · [src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx) · [src/components/layout/AppLayout.jsx](../src/components/layout/AppLayout.jsx)

Open [index.html](../index.html) and look at the bottom. The browser creates an empty `div` named `root` and runs `main.jsx`. React is a JavaScript library for describing what the user should see. A **component** is a piece of that description, usually written as a function. **JSX** is the HTML-like syntax you see in JavaScript. To **render** means to work out the interface and show it on screen.

**Read main.jsx, lines 11–19**

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <WorkspaceProvider>
        <App />
      </WorkspaceProvider>
    </BrowserRouter>
  </StrictMode>,
);
```

- **11** — Find the HTML element, make it a React root and start rendering inside it.
- **12** — `StrictMode` enables extra checks during development.
- **13** — `BrowserRouter` lets components work with the address bar and browser history.
- **14** — A **provider** shares information with the components inside it. This one loads the teacher’s workspace.
- **15** — `App` chooses the screen. It shows `AuthPage` while loading, on a connection error or when signed out. A signed-in user gets the workspace.
- **16–19** — Close the wrappers from inside out, then finish the render call.

**Example** — A signed-in teacher clicks **Settings**. A **route** pairs a URL with a component. The settings route wins and `AppLayout` displays the page in its `Outlet`, the space reserved for whichever page matched.

```text
index.html → main.jsx → BrowserRouter → WorkspaceProvider → App
  ├─ signed out → AuthPage
  └─ signed in  → AppLayout → Outlet → SettingsPage
```

**Try it yourself** — Open DevTools → Network → Doc. Reload once, then click **Overview → Settings**. Watch the URL and page title change. The browser can switch pages without fetching a second HTML document.

**Check your understanding**

1. What would be inside the root div before React starts?
2. Why can the sidebar stay visible while the page changes?

---

## Lesson 1 Components, JSX and props

**Goal** — Explain how the same component can display different content in different places.

**Files** — [src/components/ui/EmptyState.jsx](../src/components/ui/EmptyState.jsx) · [src/components/ui/Button.jsx](../src/components/ui/Button.jsx) · [src/components/outlines/OutlineTable.jsx](../src/components/outlines/OutlineTable.jsx) · [src/pages/NotFoundPage.jsx](../src/pages/NotFoundPage.jsx)

**Props** are function inputs passed to a component. Writing `{ title, description, actionLabel, actionTo }` in its parameter list pulls those four values out of the props object. Inside JSX, braces let you evaluate JavaScript. Capitalized tags are components. Lowercase tags such as `div` become browser elements.

**Read EmptyState.jsx, lines 7–18**

```jsx
export default function EmptyState({ title, description, actionLabel, actionTo }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon}>
        <BookOpen size={25} strokeWidth={1.5} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {actionTo && <Button to={actionTo}>{actionLabel}</Button>}
    </div>
  );
}
```

- **7** — Define `EmptyState` and name the inputs it expects. `export default` lets another file import this function.
- **8–9** — Return a container. JSX uses `className` for the HTML class.
- **10–12** — Place a Lucide book icon inside a span. Its size and stroke width are numeric props.
- **13** — Insert the title supplied by the caller.
- **14** — Insert the caller’s description.
- **15** — `&&` conditionally includes the button when a destination is present. The words between the tags are the button’s `children` prop.
- **16–18** — Close the container and finish the function.

**Example** — On a missing page the teacher clicks **Back to overview**. `EmptyState` passes the destination to `Button`, which renders a navigation link when it gets `to`. A submit button without `to` renders a native button. Similarly, `OutlineTable` uses `map` to produce one `OutlineRow` per outline. The `key` helps React identify each row. The `outline` prop carries the actual record.

```text
NotFoundPage → EmptyState → Button → Link → browser anchor
OutlineTable → OutlineRow → SubjectBadge
```

**Try it yourself** — While signed in, visit `/unknown`. Inspect **Back to overview** in Elements. Compare its HTML tag with **Save changes** in Settings. Then inspect the two links in a recent outline row.

**Check your understanding**

1. Which prop tells Button to render a link?
2. If a table shows four rows, how many times is OutlineRow used in that table?

---

## Lesson 2 State and events

**Goal** — Follow a click or keystroke from a browser event to the next screen update.

**Files** — [src/components/layout/Topbar.jsx](../src/components/layout/Topbar.jsx) · [src/components/layout/AppLayout.jsx](../src/components/layout/AppLayout.jsx) · [src/pages/AuthPage.jsx](../src/pages/AuthPage.jsx)

**State** is information React remembers between renders. A **hook** is a function that gives a component access to a React feature. In `AppLayout`, `useState(false)` returns the current `menuOpen` value and a setter named `setMenuOpen`. The layout passes both to `Topbar`. An **event handler** is a function React runs when the user does something.

**Read Topbar.jsx, lines 10–18**

```jsx
        <button
          className={styles.menuButton}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="workspace-navigation"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
```

- **10–11** — Start a normal button and apply its style.
- **12** — Give React a function to run on click. The exclamation mark flips true to false or false to true. Calling the setter requests another render.
- **13** — Choose the accessible label using a conditional expression.
- **14** — Report whether the menu is expanded to assistive technology.
- **15–16** — Identify the navigation controlled by this button and close its opening tag.
- **17** — Display an X when open, or a menu icon when closed.
- **18** — End the button.

**Example** — The teacher opens the mobile menu. The layout remembers that choice and supplies the new value to both the sidebar and top bar. On the sign-in screen, `value={email}` and `onChange` form a similar loop. React remembers the email, and every edit calls `setEmail`. This is a **controlled input**.

```text
Click → setMenuOpen → AppLayout renders → Topbar and Sidebar receive the new value
```

**Try it yourself** — Use the device toolbar at 390px width. Inspect the menu button and click twice. Watch `aria-expanded`. On the sign-in screen, type an email and switch modes without submitting. Notice which field values stay.

**Check your understanding**

1. Which component owns menuOpen?
2. Why does the click handler wrap the setter in an arrow function?

---

## Lesson 3 Effects and the browser

**Goal** — Recognize work that React performs after it updates the screen.

**Files** — [src/components/layout/AppLayout.jsx](../src/components/layout/AppLayout.jsx) · [src/components/ui/Modal.jsx](../src/components/ui/Modal.jsx) · [src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx)

An **effect** runs after React applies an update. Use it to coordinate the interface with something outside React, such as the tab title. A component **mounts** when it first appears and **unmounts** when React removes it.

**Read AppLayout.jsx, lines 30–33**

```jsx
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${pageLabel} · LessonCraft`;
  }, [pathname, pageLabel]);
```

- **30** — Register a function with `useEffect`.
- **31** — Ask the browser to scroll to the top-left corner.
- **32** — Build the tab title from the current page label and LessonCraft.
- **33** — The dependency list names the values React checks. Run on mount and again when the path or label changes.

**Example** — The teacher opens Help. `Modal` uses `useRef` to hold a reference to a real browser dialog. Its effect calls `showModal()`. The function it returns closes the dialog during cleanup. The provider also has an effect with an empty list, which starts `loadWorkspace()` on mount.

```text
Navigate → render new page → effect updates the title and scroll position
```

**Try it yourself** — Scroll down on Overview, navigate to Settings, and check the tab title and scroll position. Open Help and press Escape. Watch the dialog disappear in Elements.

**Check your understanding**

1. Why do the title and scroll update when the path changes?
2. Which browser element does Modal’s reference point to?

**Notes** — In development, StrictMode can run effect setup an extra time. That can explain repeated startup requests in Network.

---

## Lesson 4 Routing and navigation

**Goal** — Predict which component appears for an address and how navigation carries data.

**Files** — [src/App.jsx](../src/App.jsx) · [src/components/layout/Sidebar.jsx](../src/components/layout/Sidebar.jsx) · [src/components/layout/AppLayout.jsx](../src/components/layout/AppLayout.jsx) · [src/pages/outline/OutlinePage.jsx](../src/pages/outline/OutlinePage.jsx) · [src/components/ui/Button.jsx](../src/components/ui/Button.jsx) · [src/pages/create/useLessonForm.js](../src/pages/create/useLessonForm.js)

React Router reads the path and selects a matching route. A **nested route** displays its page inside a parent layout. `Link` navigates within the app. `NavLink` also tells the sidebar whether its destination is active, which lets the sidebar highlight the current page.

**Read App.jsx, lines 22–30**

```jsx
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="create" element={<CreateOutlinePage />} />
        <Route path="outlines/:outlineId" element={<OutlinePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
```

- **22** — Ask `Routes` to choose a matching branch.
- **23** — Use `AppLayout` around the child routes.
- **24** — The index route is the default page at `/`.
- **25** — Match `/create` to the builder.
- **26** — Capture the last segment as `outlineId`. `useParams()` reads that value in `OutlinePage`.
- **27** — Match `/settings` to the preferences page.
- **28** — The wildcard catches unmatched paths.
- **29–30** — Close the layout route and its enclosing route list.

**Example** — The teacher clicks **Create a similar outline**. The shared button uses a `Link` with `to="/create"` and `state={{ selection }}`. The destination gets the values through `useLocation().state`. This is data attached to a navigation history entry. Copying just the URL into a fresh tab does not carry those fields.

```text
Sidebar NavLink → URL → Routes → AppLayout’s Outlet → selected page
```

**Try it yourself** — Open `/unknown` and then `/outlines/missing` while signed in. Compare the messages. Use Back and Forward to see how the router follows browser history.

**Check your understanding**

1. Which route matches /outlines/missing?
2. Why might two visits to /create begin with different fields?

---

## Lesson 5 Context and the workspace provider

**Goal** — Distinguish shared account data from values that belong to a single screen.

**Files** — [src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx) · [src/context/WorkspaceContext.js](../src/context/WorkspaceContext.js) · [src/context/useWorkspace.js](../src/context/useWorkspace.js) · [src/components/layout/AppLayout.jsx](../src/components/layout/AppLayout.jsx) · [src/components/layout/WorkspaceToast.jsx](../src/components/layout/WorkspaceToast.jsx)

**Context** lets descendants read a shared value. **Prop drilling** means passing data through several intermediate components only to reach a distant child. `WorkspaceContext.js` creates the channel. `WorkspaceProvider` supplies its value. `useWorkspace()` reads that value with `useContext`. The provider renders its `children`, which include `App`.

**Read WorkspaceProvider.jsx, lines 16–26**

```jsx
export function WorkspaceProvider({ children }) {
  const [outlines, setOutlines] = useState([]);
  const [user, setUser] = useState(null);
  const profile = user?.profile ?? defaultProfile;
  const [status, setStatus] = useState('loading');
  const [connectionError, setConnectionError] = useState('');
  const [notification, setNotification] = useState(null);

  function showToast(message, type = 'success') {
    setNotification({ message, type });
  }
```

- **16** — Start the provider and receive the wrapped content.
- **17** — Start with an empty list of saved outlines.
- **18** — Start without a signed-in user.
- **19** — Read the profile from the user. `?.` safely handles a missing user and `??` supplies the empty profile when needed.
- **20** — Begin in the loading state.
- **21** — Start without a connection error.
- **22** — Start without a notification.
- **24–26** — Store a message with a type. A caller that omits the type gets a success message.

**Example** — A teacher saves a changed name. `updateProfile` merges the server result into `user.profile`. `profile` is derived from that same object, so the sidebar and dashboard read the new value. A failed save keeps the previous profile. `toast` supplies the message string and `toastType` selects a check or alert icon.

```text
WorkspaceProvider → context → DashboardPage
                          → AppLayout → Sidebar
                          → useProfileForm → SettingsPage
```

**Try it yourself** — Open Settings and type a different name without saving. Compare the preview with the sidebar, then undo the edit. This shows you the boundary between a local draft and shared data.

**Check your understanding**

1. Where is the saved profile stored?
2. Why can DashboardPage read outlines without AppLayout passing them as props?

---

## Lesson 6 Talking to the server

**Goal** — Trace how the app sends a request, interprets its response and reports errors.

**Files** — [src/lib/api.js](../src/lib/api.js) · [src/lib/authService.js](../src/lib/authService.js) · [src/lib/workspaceService.js](../src/lib/workspaceService.js) · [vite.config.js](../vite.config.js)

An **API endpoint** is a server address for an operation. A **service** chooses the endpoint and request fields. `api.request` does the common network work. An `async` function can use `await` to pause its own next step while the browser continues responding. JSON is text used to exchange structured data.

**Read api.js, lines 27–34**

```js
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await readResponse(response);
  if (data?.csrfToken) csrfToken = data.csrfToken;
```

- **27** — Ask the browser to fetch the given path and wait for a response.
- **28** — Supply the HTTP method, such as GET, PUT or POST.
- **29** — Include credentials such as cookies for requests to the same origin.
- **30** — Include the prepared headers.
- **31** — Convert a provided body into JSON text. Leave it out if no body was passed.
- **32** — Finish the fetch call.
- **33** — Read the response with the project’s `readResponse` helper.
- **34** — Save a CSRF token when the server supplies one.

**Example** — On **Save changes**, the service sends five editable fields to `PUT /api/profile`. A CSRF token is a value the server checks on modifying requests to help guard against unwanted cross-site requests. The client sends it in `X-CSRF-Token`. A 403 on a modifying request triggers one token refresh and retry. A 204 means there is no response body.

```text
Settings → provider → workspaceService → api.request → server → response → provider
```

**Try it yourself** — Open Network → Fetch/XHR and reload. Look for the token request and workspace request. Inspect their methods and status codes. Keep credential and token values private.

**Check your understanding**

1. Which layer chooses the five profile fields?
2. Why would reading JSON from a 204 response cause trouble?

**Notes** — On an error, `readResponse` tries JSON first, then readable plain text or a fallback. `request` attaches `response.status` to the thrown error. The global rate limiter now sends HTTP 429 with a JSON `error` field.

---

## Lesson 7 Signing in from start to finish

**Goal** — Follow the email and password form through authentication and the workspace load.

**Files** — [src/pages/AuthPage.jsx](../src/pages/AuthPage.jsx) · [src/lib/authService.js](../src/lib/authService.js) · [src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx) · [src/lib/workspaceService.js](../src/lib/workspaceService.js) · [src/App.jsx](../src/App.jsx)

A form’s submit event normally tells the browser to submit the page. This React form handles that event in JavaScript. The mode is either `login` or `register`. The form controls are tied to local state.

**Read AuthPage.jsx, lines 23–30**

```jsx
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setPending(true);
    const message = await authenticate(mode, { email, password });
    setError(message);
    setPending(false);
  }
```

- **23** — Define the function connected to the form’s `onSubmit`.
- **24** — Prevent the browser’s default submission.
- **25** — Remove a previous form error.
- **26** — Set the pending state so the button becomes disabled.
- **27** — Wait for the provider to authenticate using the current mode and entered credentials.
- **28** — Put the returned message into the error area. Success returns an empty string.
- **29–30** — Clear the pending flag and finish.

**Example** — When a teacher signs in, the service posts to `/api/auth/login`. The provider then loads `/api/workspace` for the user and outlines. Once the user is present, `App` chooses the requested page. Registration uses `/api/auth/register`. On startup, a workspace 401 leads to sign-in while other load failures show Retry.

```text
AuthPage → authenticate → POST login → GET workspace → setWorkspace → App shows route
```

**Try it yourself** — With the sign-in screen open, switch between **Sign in** and **Create an account**. Inspect the password field’s `minlength`. It changes from 1 to 12. If signing in normally, watch the request names in Network without opening the password payload.

**Check your understanding**

1. Why is there a workspace request after login?
2. What prevents a second click while the first submission is pending?

---

## Lesson 8 The dashboard and its totals

**Goal** — Explain why the dashboard counts five saved lessons but displays only four rows.

**Files** — [src/pages/dashboard/DashboardStats.jsx](../src/pages/dashboard/DashboardStats.jsx) · [src/pages/dashboard/DashboardPage.jsx](../src/pages/dashboard/DashboardPage.jsx) · [src/pages/dashboard/LessonIllustration.jsx](../src/pages/dashboard/LessonIllustration.jsx) · [src/components/outlines/OutlineTable.jsx](../src/components/outlines/OutlineTable.jsx) · [src/lib/format.js](../src/lib/format.js)

A **derived value** is calculated from data you already have. `summarizeOutlines` starts with an empty list of subjects and zero minutes. The dashboard recalculates the totals from the outlines supplied by context. It needs no separate state for these numbers.

**Read DashboardStats.jsx, lines 10–20**

```jsx
  for (const outline of outlines) {
    totalMinutes += outline.duration;
    if (!exploredSubjects.includes(outline.subject)) {
      exploredSubjects.push(outline.subject);
    }
  }

  const subjectCount = exploredSubjects.length;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { subjectCount, hours, minutes };
```

- **10** — Visit each saved outline.
- **11** — Add its numeric duration to the running total.
- **12** — Check whether the list already contains the subject.
- **13–15** — Record the subject once and finish the loop.
- **17** — Count the distinct subjects.
- **18** — Divide total minutes by 60 and round down for complete hours.
- **19** — Use the remainder operator to calculate leftover minutes.
- **20** — Return the three calculated values in an object.

**Example** — When the teacher clicks **Overview**, `DashboardStats` receives all outlines. `RecentOutlines` separately takes the first four with `slice`. With five 45-minute Biology lessons, the cards show 05 saved, 01 subject and 3h 45m. The dashboard also gets a time-based greeting from `getGreeting` and a short date from `formatDashboardDate`.

```text
All outlines → DashboardStats → counts and total time
             → RecentOutlines → up to four OutlineRow components
```

**Try it yourself** — Inspect a visible row. Compare the destination of its title with the arrow link on the right.

**Check your understanding**

1. What would the time card display for 90 minutes?
2. Which component applies the four-row limit?

---

## Lesson 9 Building a lesson

**Goal** — Predict which selections survive a change of grade, subject or topic.

**Files** — [src/pages/create/lessonSelection.js](../src/pages/create/lessonSelection.js) · [src/pages/create/useLessonForm.js](../src/pages/create/useLessonForm.js) · [src/pages/create/LessonDetailsForm.jsx](../src/pages/create/LessonDetailsForm.jsx) · [src/pages/create/GradeSelector.jsx](../src/pages/create/GradeSelector.jsx) · [src/pages/create/SubtopicSelector.jsx](../src/pages/create/SubtopicSelector.jsx) · [src/data/curriculum.js](../src/data/curriculum.js) · [shared/lessonChoices.js](../shared/lessonChoices.js)

A **pure function** can calculate a result from its inputs without changing the existing data or screen. `initialSelection` takes a copied selection when supplied, otherwise it builds one from the profile. `lessonOptions` walks the active curriculum. `changeSelection` calculates a new set of choices.

**Read lessonSelection.js, lines 25–31**

```js
export function changeSelection(current, key, value) {
  const next = { ...current, [key]: value };
  if (key === 'grade') next.subject = '';
  if (key === 'grade' || key === 'subject') next.topic = '';
  if (key === 'grade' || key === 'subject' || key === 'topic') next.subtopics = [];
  return next;
}
```

- **25** — Receive the current selection, the name of the changed field and its new value.
- **26** — `...current` copies existing fields. `[key]` uses the variable’s value as the field name. Later properties override earlier ones.
- **27** — A new grade clears the subject.
- **28** — A new grade or subject clears the topic.
- **29** — Any change higher in the hierarchy clears the subtopic array.
- **30–31** — Return the changed copy. The caller can still read the original object.

**Example** — A teacher selects Grade 9 → Biology → Biodiversity → Conservation, enters notes and chooses 45 minutes. Selecting Grade 10 clears Biology, Biodiversity and Conservation. The duration and notes survive. The hook asks React to remember the new object. On the next render, `lessonOptions` computes the choices for Grade 10.

```text
GradeSelector → updateSelection → changeSelection → setSelection → lessonOptions → controls
```

**Try it yourself** — Try that exact sequence. Watch **Generate outline** become disabled when the grade changes. Change only the duration afterward and observe that it leaves other choices alone.

**Check your understanding**

1. Why would retaining a Biology subtopic when switching to Physics be a problem?
2. What is the purpose of copying current before changing a field?

**Notes** — The builder reads `src/data/curriculum.js`. The six local textbook JSON files are separate and the frontend does not import them. Changing a dropdown performs a local lookup.

---

## Lesson 10 Generating and saving an outline

**Goal** — Trace the Generate button through the server and back to the saved document.

**Files** — [src/pages/create/useLessonForm.js](../src/pages/create/useLessonForm.js) · [src/pages/create/LessonDetailsForm.jsx](../src/pages/create/LessonDetailsForm.jsx) · [src/lib/lesson.js](../src/lib/lesson.js) · [src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx) · [src/lib/workspaceService.js](../src/lib/workspaceService.js) · [src/lib/api.js](../src/lib/api.js) · [server/routes/generation.js](../server/routes/generation.js) · [server/lessonContent.js](../server/lessonContent.js)

`GenerationControls` uses `isLessonComplete`. Grade, subject, topic, at least one subtopic and duration are required. Notes are optional. The browser submits the containing form, which calls the handler below.

**Read useLessonForm.js, lines 39–47**

```js
  async function handleSubmit(event) {
    event.preventDefault();
    if (!isLessonComplete(selection)) return;

    setGenerating(true);
    const outline = await generateOutline(selection);
    setGenerating(false);
    if (outline) navigate(`/outlines/${outline.id}`);
  }
```

- **39** — Start the asynchronous submit handler.
- **40** — Keep the current page open.
- **41** — Stop if the selection is incomplete, even if submission happened without a button click.
- **43** — Mark generation as busy so the label changes and submission is disabled.
- **44** — Wait for the provider’s `generateOutline` action.
- **45** — Clear the busy flag after the action returns.
- **46–47** — Only a returned outline triggers navigation to the URL containing its ID.

**Example** — The teacher clicks **Generate outline**. The service posts the six selection fields to `/api/generate`. In this workspace the server validates the choices, calls Gemini, checks the returned content, assigns the current owner and verifies the minutes. It saves the outline before sending HTTP 201. The provider inserts that record first in `outlines`. A failure shows an error notification and returns `null`, so the form stays open.

```text
Complete form → POST /api/generate → validate → generate → verify → save
  → { outline } → update shared list → navigate → OutlineDocument
```

**Try it yourself** — To inspect the input without saving, set a breakpoint at line 44 in the source file in DevTools before submitting. When paused, inspect `selection` in Scope. Reload the tab while paused to abandon the attempt. Resuming sends the generation request and can create a real record.

**Check your understanding**

1. Which function checks whether all required fields are present?
2. Why can the details page find the new record immediately?

**Notes** — The current local generation route uses `server/lessonContent.js`. Those backend changes are local to this workspace. A clean checkout of the frontend branch can have different generation internals.

---

## Lesson 11 Viewing, copying and deleting

**Goal** — Explain the difference between finding an outline, copying its inputs and removing it.

**Files** — [src/pages/outline/OutlinePage.jsx](../src/pages/outline/OutlinePage.jsx) · [src/components/outlines/OutlineDocument.jsx](../src/components/outlines/OutlineDocument.jsx) · [src/pages/outline/DeleteOutlineModal.jsx](../src/pages/outline/DeleteOutlineModal.jsx) · [src/lib/lesson.js](../src/lib/lesson.js) · [src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx) · [src/lib/workspaceService.js](../src/lib/workspaceService.js)

Reading an outline uses data already loaded into the workspace. Copying converts a record back to form fields. Deletion sends a separate request and only changes the shared list after it succeeds.

**Read OutlinePage.jsx, lines 15–20**

```jsx
export default function OutlinePage() {
  const { outlineId } = useParams();
  const navigate = useNavigate();
  const { outlines, deleteOutline } = useWorkspace();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const outline = outlines.find((item) => item.id === outlineId);
```

- **15** — Start the page component when its route matches.
- **16** — Read the URL’s `outlineId` segment.
- **17** — Get a function that can navigate after an action finishes.
- **18** — Read the shared list and the delete action.
- **19** — Start the confirmation dialog in its closed state.
- **20** — Use `find` to take the record whose ID matches the URL. If there is no match, the next block displays `EmptyState`.

**Example** — When a teacher clicks **Create a similar outline**, `selectionFromOutline` turns the saved title into the topic and converts numeric minutes to a string. It passes the choices to the builder. The new form gets no old ID. **Delete outline** opens the dialog. Confirming calls `handleDelete`. A successful DELETE returns 204, removes the ID from state and sends the teacher home. Failure closes the dialog and keeps the record.

```text
Open → find by ID → display
Copy → map fields → /create
Delete → confirm → DELETE → filter list → /
```

**Try it yourself** — Open an existing row, then click **Delete outline → Keep outline**. No DELETE request should appear. Click **Create a similar outline** and inspect the copied values. Stop before generation.

**Check your understanding**

1. Why is no separate GET needed for a row you open from Overview?
2. At what point is a copied selection actually saved as a second outline?

---

## Lesson 12 Settings and the editable draft

**Goal** — Explain why a form needs a temporary copy even with a single saved profile.

**Files** — [src/pages/settings/useProfileForm.js](../src/pages/settings/useProfileForm.js) · [src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx) · [src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx) · [src/lib/workspaceService.js](../src/lib/workspaceService.js) · [shared/fieldLimits.js](../shared/fieldLimits.js)

The saved profile belongs to the account. `values` is a temporary draft for this visit to Settings. The two objects have different jobs. The draft lets you type, undo or leave without changing what the rest of the app considers saved.

**Read useProfileForm.js, lines 18–27**

```js
export function useProfileForm() {
  const { profile, updateProfile } = useWorkspace();
  const [values, setValues] = useState({ ...profile });
  const [saving, setSaving] = useState(false);
  const hasChanges = profileHasChanges(values, profile);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }
```

- **18–19** — Start the custom hook and read the shared profile and save action.
- **20** — Copy the profile into local state for editing.
- **21** — Start with no save in progress.
- **22** — `profileHasChanges` compares the current fields with the saved values using `some`.
- **24** — Define one handler that can serve multiple controls.
- **25** — Read the input’s name and its new value.
- **26** — Ask React for the latest draft, copy it and overwrite only the named field.
- **27** — End the handler.

**Example** — A teacher types a new name. The preview updates from the draft, while the sidebar still reads the saved profile. On **Save changes**, `normalizeProfile` trims text. The service sends name, school, subject, grade and duration. Email stays read-only. Success updates the provider and the normalized draft. Failure leaves the edits available for retry.

```text
Typing → local values → preview
Save → PUT /api/profile → user.profile → sidebar, dashboard and new lesson defaults
```

**Try it yourself** — Change one character in the school field. Check that Save enables. Restore the original text. Save should disable again without sending a request.

**Check your understanding**

1. What would go wrong if the sidebar used the unsaved draft?
2. Why is email visible but missing from the PUT body?

---

## Lesson 13 Styling and responsive layouts

**Goal** — Find the style responsible for a visible change and distinguish CSS from React state.

**Files** — [src/components/layout/AppLayout.module.css](../src/components/layout/AppLayout.module.css) · [src/global.css](../src/global.css) · [src/components/layout/AppLayout.jsx](../src/components/layout/AppLayout.jsx) · [src/components/layout/Sidebar.jsx](../src/components/layout/Sidebar.jsx) · [src/components/layout/Topbar.jsx](../src/components/layout/Topbar.jsx)

`global.css` applies shared styles to the document. A **CSS Module** is a stylesheet imported as an object such as `styles`. Vite gives its local classes scoped names. `styles.sidebar` in JSX refers to the sidebar class in this module. A media query applies rules only when its condition matches.

**Read AppLayout.module.css, lines 339–350**

```css
@media (max-width: 900px) {
  .sidebar {
    width: 238px;
    display: none;
  }
  .workspace {
    margin-left: 0;
  }
  .menuButton {
    display: grid;
    place-items: center;
  }
```

- **339** — Start the rules for a viewport at most 900 CSS pixels wide.
- **340–343** — Give the mobile sidebar its width and hide it by default.
- **344–346** — Reclaim the space normally reserved for the desktop sidebar.
- **347–350** — Show the menu button as a grid and center its icon. The media query continues below this excerpt.

**Example** — The teacher taps the menu at 390px wide. The click changes `menuOpen`. React adds the `sidebarOpen` class. A later rule in this media query gives that class `display: flex`, making the navigation visible. The button and sidebar can both be present in Elements while CSS hides one of them.

```text
Viewport width → matching CSS rules
Menu click → React state → class list → computed display
```

**Try it yourself** — In responsive mode compare 901px with 900px. Select the sidebar in Elements and look at Computed → display. Open the menu at 900px and watch which class appears.

**Check your understanding**

1. What does CSS decide before the click?
2. What does React change after the click?

---

## Lesson 14 Tests and debugging

**Goal** — Use a symptom to locate the responsible function and read a test as a statement of expected behavior.

**File** — [src/pages/create/lessonSelection.js](../src/pages/create/lessonSelection.js)

A **test** runs a small example and checks a prediction. An **assertion** is that check. `assert.deepEqual` compares the contents of objects and arrays. The excerpt below comes from an earlier version of the project. Use the [debugging table](#debugging-table) to trace the same behavior in the current app.

**Example from the earlier selection test**

```js
test('only dependent lesson fields reset when a selection changes', () => {
  assert.deepEqual(changeSelection(lesson, 'grade', '10'), {
    ...lesson, grade: '10', subject: '', topic: '', subtopics: [],
  });
  assert.deepEqual(changeSelection(lesson, 'subject', 'Physics'), {
    ...lesson, subject: 'Physics', topic: '', subtopics: [],
  });
```

- **28** — Name the behavior the test is protecting.
- **29** — Call the real function with a grade change, then compare the result with an expected object.
- **30** — Copy the original lesson into the expected object and override only grade, subject, topic and subtopics.
- **31** — Finish the first comparison.
- **32** — Run a second example, changing only the subject to Physics.
- **33–34** — Keep the grade and unrelated fields. Expect an empty topic and subtopic list.

**Example** — A teacher reports their topic disappeared. Reproduce the action first. A change of grade or subject explains the reset. If changing only the duration cleared the topic, that would contradict the duration check later in this test. Now you know exactly which helper to inspect.

```text
Symptom → reproduce → identify owner → read helper → compare with test → explain
```

**Try it yourself** — In the browser choose a topic and subtopic. Change only duration and confirm both stay. Then change subject and compare what happened with the expected fields in the excerpt.

**Check your understanding**

1. Why compare the entire returned object instead of just the new grade?
2. Where in DevTools would you look for a failed save, and what would an HTTP 400 response tell you?

---

## Component directory

The 47 entries below cover the React components defined in this project, including small functions defined inside the same file as a page. Each file link shows where the function begins. A component with no direct props can still use a hook or context. Library components such as `Link` are explained in the lessons that use them.

### Startup and account access

#### WorkspaceProvider

[src/context/WorkspaceProvider.jsx](../src/context/WorkspaceProvider.jsx) · line 16 · **Props** `children`

Holds the signed-in user, outlines, connection state and current notification above the page routes. It shares the saved profile by reading `user.profile`. Its children can switch pages without losing the list.

#### App

[src/App.jsx](../src/App.jsx) · line 12 · No direct props

Reads the workspace status before evaluating routes. Loading, connection failure and signed-out visits each use `AuthPage` with different inputs. Signed-in visits use the nested layout and routes.

#### AuthPage

[src/pages/AuthPage.jsx](../src/pages/AuthPage.jsx) · line 10 · **Props** `connectionError`, `onRetry`, `initializing`

Keeps the current mode, email, password, pending flag and form error. A mode switch clears the error. The Retry control calls `onRetry`. Successful login changes the provider’s user, which causes App to show the requested page.

#### NotFoundPage

[src/pages/NotFoundPage.jsx](../src/pages/NotFoundPage.jsx) · line 3 · No direct props

Supplies the missing-page message and return link to `EmptyState`. It handles a URL that matched no named route. A missing record in an otherwise valid URL is handled by `OutlinePage`.

### Navigation and feedback

#### AppLayout

[src/components/layout/AppLayout.jsx](../src/components/layout/AppLayout.jsx) · line 22 · No direct props

Reads the URL and shared profile. Owns `menuOpen` and `guideOpen`, computes initials and page label, and renders the header, sidebar, page slot, footer and notification region. The backdrop closes the menu.

#### Sidebar

[src/components/layout/Sidebar.jsx](../src/components/layout/Sidebar.jsx) · line 89 · **Props** `menuOpen`, `closeMenu`, `setGuideOpen`, `initials`, `profile`, `logout`

Uses `menuOpen` to choose its CSS classes. The brand links home. It passes navigation callbacks and profile data into smaller components.

#### SidebarNavigation

[src/components/layout/Sidebar.jsx](../src/components/layout/Sidebar.jsx) · line 17 · **Props** `closeMenu`

Turns the navigation array into Overview and Create outline links. Each link calls `closeMenu`. React Router passes its active status to `navigationClass`, which decides the highlight.

#### SidebarNote

[src/components/layout/Sidebar.jsx](../src/components/layout/Sidebar.jsx) · line 36 · No direct props

Displays a leaf and static copy in the lower sidebar. It needs no data. The stylesheet hides it where space is limited.

#### SidebarAccount

[src/components/layout/Sidebar.jsx](../src/components/layout/Sidebar.jsx) · line 50 · **Props** `closeMenu`, `setGuideOpen`, `initials`, `profile`, `logout`

Links to Settings, shows initials and the profile name, and calls `logout`. Clicking Help closes the mobile menu and opens the guide in the same handler.

#### Topbar

[src/components/layout/Topbar.jsx](../src/components/layout/Topbar.jsx) · line 6 · **Props** `menuOpen`, `setMenuOpen`, `pageLabel`, `setGuideOpen`, `initials`

Displays the current page label and avatar. It toggles the layout’s menu through `setMenuOpen` and opens the same help dialog as the sidebar. Its menu button exposes open or closed state to assistive technology.

#### GettingStartedModal

[src/components/layout/GettingStartedModal.jsx](../src/components/layout/GettingStartedModal.jsx) · line 7 · **Props** `setGuideOpen`

Fills `Modal` with a three-step guide and account-storage information. Its Create an outline link both closes the guide and takes the user to the builder.

#### WorkspaceToast

[src/components/layout/WorkspaceToast.jsx](../src/components/layout/WorkspaceToast.jsx) · line 5 · **Props** `toast`, `type`, `clearToast`

A toast is a short notification. A nonempty message appears in a polite live region. `error` selects `CircleAlert` and `success` selects `Check`. Dismiss calls `clearToast`. No timer clears it automatically.

### Reusable controls

#### Button

[src/components/ui/Button.jsx](../src/components/ui/Button.jsx) · line 5 · **Props** `children`, `to`, `variant`, `size`, `className`, `type`, `onClick`, `disabled`, `state`, `descriptionId`

Combines variant, size and custom styling. With `to` it returns a router link and forwards navigation state. Otherwise it returns a native button, defaults to `type="button"`, and supports disabling, form submission and a description ID.

#### EmptyState

[src/components/ui/EmptyState.jsx](../src/components/ui/EmptyState.jsx) · line 7 · **Props** `title`, `description`, `actionLabel`, `actionTo`

Shows an icon, title, explanation and optional action link. It works for an empty library, an unknown URL or a missing outline because the caller supplies the content and destination.

#### Modal

[src/components/ui/Modal.jsx](../src/components/ui/Modal.jsx) · line 7 · **Props** `title`, `children`, `onClose`

Opens a native dialog and renders the caller’s children under its title. Escape, the close icon and clicking the outer dialog area call `onClose`. The parent controls whether the modal remains mounted.

#### PageHeading

[src/components/ui/PageHeading.jsx](../src/components/ui/PageHeading.jsx) · line 3 · **Props** `eyebrow`, `title`, `description`, `children`

Always renders a main heading. The eyebrow and description are optional. Extra nested content appears in an actions area, which the dashboard uses for the date.

#### SubjectBadge

[src/components/ui/SubjectBadge.jsx](../src/components/ui/SubjectBadge.jsx) · line 5 · **Props** `subject`

Looks up a subject’s color in `subjectColors` and picks the matching CSS class, with green as a fallback. The table and document share this exact display rule.

### Dashboard and table

#### DashboardPage

[src/pages/dashboard/DashboardPage.jsx](../src/pages/dashboard/DashboardPage.jsx) · line 117 · No direct props

Reads profile and outlines from context. It uses the first word of the teacher’s name or “teacher”. The greeting changes at noon and 6 PM based on local time at render. It places the hero, statistics, recent list and tips in order.

#### DashboardHero

[src/pages/dashboard/DashboardPage.jsx](../src/pages/dashboard/DashboardPage.jsx) · line 33 · No direct props

Contains the builder link, welcome message and `LessonIllustration`. The Create a lesson outline link goes to `/create` without a copied selection.

#### LessonIllustration

[src/pages/dashboard/LessonIllustration.jsx](../src/pages/dashboard/LessonIllustration.jsx) · line 3 · No direct props

Draws a fixed Grade 10 Biology example using markup and CSS. It is decorative and hidden from assistive technology. Its content is independent of the teacher’s saved lessons.

#### DashboardStats

[src/pages/dashboard/DashboardStats.jsx](../src/pages/dashboard/DashboardStats.jsx) · line 23 · **Props** `outlines`

Calls `summarizeOutlines` and builds three cards for saved count, unique subjects and planned time. It pads the counts to two digits and maps each card definition to markup.

#### RecentOutlines

[src/pages/dashboard/DashboardPage.jsx](../src/pages/dashboard/DashboardPage.jsx) · line 92 · **Props** `outlines`

Uses the full length for the count, passes the first four records to `OutlineTable`, and uses `EmptyState` when there are none. It relies on the provided order.

#### OutlineTable

[src/components/outlines/OutlineTable.jsx](../src/components/outlines/OutlineTable.jsx) · line 45 · **Props** `outlines`

Provides a horizontal scroll area, table headers and a row per supplied record. Its input array determines the rows. Limiting and fetching happen elsewhere.

#### OutlineRow

[src/components/outlines/OutlineTable.jsx](../src/components/outlines/OutlineTable.jsx) · line 9 · **Props** `outline`

Builds the destination once from `outline.id` and uses it for both the title and arrow. Renders subtopic count, badge, grade, minutes and `formatDate(outline.createdAt)`.

#### DashboardTips

[src/pages/dashboard/DashboardPage.jsx](../src/pages/dashboard/DashboardPage.jsx) · line 65 · No direct props

Displays two fixed teaching messages below the recent list. Changing the contents of the workspace does not change these messages.

### Lesson builder

#### CreateOutlinePage

[src/pages/create/CreateOutlinePage.jsx](../src/pages/create/CreateOutlinePage.jsx) · line 43 · No direct props

Places the page heading above the form and preview. The surrounding `<>` and `</>` form a React fragment, which groups elements without adding a wrapper to the browser’s HTML.

#### BlankOutlinePreview

[src/pages/create/CreateOutlinePage.jsx](../src/pages/create/CreateOutlinePage.jsx) · line 6 · No direct props

Shows the draft-saving label, illustrated sheet and steps. It receives no form values. A completed lesson appears on its own outline page after generation.

#### LessonDetailsForm

[src/pages/create/LessonDetailsForm.jsx](../src/pages/create/LessonDetailsForm.jsx) · line 83 · No direct props

Connects `useLessonForm` to the HTML form. It distributes the current choices, available options and callbacks to each child. The form owns the submit event even when the teacher activates it with the keyboard.

#### GradeSelector

[src/pages/create/GradeSelector.jsx](../src/pages/create/GradeSelector.jsx) · line 7 · **Props** `selection`, `updateSelection`

Renders one radio per grade. A comparison with `selection.grade` controls the selected style, the radio and the checkmark. Changing grade calls `updateSelection`.

#### LessonSelect

[src/pages/create/LessonDetailsForm.jsx](../src/pages/create/LessonDetailsForm.jsx) · line 16 · **Props** `id`, `label`, `step`, `placeholder`, `options`, `value`, `disabled`, `required`, `formatOption`, `updateSelection`

Builds the subject, topic and duration dropdowns. `id` also tells `updateSelection` which field to change. The optional `formatOption` lets 45 display as “45 minutes” while the form keeps the value as a string.

#### SubtopicSelector

[src/pages/create/SubtopicSelector.jsx](../src/pages/create/SubtopicSelector.jsx) · line 16 · **Props** `selection`, `availableSubtopics`, `allSelected`, `toggleSubtopic`, `toggleAllSubtopics`

Shows a prompt until options exist. Then it renders the selected count, Select all or Clear all, and one checkbox per available option. Its bulk action uses `type="button"` so it cannot submit the form.

#### SubtopicCheckbox

[src/pages/create/SubtopicSelector.jsx](../src/pages/create/SubtopicSelector.jsx) · line 3 · **Props** `subtopic`, `selected`, `toggleSubtopic`

Uses the same `selected` value for both the checkmark and label highlight. The callback receives the exact subtopic text so the hook can add or remove that item.

#### TeachingNotes

[src/pages/create/LessonDetailsForm.jsx](../src/pages/create/LessonDetailsForm.jsx) · line 45 · **Props** `value`, `updateSelection`

Displays a controlled optional textarea capped at 1,000 characters by the shared limit. Each edit updates the `instructions` field.

#### GenerationControls

[src/pages/create/LessonDetailsForm.jsx](../src/pages/create/LessonDetailsForm.jsx) · line 65 · **Props** `generating`, `selection`

Combines completeness with the busy flag to enable or disable the submit button. It displays the pending label during the request and connects the review reminder through `descriptionId`.

### Saved outline and confirmation

#### OutlinePage

[src/pages/outline/OutlinePage.jsx](../src/pages/outline/OutlinePage.jsx) · line 15 · No direct props

Reads the ID from the route, searches the full list and chooses the document or missing-record screen. It also owns the delete dialog flag, copy-link state and post-delete navigation.

#### OutlineDocument

[src/components/outlines/OutlineDocument.jsx](../src/components/outlines/OutlineDocument.jsx) · line 60 · **Props** `outline`

Composes a read-only article with five sections. Objectives are bullets, materials are labels, lesson sections form the timeline, assessment is a numbered list and homework is a paragraph. A notes block appears only when instructions are present.

#### OutlineHeader

[src/components/outlines/OutlineDocument.jsx](../src/components/outlines/OutlineDocument.jsx) · line 37 · **Props** `outline`

Displays the saved title, subject badge, grade, total minutes and review reminder from the supplied outline and fixed copy.

#### OutlineSection

[src/components/outlines/OutlineDocument.jsx](../src/components/outlines/OutlineDocument.jsx) · line 7 · **Props** `number`, `title`, `children`

Provides a repeated numbered heading and a place for children. The parent supplies each number and title and decides whether the body is a list, timeline or paragraph.

#### LessonTimeline

[src/components/outlines/OutlineDocument.jsx](../src/components/outlines/OutlineDocument.jsx) · line 18 · **Props** `sections`

Maps each saved section into a step. The displayed number is the array index plus one. Each step shows the supplied title, minutes and content.

#### DeleteOutlineModal

[src/pages/outline/DeleteOutlineModal.jsx](../src/pages/outline/DeleteOutlineModal.jsx) · line 7 · **Props** `outline`, `setConfirmDelete`, `handleDelete`

Names the outline and explains account removal. Closing it or choosing Keep outline clears the flag. Only the danger button invokes the parent’s `handleDelete`.

### Settings and preferences

#### SettingsPage

[src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx) · line 144 · No direct props

Calls `useProfileForm`, connects its submit handler and composes the profile, preferences and save footer. The note beside the form explains account persistence.

#### ProfileSection

[src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx) · line 64 · **Props** `values`, `handleChange`

Shows the current draft name and `getInitials` preview, then passes draft values and a handler to `ProfileFields`. This is why typing changes the preview before saving.

#### ProfileFields

[src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx) · line 31 · **Props** `values`, `handleChange`

Displays the required name, read-only email and the school control. The name has a length cap and must contain a non-whitespace character.

#### SchoolField

[src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx) · line 12 · **Props** `value`, `onChange`

Connects the optional school input to the common handler with `name="school"` and applies the shared 120-character limit.

#### PreferenceSelect

[src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx) · line 86 · **Props** `name`, `label`, `value`, `placeholder`, `onChange`, `children`

Builds matching label and select IDs from the field name. The blank option is selectable, which lets a teacher clear a default. Its children supply the other options.

#### PreferenceFields

[src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx) · line 99 · **Props** `values`, `handleChange`

Uses three `PreferenceSelect` components. It supplies the shared subjects, grades and durations and formats their labels. These preferences are starting values for a new lesson.

#### SaveControls

[src/pages/settings/SettingsPage.jsx](../src/pages/settings/SettingsPage.jsx) · line 129 · **Props** `hasChanges`, `saving`

Chooses the status text and icon from `hasChanges`. The button stays disabled when the draft is unchanged or a save is underway.

## Files behind the components

### JavaScript modules

A component deals with rendering. The following files support the components without rendering their own page. An import beginning with `@/` starts in `src/` because of the alias in [vite.config.js](../vite.config.js).

| Open this file | Follow this job |
|---|---|
| [src/main.jsx](../src/main.jsx) | Mount the React tree in the HTML root and import global styles. |
| [src/components/ui/index.js](../src/components/ui/index.js) | Re-export the five common UI controls so a page can import several from one location. |
| [src/context/WorkspaceContext.js](../src/context/WorkspaceContext.js) | Define the shared channel. Its fallback value is null. |
| [src/context/useWorkspace.js](../src/context/useWorkspace.js) | Read that channel with `useContext`. Calling the hook itself makes no network request. |
| [src/lib/api.js](../src/lib/api.js) | Prepare headers, send requests, read responses, retry once on a modifying 403 and throw errors with HTTP status. |
| [src/lib/authService.js](../src/lib/authService.js) | Choose login or registration, and clear the cached token after a successful logout. |
| [src/lib/workspaceService.js](../src/lib/workspaceService.js) | Initialize and load the workspace, send the five writable profile fields, generate lessons and encode IDs for deletion. |
| [src/lib/format.js](../src/lib/format.js) | Format saved dates and derive initials from up to two nonempty space-separated words. A blank name gives T. |
| [src/lib/lesson.js](../src/lib/lesson.js) | Check form completeness, map a saved outline back to form values, and re-export grades and durations. |
| [src/pages/create/lessonSelection.js](../src/pages/create/lessonSelection.js) | Initialize the selection, derive available options, and clear dependent fields. No React state here. |
| [src/pages/create/useLessonForm.js](../src/pages/create/useLessonForm.js) | Own the selection and busy flag. Add, remove or bulk-select subtopics, call generation and navigate on success. |
| [src/pages/settings/useProfileForm.js](../src/pages/settings/useProfileForm.js) | Track the draft and saving flag. Compare, trim and submit profile changes. |
| [src/data/curriculum.js](../src/data/curriculum.js) | Map grade → subject → topic → subtopics. It also maps subjects to badge colors and re-exports the shared subject choices. |
| [shared/lessonChoices.js](../shared/lessonChoices.js) | Define the ordered grades, subjects and duration strings. Both the frontend and backend use them. |
| [shared/fieldLimits.js](../shared/fieldLimits.js) | Name the profile and lesson limits used by the UI and server. The account name cap is 80 characters. |

### Browser actions and requests

| Action | Request | What to look for |
|---|---|---|
| Open the app | `GET /api/auth/csrf` then `GET /api/workspace` | Token first, then user and outlines when signed in. |
| Sign in or register | `POST /api/auth/login` or `POST /api/auth/register` | A successful request is followed by a workspace load. |
| Choose a topic | No generation request | Options come from the active curriculum. |
| Save preferences | `PUT /api/profile` | Name, school, subject, grade and duration are sent. The response supplies the public profile. |
| Generate | `POST /api/generate` | Grade, subject, topic, subtopics, duration and instructions go in. A saved outline comes back. |
| Open or copy a loaded outline | No separate outline GET | The page reads context and the copy action passes router state. |
| Confirm deletion | `DELETE /api/outlines/:id` | HTTP 204 has an empty body. Keeping the outline sends no request. |
| Sign out | `POST /api/auth/logout` | On success the provider clears workspace data. |

### Styles and startup assets

`index.html` loads the [favicon](../public/favicon.svg), DM Sans and Lora. [package.json](../package.json) defines the development, test and build commands. [package-lock.json](../package-lock.json) records the resolved dependencies. For a styling question, start with the file closest to the element.

| Stylesheet | Look here for |
|---|---|
| [src/global.css](../src/global.css) | Shared colors, fonts, form controls and keyboard focus outlines |
| [AppLayout.module.css](../src/components/layout/AppLayout.module.css) | Navigation, mobile backdrop, header, footer, help content and notifications |
| [Button.module.css](../src/components/ui/Button.module.css) | Primary, secondary, ghost, danger, compact and disabled button styles |
| [EmptyState.module.css](../src/components/ui/EmptyState.module.css) | Empty-library and missing-page messages |
| [Modal.module.css](../src/components/ui/Modal.module.css) | Dialog, backdrop, heading and close control |
| [PageHeading.module.css](../src/components/ui/PageHeading.module.css) | Heading and action spacing, including the 680px stacking rule |
| [SubjectBadge.module.css](../src/components/ui/SubjectBadge.module.css) | The five badge color choices |
| [OutlineTable.module.css](../src/components/outlines/OutlineTable.module.css) | Scroll area, table cells, links and action icons |
| [OutlineDocument.module.css](../src/components/outlines/OutlineDocument.module.css) | Paper, header, numbered sections, timeline and notes |
| [AuthPage.module.css](../src/pages/AuthPage.module.css) | Sign-in panel, validation messages and mode switch |
| [DashboardPage.module.css](../src/pages/dashboard/DashboardPage.module.css) | Banner, cards, recent list and tips. Banner art hides at 680px or narrower. |
| [LessonIllustration.module.css](../src/pages/dashboard/LessonIllustration.module.css) | The illustrated example sheet inside the banner |
| [CreateOutlinePage.module.css](../src/pages/create/CreateOutlinePage.module.css) | Builder controls and blank preview. The two columns stack at 740px. |
| [OutlinePage.module.css](../src/pages/outline/OutlinePage.module.css) | Page columns, actions, confirmation text and controls |
| [SettingsPage.module.css](../src/pages/settings/SettingsPage.module.css) | Profile preview, fields, preference layout and save footer |

## Debugging table

Before opening a file, write one sentence describing the action, expected result and observed result. Then check the smallest piece of code that can account for the difference.

| Observation | Start with | Evidence to check |
|---|---|---|
| I see sign-in instead of a bookmark | `App` and `loadWorkspace` | Workspace status and response in Network |
| The menu vanishes when I resize | `AppLayout.module.css` and `Topbar` | Width, computed display, `aria-expanded` and the sidebar class |
| The count exceeds the rows | `RecentOutlines` | Compare the full array length with the slice limit |
| A topic disappeared | `changeSelection` | Which field changed immediately before the reset? |
| A textbook chapter is missing | `lessonOptions` | Which keys exist in the active curriculum for this grade? |
| Generate stays disabled | `GenerationControls` | Check each required value and the busy flag |
| Generate failed | `api.request` and `generateOutline` | Check status, response body and whether the toast uses the alert icon |
| Settings looks right but the sidebar has the old name | `ProfileSection` and `WorkspaceProvider.updateProfile` | Compare the draft, PUT response and saved profile |
| An outline URL displays a missing message | `OutlinePage` | Compare the ID segment with the IDs returned for this account |


## Notes

- A successful logout sets a notification, but `WorkspaceToast` lives inside the signed-in layout. The layout disappears on logout. When studying this message, distinguish storing it from displaying it.
- The preview in the builder is static. A teacher can enter notes without seeing new content in that panel. The generated document appears after successful submission.
- A row’s React `key` helps React identify that row during updates. To access the ID inside the component, read `outline.id` from the supplied object.

## Final exercise

**A teacher wants to delete an outline directly from its dashboard row.** Explain your design in plain English, without writing code.

1. Which component should display the new button, and which existing links must keep working?
2. Where would you remember which outline is awaiting confirmation? Explain why you chose that location.
3. Which existing confirmation component and provider action could you reuse?
4. Trace the result of **Keep outline**, successful deletion and a server failure. What should happen to the count, row and notification in each case?
5. Name two checks you would perform in the browser.

For each decision, name the file, the data it needs and the next function or component it would call. Send your explanation for review when you reach this exercise.
