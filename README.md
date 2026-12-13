# My Task Manager — Interactive To-Do List

## Project Overview

**My Task Manager** is a clean, responsive To-Do List web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. It demonstrates practical client-side state management, secure DOM rendering, event handling, JSON serialization, and browser `LocalStorage` persistence without any external frameworks or backend services.

---

## Features

- **Add Tasks:** Create tasks by clicking the **Add Task** button or pressing **Enter**.
- **Input Validation:** Automatically trims leading/trailing whitespace and rejects empty or whitespace-only submissions.
- **Complete Tasks:** Toggle task completion via checkboxes with an immediate strikethrough style and muted appearance.
- **Delete Tasks:** Remove individual tasks with instant UI and storage updates.
- **Live Remaining Counter:** Displays the exact number of incomplete tasks (`0 tasks remaining`, `1 task remaining`, etc.).
- **Empty State:** Shows a friendly empty-state message whenever no tasks exist.
- **Persistent Storage:** Automatically saves tasks in `LocalStorage` and restores them across page reloads.
- **Resilient Error Handling:** Safely ignores missing or corrupted `LocalStorage` JSON data without crashing.
- **Secure Rendering:** Uses `document.createElement()` and `textContent` (never `innerHTML` for user input) to prevent XSS injection.
- **Responsive Design:** Adapts cleanly across mobile, tablet, and desktop screens.

---

## Technologies Used

- **HTML5** — Semantic page structure (`index.html`)
- **CSS3** — Custom properties, Flexbox layout, hover/focus transitions, and responsive media queries (`css/style.css`)
- **Vanilla JavaScript (ES6+)** — State management, event delegation/handling, and `LocalStorage` persistence (`js/script.js`)
- **Browser LocalStorage** — Client-side persistence

---

## Folder Structure

```text
todo-list/
│
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

---

## How to Run Using VS Code Live Server

1. Open the `todo-list/` folder in **Visual Studio Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if it is not already installed.
3. Right-click `index.html` in the VS Code Explorer and select **Open with Live Server** (or click **Go Live** in the bottom-right status bar).
4. Your default browser will open the application locally (for example, `http://127.0.0.1:5500/index.html`) with no extra build steps or installations required.

---

## How the Application Works

### 1. How DOM Manipulation Works

When `renderTasks()` runs in `js/script.js`:
1. Existing list items inside `#task-list` are cleared safely using `removeChild`.
2. Empty-state visibility (`#empty-state`) is toggled based on whether the `tasks` array is empty.
3. For each task object `{ id, text, done }` in `tasks`, new DOM nodes (`<li>`, `<label>`, `<input type="checkbox">`, `<span>`, and `<button>`) are created with `document.createElement()`.
4. User-entered task text is assigned strictly through `textContent` so HTML or script characters are displayed literally rather than parsed as markup.
5. `updateCounter()` computes the number of tasks where `done === false` and updates `#task-counter` using `textContent`.

### 2. How Event Listeners Work

- **Form Submission (`submit` on `#task-form`):** Intercepts both clicking the **Add Task** button and pressing **Enter** inside `#task-input`, prevents a page reload via `event.preventDefault()`, and calls `addTask()`.
- **Live Input Cleanup (`input` on `#task-input`):** Clears validation error styling as soon as the user types valid characters.
- **Completion Toggle (`change` on each task checkbox):** Calls `toggleTask(task.id)` to flip `done`, save to `LocalStorage`, and re-render the list and counter.
- **Task Deletion (`click` on each Delete button):** Calls `deleteTask(task.id)` to filter out the selected task, persist changes, and re-render the UI.

### 3. How LocalStorage Saves and Loads Tasks

Tasks are stored in a single `tasks` array under the key `my_task_manager_tasks` using the structure:

```js
{
  id: 1,
  text: "Buy milk",
  done: false
}
```

- **Saving:**
  `JSON.stringify(tasks)` converts the JavaScript array into a JSON string, which is stored in LocalStorage.
- **Loading:**
  `JSON.parse()` converts the stored JSON string back into a JavaScript array when the application starts.

`loadTasks()` wraps `JSON.parse()` in a `try / catch` block and validates that the parsed result is an array of valid task objects, ensuring missing or corrupted `LocalStorage` data never crashes the application.
