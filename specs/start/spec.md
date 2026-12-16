# Technical Specification: Task Management Web App (Create and List)

Source feature: `specs/start/taskadmin.feature`

## 1. Overview

Build a simple, static web application for managing tasks. The app runs entirely in the browser using **vanilla JavaScript, HTML, and CSS** — no frameworks, no build step, and no backend server.

The user can:

1. **Create** a task by entering a title.
2. **List** all created tasks.

Updating and deleting tasks are intentionally out of scope.

## 2. Scope

### In scope
- A single-page web app served as static files.
- A form to create a task with a title.
- A list displaying all tasks.
- Persistence of tasks in the browser via `localStorage` so tasks survive page reloads.
- Client-side validation and accessible, responsive UI.

### Out of scope
- Editing, completing, or deleting tasks.
- Backend APIs, databases, authentication, or user accounts.
- Task attributes beyond `id`, `title`, and `createdAt`.
- Filtering, sorting, searching, drag-and-drop reordering.
- Frameworks, bundlers, or npm dependencies.

## 3. Tech Stack

| Concern    | Choice                                              |
|------------|-----------------------------------------------------|
| Markup     | HTML5                                               |
| Styling    | Plain CSS (one stylesheet)                          |
| Behavior   | Vanilla JavaScript (ES2020+, no libraries)          |
| Storage    | Browser `localStorage`                              |
| Serving    | Any static file server (or opening `index.html`)    |

## 4. Project Structure

```text
/
├── index.html      # App shell: heading, create form, task list
├── styles.css      # Layout, typography, states, responsive rules
└── app.js          # State, storage, rendering, event handling
```

Scripts are loaded with `<script src="app.js" defer></script>`. No inline JavaScript. CSS is linked via `<link rel="stylesheet" href="styles.css">`.

## 5. Functional Requirements

### FR-1: Create a task
- The page MUST contain a form with a text input for the task title and a submit button labeled "Add task".
- Submitting the form MUST create a new task with a unique `id`, the trimmed `title`, and a `createdAt` ISO timestamp.
- The `title` MUST be non-empty after trimming whitespace.
- An empty or whitespace-only title MUST NOT create a task; the UI MUST show a validation message (e.g., "Please enter a task title.") and keep focus in the input.
- On success, the input MUST be cleared, the task MUST be saved to `localStorage`, and the task list MUST update immediately.
- Creating a task MUST NOT modify or remove existing tasks.

### FR-2: List tasks
- The page MUST render all tasks stored in the app, in creation order (oldest first).
- Each task item MUST display its `title`.
- When there are no tasks, the UI MUST show an empty state message (e.g., "No tasks yet.").
- Tasks MUST be rendered as a semantic list (`<ul>` / `<li>`).
- Reloading the page MUST show the same tasks in the same order.

### FR-3: Persistence
- Tasks MUST be stored in `localStorage` under a single key, e.g. `taskadmin.tasks`.
- Stored value MUST be a JSON array of task objects.
- On load, the app MUST read and parse stored tasks safely; if the value is missing, malformed, or not an array, the app MUST fall back to an empty list without throwing.
- Each write MUST persist the full task array.

### FR-4: Safety
- Task titles MUST be rendered using `textContent` (or equivalent escaping) — never injected as raw HTML — to prevent XSS.
- IDs MUST be generated without external libraries (e.g., `crypto.randomUUID()` with a fallback).

## 6. Data Model

### Task
| Field       | Type   | Required | Notes                                  |
|-------------|--------|----------|----------------------------------------|
| `id`        | string | yes      | Unique identifier (UUID when available) |
| `title`     | string | yes      | Trimmed, non-empty                       |
| `createdAt` | string | yes      | ISO 8601 timestamp                       |

### Task structure (vanilla JS)

Because the app uses plain JavaScript, the task shape is documented with a JSDoc typedef:

```js
/**
 * @typedef {Object} Task
 * @property {string} id         Unique identifier (UUID when available)
 * @property {string} title      Trimmed, non-empty task title
 * @property {string} createdAt  ISO 8601 creation timestamp
 */

/**
 * @typedef {Task[]} TaskList
 */
```

A task instance has exactly this shape:

```js
const task = {
  id: "8f14e45f-ea0c-4c1e-9b0f-2b7c9a6d1e23",
  title: "Buy groceries",
  createdAt: "2026-12-16T02:30:00.000Z"
};
```

The in-memory state and the `localStorage` value are both a `TaskList` (an array of `Task` objects). The app holds no other task-related state.

### Field constraints

- `id`: non-empty string, unique within the list. Generated with `crypto.randomUUID()` when available, otherwise a `Date.now()` + random suffix fallback. Never user-supplied.
- `title`: string, required, trimmed of leading/trailing whitespace, length ≥ 1 after trimming. Stored as plain text; rendered with `textContent`.
- `createdAt`: string in ISO 8601 format, produced by `new Date().toISOString()` at creation time. Never edited afterward.

Example stored JSON (`localStorage["taskadmin.tasks"]`):

```json
[
  {
    "id": "8f14e45f-ea0c-4c1e-9b0f-2b7c9a6d1e23",
    "title": "Buy groceries",
    "createdAt": "2026-12-16T02:30:00.000Z"
  },
  {
    "id": "1c383cd3-0f5a-4b8e-9a5c-7d6e2f4b8a11",
    "title": "Walk the dog",
    "createdAt": "2026-12-16T02:31:00.000Z"
  }
]
```

## 7. User Interface

### Layout
- Centered content container with a maximum width (~600px), comfortable padding, and system font stack.
- Header with the app title (e.g., "Task Admin").
- Create form: text input (`placeholder="Enter a task title"`) + "Add task" button on one row.
- Inline validation message region below the form.
- Task list below, or an empty-state message when there are no tasks.

### States
- **Empty:** "No tasks yet." message visible; list hidden or empty.
- **With tasks:** each task shown as a list item with its title.
- **Validation error:** visible message; no task added.

### Accessibility
- Input MUST have an associated `<label>` (visually hidden is acceptable).
- Validation message MUST be announced via `role="alert"` or `aria-live="polite"`.
- All controls MUST be keyboard operable with a visible focus style.
- Sufficient color contrast for text and controls.

### Responsiveness
- Layout MUST work on mobile widths (≥320px) and desktop without horizontal scrolling.
- On narrow screens, the form MAY stack input above button.

## 8. Code Structure (app.js)

Keep a single small module-style script with clear sections:

```js
// Constants
const STORAGE_KEY = "taskadmin.tasks";

// State
let tasks = loadTasks();

// Storage
function loadTasks() { /* safe JSON parse, fallback [] */ }
function saveTasks() { /* persist tasks array */ }

// Domain
function createTask(title) { /* validate, trim, build task, push, save */ }

// Rendering
function renderTasks() { /* update list and empty state via DOM APIs */ }

// Events
// - form submit -> preventDefault, createTask, clear input, render
// - invalid submit -> show validation message

// Init
// - renderTasks() on load
```

- Rendering MUST rebuild the list from state (`tasks`) so the DOM always matches stored data.
- No global namespace pollution beyond what is necessary; wrap logic in an IIFE or use ES modules if served over HTTP.

## 9. Acceptance Criteria

Mapped to `specs/start/taskadmin.feature`:

- **Scenario: Create a task**
  - Given no tasks exist, when the user types "Buy groceries" and submits the form, then "Buy groceries" appears in the task list and is persisted to `localStorage`.
- **Scenario: List tasks**
  - Given the user has created "Buy groceries" and "Walk the dog", when the task list is displayed (including after a page reload), then both tasks are shown in creation order.

Additional checks:
- Submitting an empty or whitespace-only title shows a validation message and adds nothing.
- With no stored tasks, the empty state is shown.
- A task title containing HTML (e.g., `<img src=x onerror=alert(1)>`) is displayed as plain text.
- Corrupted `localStorage` data does not break the app.

## 10. Testing Strategy

- **Manual browser checks:** open the page, create tasks, reload, verify persistence and order, test validation and empty state.
- **Acceptance tests:** optional lightweight DOM tests (e.g., in-browser or headless runner) covering the feature scenarios and edge cases above.
- No build tooling is required to run or verify the app.
