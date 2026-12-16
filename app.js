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

  /**
   * Remove a task by id and persist the updated list.
   * Unknown ids are ignored.
   *
   * @param {string} id
   * @returns {boolean} Whether a task was removed.
   */
  function deleteTask(id) {
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) return false;

    tasks.splice(index, 1);
    saveTasks();
    return true;
  }

  function renderTasks() {
    list.replaceChildren();

    for (const task of tasks) {
      const item = document.createElement("li");
      item.className = "task-item";

      const title = document.createElement("span");
      title.className = "task-title";
      title.textContent = task.title;

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "task-delete";
      deleteButton.dataset.taskId = task.id;
      deleteButton.setAttribute("aria-label", `Delete task "${task.title}"`);
      deleteButton.textContent = "Delete";

      item.append(title, deleteButton);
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

  list.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const button = event.target.closest(".task-delete");
    if (!button || !list.contains(button)) return;

    const index = tasks.findIndex((task) => task.id === button.dataset.taskId);
    if (index === -1) return;

    if (!deleteTask(button.dataset.taskId)) return;

    renderTasks();

    if (tasks.length === 0) {
      input.focus();
      return;
    }

    const nextIndex = Math.min(index, tasks.length - 1);
    const nextButton = list.querySelectorAll(".task-delete")[nextIndex];
    if (nextButton) {
      nextButton.focus();
    } else {
      input.focus();
    }
  });

  renderTasks();
})();
