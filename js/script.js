"use strict";

const STORAGE_KEY = "my_task_manager_tasks";

/** @type {Array<{ id: number, text: string, done: boolean }>} */
let tasks = [];

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const inputFeedback = document.getElementById("input-feedback");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");
const emptyState = document.getElementById("empty-state");

/**
 * Generates a unique numeric ID that does not collide with existing tasks.
 * @param {Set<number>} [usedIds]
 * @returns {number}
 */
function createUniqueId(usedIds) {
  let candidate = Date.now();
  const isTaken = (id) =>
    (usedIds ? usedIds.has(id) : false) ||
    tasks.some((task) => task.id === id);

  while (isTaken(candidate)) {
    candidate += 1;
  }

  return candidate;
}

/**
 * Loads tasks from LocalStorage, parsing JSON safely and ignoring invalid data.
 */
function loadTasks() {
  try {
    const rawData = window.localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      tasks = [];
      return;
    }

    const parsedData = JSON.parse(rawData);
    if (!Array.isArray(parsedData)) {
      tasks = [];
      return;
    }

    const seenIds = new Set();
    const validTasks = [];

    for (const item of parsedData) {
      if (!item || typeof item !== "object") {
        continue;
      }

      if (typeof item.text !== "string") {
        continue;
      }

      const trimmedText = item.text.trim();
      if (!trimmedText) {
        continue;
      }

      let id =
        typeof item.id === "number" && Number.isFinite(item.id)
          ? item.id
          : createUniqueId(seenIds);

      if (seenIds.has(id)) {
        id = createUniqueId(seenIds);
      }

      seenIds.add(id);
      validTasks.push({
        id,
        text: trimmedText,
        done: Boolean(item.done),
      });
    }

    tasks = validTasks;
  } catch (error) {
    // Recover gracefully if LocalStorage is unavailable or contains malformed JSON.
    tasks = [];
  }
}

/**
 * Serializes the tasks array with JSON.stringify and persists it to LocalStorage.
 */
function saveTasks() {
  try {
    const serializedTasks = JSON.stringify(tasks);
    window.localStorage.setItem(STORAGE_KEY, serializedTasks);
  } catch (error) {
    // Ignore storage quota or privacy-mode errors without crashing the UI.
  }
}

/**
 * Calculates and displays the number of incomplete tasks.
 */
function updateCounter() {
  const remainingCount = tasks.filter((task) => !task.done).length;
  const label = remainingCount === 1 ? "task" : "tasks";
  taskCounter.textContent = `${remainingCount} ${label} remaining`;
}

/**
 * Clears and rebuilds the task list DOM safely using createElement and textContent.
 */
function renderTasks() {
  while (taskList.firstChild) {
    taskList.removeChild(taskList.firstChild);
  }

  emptyState.hidden = tasks.length > 0;

  for (const task of tasks) {
    const listItem = document.createElement("li");
    listItem.className = task.done ? "task-item completed" : "task-item";
    listItem.dataset.taskId = String(task.id);

    const label = document.createElement("label");
    label.className = "task-label";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute(
      "aria-label",
      `Mark "${task.text}" as ${task.done ? "incomplete" : "completed"}`
    );
    checkbox.addEventListener("change", () => {
      toggleTask(task.id);
    });

    const textSpan = document.createElement("span");
    textSpan.className = "task-text";
    textSpan.textContent = task.text;

    label.appendChild(checkbox);
    label.appendChild(textSpan);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteButton.addEventListener("click", () => {
      deleteTask(task.id);
    });

    listItem.appendChild(label);
    listItem.appendChild(deleteButton);
    taskList.appendChild(listItem);
  }

  updateCounter();
}

/**
 * Clears any validation error message and styling on the input field.
 */
function clearValidationError() {
  if (inputFeedback.textContent) {
    inputFeedback.textContent = "";
  }
  taskInput.classList.remove("input-error");
}

/**
 * Validates user input, creates a new task object, and persists the updated state.
 */
function addTask() {
  const trimmedText = taskInput.value.trim();

  if (!trimmedText) {
    inputFeedback.textContent = "Please enter a task before adding.";
    taskInput.classList.add("input-error");
    taskInput.focus();
    return;
  }

  const newTask = {
    id: createUniqueId(),
    text: trimmedText,
    done: false,
  };

  tasks.push(newTask);
  taskInput.value = "";
  clearValidationError();
  taskInput.focus();

  saveTasks();
  renderTasks();
}

/**
 * Toggles the completed state of the matching task and updates storage and UI.
 * @param {number} id
 */
function toggleTask(id) {
  const targetTask = tasks.find((task) => task.id === id);
  if (!targetTask) {
    return;
  }

  targetTask.done = !targetTask.done;
  saveTasks();
  renderTasks();
}

/**
 * Removes the matching task from the list and updates storage and UI.
 * @param {number} id
 */
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

/**
 * Initializes event listeners and restores saved tasks on startup.
 */
function initApp() {
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask();
  });

  taskInput.addEventListener("input", () => {
    if (taskInput.value.trim().length > 0) {
      clearValidationError();
    }
  });

  loadTasks();
  renderTasks();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
