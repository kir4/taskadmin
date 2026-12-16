(() => {
  "use strict";

  const STORAGE_KEY = "taskadmin.tasks";

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-title");
  const error = document.getElementById("form-error");
  const list = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");

  /**
   * @typedef {Object} Task
   * @property {string} id
   * @property {string} title
   * @property {string} createdAt
   */

  /** @type {Task[]} */
  let tasks = loadTasks();

  /**
   * Read tasks from localStorage, falling back to an empty list when the
   * stored value is missing, malformed, or not an array.
   *
   * @returns {Task[]}
   */
  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed.filter(isTask);
    } catch {
      return [];
    }
  }

  /**
   * @param {unknown} value
   * @returns {boolean}
   */
  function isTask(value) {
    return (
      value !== null &&
      typeof value === "object" &&
      typeof value.id === "string" &&
      typeof value.title === "string" &&
      typeof value.createdAt === "string"
    );
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Storage can be unavailable (private mode, quota). The in-memory
      // list keeps working for the current session.
    }
  }

  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }

    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  /**
   * @param {string} rawTitle
   * @returns {Task | null} The created task, or null when the title is invalid.
   */
  function createTask(rawTitle) {
    const title = rawTitle.trim();
    if (!title) return null;

    const task = {
      id: generateId(),
      title,
      createdAt: new Date().toISOString(),
    };

    tasks.push(task);
    saveTasks();
    return task;
  }

  function renderTasks() {
    list.replaceChildren();

    for (const task of tasks) {
      const item = document.createElement("li");
      item.className = "task-item";
      item.textContent = task.title;
      list.append(item);
    }

    const hasTasks = tasks.length > 0;
    list.hidden = !hasTasks;
    emptyState.hidden = hasTasks;
  }

  /**
   * @param {string} message
   */
  function showError(message) {
    error.textContent = message;
    error.hidden = false;
  }

  function clearError() {
    error.textContent = "";
    error.hidden = true;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const task = createTask(input.value);
    if (!task) {
      showError("Please enter a task title.");
      input.focus();
      return;
    }

    clearError();
    input.value = "";
    renderTasks();
    input.focus();
  });

  input.addEventListener("input", () => {
    if (!error.hidden) clearError();
  });

  renderTasks();
})();
