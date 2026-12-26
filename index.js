
(() => {
  "use strict";

  const STORAGE_KEY = "taskflow_tasks_v1";

  const $ = (id) => document.getElementById(id);

  const elements = {
    modal: $("modal"),
    form: $("taskForm"),
    title: $("title"),
    description: $("description"),
    priority: $("priority"),
    date: $("date"),
    status: $("taskStatus"),
    heading: $("modalHeading"),
    save: $("saveTask"),
    toast: $("toast"),
    search: $("searchInput"),
    statusFilter: $("statusFilter"),
    priorityFilter: $("priorityFilter"),
    sort: $("sortSelect")
  };

  let tasks = loadTasks();
  let editingId = null;
  let toastTimer = null;
  let draggedId = null;

  // LOAD TASKS FROM LOCAL STORAGE

  function loadTasks() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      return Array.isArray(saved)
        ? saved.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.title === "string"
          )
        : [];

    } catch (error) {
      console.warn("Could not read saved tasks:", error);
      return [];
    }
  }

  // SAVE TASKS

  function saveTasks() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
      );
    } catch (error) {
      showToast("Could not save data.");
    }
  }

  // NOTIFICATIONS

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      elements.toast.classList.remove("show");
    }, 2600);
  }

  // HTML SECURITY

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  // DATE FORMATTING

  function formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function isOverdue(task) {
    if (!task.date || task.status === "done") {
      return false;
    }

    const due = new Date(task.date + "T23:59:59");

    return due.getTime() < Date.now();
  }

  // FILTER AND SORT TASKS

  function filteredTasks() {
    const query = elements.search.value.trim().toLowerCase();
    const status = elements.statusFilter.value;
    const priority = elements.priorityFilter.value;
    const sort = elements.sort.value;

    let result = tasks.filter(task => {

      const matchesQuery =
        !query ||
        task.title.toLowerCase().includes(query) ||
        (task.description || "").toLowerCase().includes(query);

      return matchesQuery &&
        (status === "all" || task.status === status) &&
        (priority === "all" || task.priority === priority);

    });

    const priorityOrder = {
      high: 0,
      medium: 1,
      low: 2
    };

    result.sort((a, b) => {

      if (sort === "priority") {
        return priorityOrder[a.priority] -
          priorityOrder[b.priority];
      }

      if (sort === "due") {
        return (a.date || "9999-12-31")
          .localeCompare(b.date || "9999-12-31");
      }

      if (sort === "az") {
        return a.title.localeCompare(b.title);
      }

      return b.createdAt - a.createdAt;
    });

    return result;
  }

  // TASK CARD

  function taskCard(task) {

    const dueText = task.date
      ? formatDate(task.date)
      : "No due date";

    const dueClass = isOverdue(task)
      ? "due-date overdue"
      : task.date
        ? "due-date"
        : "due-date no-date";

    return `
      <article class="task-card"
        draggable="true"
        data-id="${escapeHTML(task.id)}">

        <div class="task-card-top">

          <span class="priority-tag priority-${escapeHTML(task.priority)}">
            ${escapeHTML(task.priority)} priority
          </span>

          <button class="card-menu"
            data-action="menu"
            data-id="${escapeHTML(task.id)}">
            •••
          </button>

        </div>

        <h4>${escapeHTML(task.title)}</h4>

        ${
          task.description
          ? `<p class="description">${escapeHTML(task.description)}</p>`
          : ""
        }

        <div class="task-meta">

          <span class="${dueClass}">
            ${isOverdue(task) ? "Overdue · " : ""}
            ${escapeHTML(dueText)}
          </span>

          <div class="card-actions">
            <button data-action="edit"
              data-id="${escapeHTML(task.id)}">
              Edit
            </button>

            <button data-action="delete"
              data-id="${escapeHTML(task.id)}">
              Delete
            </button>
          </div>

        </div>
      </article>
    `;
  }

  // RENDER BOARD

  function render() {

    const visible = filteredTasks();

    const statuses = [
      "todo",
      "progress",
      "done"
    ];

    const listIds = {
      todo: "todoList",
      progress: "progressList",
      done: "doneList"
    };

    const countIds = {
      todo: "todoColumnCount",
      progress: "progressColumnCount",
      done: "doneColumnCount"
    };

    statuses.forEach(status => {

      const items = visible.filter(
        task => task.status === status
      );

      $(listIds[status]).innerHTML = items.length
        ? items.map(taskCard).join("")
        : `<div class="empty-state">No tasks here yet.</div>`;

      $(countIds[status]).textContent =
        tasks.filter(task => task.status === status).length;

    });

    const todo = tasks.filter(
      task => task.status === "todo"
    ).length;

    const progress = tasks.filter(
      task => task.status === "progress"
    ).length;

    const done = tasks.filter(
      task => task.status === "done"
    ).length;

    $("total").textContent = tasks.length;
    $("todoCount").textContent = todo;
    $("progressCount").textContent = progress;
    $("doneCount").textContent = done;

    $("completionText").textContent = tasks.length
      ? `${Math.round(done / tasks.length * 100)}% completion rate`
      : "Keep moving forward";
  }

  // OPEN MODAL

  function openModal(task = null, defaultStatus = "todo") {

    editingId = task ? task.id : null;

    elements.form.reset();

    elements.heading.textContent = task
      ? "Edit task"
      : "Create a new task";

    elements.save.textContent = task
      ? "Update Task"
      : "Save Task";

    elements.title.value = task?.title || "";
    elements.description.value = task?.description || "";
    elements.priority.value = task?.priority || "medium";
    elements.date.value = task?.date || "";
    elements.status.value = task?.status || defaultStatus;

    elements.modal.classList.add("open");
    elements.modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    setTimeout(() => elements.title.focus(), 50);
  }

  // CLOSE MODAL

  function closeModal() {

    elements.modal.classList.remove("open");

    elements.modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    editingId = null;
  }

  // ADD AND UPDATE TASK

  function saveTask(event) {

    event.preventDefault();

    const title = elements.title.value.trim();

    if (!title) {
      elements.title.focus();
      showToast("Please enter a task title.");
      return;
    }

    const data = {
      title,
      description: elements.description.value.trim(),
      priority: elements.priority.value,
      date: elements.date.value,
      status: elements.status.value
    };

    if (editingId) {

      const index = tasks.findIndex(
        task => task.id === editingId
      );

      if (index !== -1) {
        tasks[index] = {
          ...tasks[index],
          ...data,
          updatedAt: Date.now()
        };
      }

      showToast("Task updated successfully.");

    } else {

      tasks.unshift({
        id: window.crypto?.randomUUID?.() ||
          `task-${Date.now()}-${Math.random()}`,
        ...data,
        createdAt: Date.now()
      });

      showToast("New task added successfully.");
    }

    saveTasks();
    closeModal();
    render();
  }

  // EDIT AND DELETE

  function handleTaskAction(event) {

    const button = event.target.closest(
      "button[data-action]"
    );

    if (!button) return;

    const task = tasks.find(
      item => item.id === button.dataset.id
    );

    if (!task) return;

    if (button.dataset.action === "edit") {
      openModal(task);
    }

    if (button.dataset.action === "delete") {

      if (confirm(`Delete "${task.title}"?`)) {

        tasks = tasks.filter(
          item => item.id !== task.id
        );

        saveTasks();
        render();

        showToast("Task deleted.");
      }
    }

    if (button.dataset.action === "menu") {

      const choice = prompt("Type: edit or delete");

      if (choice?.toLowerCase() === "edit") {
        openModal(task);
      }

      if (choice?.toLowerCase() === "delete") {

        if (confirm(`Delete "${task.title}"?`)) {

          tasks = tasks.filter(
            item => item.id !== task.id
          );

          saveTasks();
          render();

          showToast("Task deleted.");
        }
      }
    }
  }

  // RESET FILTERS

  function resetFilters() {

    elements.search.value = "";
    elements.statusFilter.value = "all";
    elements.priorityFilter.value = "all";
    elements.sort.value = "newest";

    render();
  }

  // EVENT LISTENERS

  $("openModal").addEventListener(
    "click",
    () => openModal()
  );

  $("close").addEventListener(
    "click",
    closeModal
  );

  $("cancelModal").addEventListener(
    "click",
    closeModal
  );

  elements.modal.addEventListener("click", event => {

    if (event.target === elements.modal) {
      closeModal();
    }

  });

  elements.form.addEventListener(
    "submit",
    saveTask
  );

  $("todoList").addEventListener(
    "click",
    handleTaskAction
  );

  $("progressList").addEventListener(
    "click",
    handleTaskAction
  );

  $("doneList").addEventListener(
    "click",
    handleTaskAction
  );

  document.querySelectorAll("[data-add]").forEach(button => {

    button.addEventListener("click", () => {
      openModal(null, button.dataset.add);
    });

  });

  [
    elements.search,
    elements.statusFilter,
    elements.priorityFilter,
    elements.sort
  ].forEach(control => {

    control.addEventListener(
      control === elements.search ? "input" : "change",
      render
    );

  });

  $("resetFilters").addEventListener("click", () => {

    resetFilters();
    showToast("Filters reset.");

  });

  // CLEAR COMPLETED TASKS

  $("clearCompleted").addEventListener("click", () => {

    const completed = tasks.filter(
      task => task.status === "done"
    ).length;

    if (!completed) {
      showToast("There are no completed tasks to clear.");
      return;
    }

    if (confirm(`Clear all ${completed} completed task(s)?`)) {

      tasks = tasks.filter(
        task => task.status !== "done"
      );

      saveTasks();
      render();

      showToast("Completed tasks cleared.");
    }

  });

  // DRAG AND DROP

  document.addEventListener("dragstart", event => {

    const card = event.target.closest(".task-card");

    if (!card) return;

    draggedId = card.dataset.id;

    card.classList.add("dragging");

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", draggedId);
    }

  });

  document.addEventListener("dragend", event => {

    const card = event.target.closest(".task-card");

    if (card) {
      card.classList.remove("dragging");
    }

    document.querySelectorAll(".task-column").forEach(column => {
      column.classList.remove("drag-over");
    });

  });

  document.querySelectorAll(".task-column").forEach(column => {

    column.addEventListener("dragover", event => {

      event.preventDefault();
      column.classList.add("drag-over");

    });

    column.addEventListener("dragleave", event => {

      if (!column.contains(event.relatedTarget)) {
        column.classList.remove("drag-over");
      }

    });

    column.addEventListener("drop", event => {

      event.preventDefault();

      column.classList.remove("drag-over");

      const id =
        event.dataTransfer?.getData("text/plain") ||
        draggedId;

      const task = tasks.find(item => item.id === id);

      if (!task) return;

      const newStatus = column.dataset.column;

      if (task.status !== newStatus) {

        task.status = newStatus;
        task.updatedAt = Date.now();

        saveTasks();
        render();

        showToast("Task status updated.");
      }

    });

  });

  // KEYBOARD SHORTCUTS

  document.addEventListener("keydown", event => {

    if (
      event.key === "Escape" &&
      elements.modal.classList.contains("open")
    ) {
      closeModal();
    }

    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "k"
    ) {
      event.preventDefault();
      elements.search.focus();
    }

  });

  // CURRENT DATE

  $("todayLabel").textContent =
    new Date().toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });

  // INITIAL RENDER

  render();

})();
