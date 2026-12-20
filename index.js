const taskModal = document.getElementById("modal");
const addTaskBtn = document.getElementById("openModal");
const closeModalBtn = document.getElementById("close");
const cancelBtn = document.getElementById("cancelBtn");

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("title");
const taskDescription = document.getElementById("description");
const taskPriority = document.getElementById("priority");
const taskDate = document.getElementById("date");
const taskStatus = document.getElementById("taskStatus");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const statusFilter = document.getElementById("statusFilter");
const sortSelect = document.getElementById("sortSelect");
const clearFiltersBtn = document.getElementById("clearFilters");

const todoList = document.getElementById("todoList");
const progressList = document.getElementById("progressList");
const doneList = document.getElementById("doneList");

const todayLabel = document.getElementById("todayLabel");
const modalHeading = document.getElementById("modalHeading");
const submitBtn = document.getElementById("submitBtn");

const titleError = document.getElementById("titleError");
const dateError = document.getElementById("dateError");

const toast = document.getElementById("toast");

// Statistics
const totalCount = document.getElementById("total");
const todoCount = document.getElementById("todoCount");
const progressCount = document.getElementById("progressCount");
const doneCount = document.getElementById("doneCount");

const todoBadge = document.getElementById("todoBadge");
const progressBadge = document.getElementById("progressBadge");
const doneBadge = document.getElementById("doneBadge");

const visibleCount = document.getElementById("visibleCount");

// ==========================================
// DATA
// ==========================================

let tasks = [];

let editingTaskId = null;
let draggedTaskId = null;

const STORAGE_KEY = "taskflowTasks";

// Load tasks from LocalStorage
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        tasks = savedTasks ? JSON.parse(savedTasks) : [];

        if (!Array.isArray(tasks)) {
            tasks = [];
        }
    } catch (error) {
        console.error("Error loading tasks:", error);
        tasks = [];
    }
}

// Save tasks to LocalStorage
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Generate unique ID
function generateId() {
    return Date.now().toString() +
        Math.random().toString(36).substring(2, 9);
}

// ==========================================
// DATE
// ==========================================

if (todayLabel) {
    todayLabel.textContent = new Date().toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        }
    );
}

// ==========================================
// TOAST NOTIFICATION
// ==========================================

let toastTimeout;

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// ==========================================
// MODAL FUNCTIONS
// ==========================================

function openModal(status = "todo") {
    if (!taskModal) return;

    editingTaskId = null;

    taskForm.reset();

    taskStatus.value = status;

    if (modalHeading) {
        modalHeading.textContent = "Add New Task";
    }

    if (submitBtn) {
        submitBtn.textContent = "Add Task";
    }

    clearErrors();

    taskModal.classList.add("show");
    taskModal.setAttribute("aria-hidden", "false");

    taskTitle.focus();
}

function closeModal() {
    if (!taskModal) return;

    taskModal.classList.remove("show");
    taskModal.setAttribute("aria-hidden", "true");

    taskForm.reset();

    editingTaskId = null;

    clearErrors();
}

function clearErrors() {
    if (titleError) titleError.textContent = "";
    if (dateError) dateError.textContent = "";

    if (taskTitle) taskTitle.classList.remove("invalid");
    if (taskDate) taskDate.classList.remove("invalid");
}

// Open main Add Task button
if (addTaskBtn) {
    addTaskBtn.addEventListener("click", () => {
        openModal("todo");
    });
}

// Close button
if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeModal);
}

// Cancel button
if (cancelBtn) {
    cancelBtn.addEventListener("click", closeModal);
}

// Close modal by clicking outside
if (taskModal) {
    taskModal.addEventListener("click", (event) => {
        if (event.target === taskModal) {
            closeModal();
        }
    });
}

// ==========================================
// ADD / EDIT TASK
// ==========================================

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    clearErrors();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const priority = taskPriority.value;
    const date = taskDate.value;
    const status = taskStatus.value;

    // Title validation
    if (!title) {
        if (titleError) {
            titleError.textContent = "Please enter a task title.";
        }

        taskTitle.classList.add("invalid");
        taskTitle.focus();
        return;
    }

    // Date validation
    if (date) {
        const selectedDate = new Date(date + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            if (dateError) {
                dateError.textContent =
                    "Please select today or a future date.";
            }

            taskDate.classList.add("invalid");
            return;
        }
    }

    if (editingTaskId) {
        // Update existing task
        const taskIndex = tasks.findIndex(
            task => task.id === editingTaskId
        );

        if (taskIndex !== -1) {
            tasks[taskIndex] = {
                ...tasks[taskIndex],
                title,
                description,
                priority,
                date,
                status
            };

            showToast("Task updated successfully!");
        }
    } else {
        // Create new task
        const newTask = {
            id: generateId(),
            title,
            description,
            priority,
            date,
            status,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);

        showToast("Task added successfully!");
    }

    saveTasks();
    renderTasks();
    closeModal();
});

// ==========================================
// EDIT TASK
// ==========================================

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    editingTaskId = id;

    taskTitle.value = task.title;
    taskDescription.value = task.description || "";
    taskPriority.value = task.priority;
    taskDate.value = task.date || "";
    taskStatus.value = task.status;

    if (modalHeading) {
        modalHeading.textContent = "Edit Task";
    }

    if (submitBtn) {
        submitBtn.textContent = "Update Task";
    }

    clearErrors();

    taskModal.classList.add("show");
    taskModal.setAttribute("aria-hidden", "false");

    taskTitle.focus();
}

// ==========================================
// DELETE TASK
// ==========================================

function deleteTask(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();

    showToast("Task deleted successfully!");
}

// ==========================================
// HTML SECURITY
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// ==========================================
// CREATE TASK CARD
// ==========================================

function createTaskCard(task) {
    const card = document.createElement("div");

    card.className = "task-card";
    card.draggable = true;
    card.dataset.id = task.id;

    const safeTitle = escapeHTML(task.title);
    const safeDescription = escapeHTML(task.description);
    const safePriority = ["High", "Medium", "Low"].includes(task.priority)
        ? task.priority
        : "Medium";

    let dueDateText = "No due date";

    if (task.date) {
        const dateObject = new Date(task.date + "T00:00:00");

        dueDateText = dateObject.toLocaleDateString(
            "en-US",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    }

    card.innerHTML = `
        <div class="task-meta">
            <span class="priority ${safePriority}">
                ${safePriority}
            </span>

            <span class="due-date">
                ${escapeHTML(dueDateText)}
            </span>
        </div>

        <h4>${safeTitle}</h4>

        <p>${safeDescription}</p>

        <div class="task-actions">
            <button type="button" class="edit">
                Edit
            </button>

            <button type="button" class="delete">
                Delete
            </button>
        </div>
    `;

    // Edit button
    card.querySelector(".edit").addEventListener("click", () => {
        editTask(task.id);
    });

    // Delete button
    card.querySelector(".delete").addEventListener("click", () => {
        deleteTask(task.id);
    });

    // Drag start
    card.addEventListener("dragstart", (event) => {
        draggedTaskId = task.id;

        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";

        setTimeout(() => {
            card.classList.add("dragging");
        }, 0);
    });

    // Drag end
    card.addEventListener("dragend", () => {
        card.classList.remove("dragging");

        document.querySelectorAll(".task-list").forEach(list => {
            list.classList.remove("drag-over");
        });

        draggedTaskId = null;
    });

    return card;
}

// ==========================================
// FILTER AND SORT TASKS
// ==========================================

function getFilteredTasks() {
    let filteredTasks = [...tasks];

    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    const selectedPriority = priorityFilter.value;
    const selectedStatus = statusFilter.value;
    const selectedSort = sortSelect.value;

    // Search
    if (searchText) {
        filteredTasks = filteredTasks.filter(task => {
            return (
                task.title.toLowerCase().includes(searchText) ||
                (task.description || "")
                    .toLowerCase()
                    .includes(searchText)
            );
        });
    }

    // Priority filter
    if (selectedPriority !== "all") {
        filteredTasks = filteredTasks.filter(
            task => task.priority === selectedPriority
        );
    }

    // Status filter
    if (selectedStatus !== "all") {
        filteredTasks = filteredTasks.filter(
            task => task.status === selectedStatus
        );
    }

    // Sorting
    switch (selectedSort) {
        case "newest":
            filteredTasks.sort((a, b) => {
                return (
                    new Date(b.createdAt || 0) -
                    new Date(a.createdAt || 0)
                );
            });
            break;

        case "priority": {
            const priorityOrder = {
                High: 1,
                Medium: 2,
                Low: 3
            };

            filteredTasks.sort((a, b) => {
                return (
                    priorityOrder[a.priority] -
                    priorityOrder[b.priority]
                );
            });
            break;
        }

        case "due":
            filteredTasks.sort((a, b) => {
                if (!a.date) return 1;
                if (!b.date) return -1;

                return new Date(a.date) - new Date(b.date);
            });
            break;

        case "az":
            filteredTasks.sort((a, b) => {
                return a.title.localeCompare(b.title);
            });
            break;
    }

    return filteredTasks;
}

// ==========================================
// RENDER TASKS
// ==========================================

function renderTasks() {
    const filteredTasks = getFilteredTasks();

    const columns = {
        todo: todoList,
        progress: progressList,
        done: doneList
    };

    // Clear columns
    Object.values(columns).forEach(column => {
        if (column) column.innerHTML = "";
    });

    // Render tasks in their columns
    Object.entries(columns).forEach(([status, column]) => {
        if (!column) return;

        const columnTasks = filteredTasks.filter(
            task => task.status === status
        );

        if (columnTasks.length === 0) {
            const emptyMessage = document.createElement("div");

            emptyMessage.className = "empty";

            emptyMessage.textContent = tasks.length
                ? "No matching tasks"
                : "No tasks here yet";

            column.appendChild(emptyMessage);
        } else {
            columnTasks.forEach(task => {
                column.appendChild(createTaskCard(task));
            });
        }
    });

    updateStatistics(filteredTasks);
}

// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics(filteredTasks) {
    const total = tasks.length;

    const todo = tasks.filter(
        task => task.status === "todo"
    ).length;

    const progress = tasks.filter(
        task => task.status === "progress"
    ).length;

    const done = tasks.filter(
        task => task.status === "done"
    ).length;

    if (totalCount) totalCount.textContent = total;
    if (todoCount) todoCount.textContent = todo;
    if (progressCount) progressCount.textContent = progress;
    if (doneCount) doneCount.textContent = done;

    if (todoBadge) todoBadge.textContent = todo;
    if (progressBadge) progressBadge.textContent = progress;
    if (doneBadge) doneBadge.textContent = done;

    if (visibleCount) {
        visibleCount.textContent = filteredTasks.length;
    }
}

// ==========================================
// DRAG AND DROP
// ==========================================

document.querySelectorAll(".task-list").forEach(list => {

    list.addEventListener("dragover", (event) => {
        event.preventDefault();

        list.classList.add("drag-over");

        event.dataTransfer.dropEffect = "move";
    });

    list.addEventListener("dragleave", (event) => {
        if (!list.contains(event.relatedTarget)) {
            list.classList.remove("drag-over");
        }
    });

    list.addEventListener("drop", (event) => {
        event.preventDefault();

        list.classList.remove("drag-over");

        const taskId =
            event.dataTransfer.getData("text/plain") ||
            draggedTaskId;

        const newStatus = list.dataset.status;

        const validStatuses = ["todo", "progress", "done"];

        if (!validStatuses.includes(newStatus)) return;

        const task = tasks.find(item => item.id === taskId);

        if (!task) return;

        task.status = newStatus;

        saveTasks();
        renderTasks();

        showToast("Task moved successfully!");
    });

});

// ==========================================
// COLUMN ADD TASK BUTTONS
// ==========================================

document.querySelectorAll(".add-task").forEach(button => {

    button.addEventListener("click", () => {
        const status = button.dataset.status || "todo";

        openModal(status);
    });

});

// ==========================================
// SEARCH AND FILTER EVENTS
// ==========================================

if (searchInput) {
    searchInput.addEventListener("input", renderTasks);
}

if (priorityFilter) {
    priorityFilter.addEventListener("change", renderTasks);
}

if (statusFilter) {
    statusFilter.addEventListener("change", renderTasks);
}

if (sortSelect) {
    sortSelect.addEventListener("change", renderTasks);
}

// ==========================================
// RESET FILTERS
// ==========================================

if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", () => {

        searchInput.value = "";
        priorityFilter.value = "all";
        statusFilter.value = "all";
        sortSelect.value = "newest";

        renderTasks();

        showToast("Filters cleared!");
    });
}

// ==========================================
// KEYBOARD SHORTCUTS
// ==========================================

document.addEventListener("keydown", (event) => {

    // Escape closes modal
    if (event.key === "Escape") {
        closeModal();
    }

    // Ctrl + K or Cmd + K focuses search
    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {
        event.preventDefault();

        if (searchInput) {
            searchInput.focus();
        }
    }

});

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

loadTasks();
renderTasks();
