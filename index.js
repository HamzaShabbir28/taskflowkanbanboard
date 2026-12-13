const modal = document.getElementById("modal");
const form = document.getElementById("taskForm");

const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const priorityInput = document.getElementById("priority");
const dateInput = document.getElementById("date");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let selectedStatus = "todo";
let editingId = null;

// Save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Open modal
function openModal(status = "todo", task = null) {

    selectedStatus = status;
    editingId = task ? task.id : null;

    form.reset();

    if (task) {
        document.getElementById("modalHeading").textContent =
            "Edit Task";

        document.getElementById("submitBtn").textContent =
            "Update Task";

        titleInput.value = task.title;
        descriptionInput.value = task.description;
        priorityInput.value = task.priority;
        dateInput.value = task.date || "";

    } else {
        document.getElementById("modalHeading").textContent =
            "Create New Task";

        document.getElementById("submitBtn").textContent =
            "Create Task";
    }

    modal.classList.add("show");
}

// Close modal
function closeModal() {
    modal.classList.remove("show");
    editingId = null;
    form.reset();
}

document.getElementById("openModal").onclick = () => {
    openModal("todo");
};

document.getElementById("close").onclick = closeModal;

// Add task buttons
document.querySelectorAll(".add-task").forEach(button => {

    button.onclick = () => {
        openModal(button.dataset.status);
    };

});

// Add and Update Task
form.onsubmit = function(e) {

    e.preventDefault();

    const taskData = {
        title: titleInput.value.trim(),
        description: descriptionInput.value.trim(),
        priority: priorityInput.value,
        date: dateInput.value
    };

    if (!taskData.title) return;

    if (editingId !== null) {

        const task = tasks.find(t => t.id === editingId);

        if (task) {
            Object.assign(task, taskData);
        }

    } else {

        tasks.push({
            id: Date.now(),
            ...taskData,
            status: selectedStatus
        });

    }

    saveTasks();
    closeModal();
    displayTasks();
};

// Display Tasks
function displayTasks() {

    const lists = {
        todo: "todoList",
        progress: "progressList",
        done: "doneList"
    };

    Object.values(lists).forEach(id => {
        document.getElementById(id).innerHTML = "";
    });

    const counts = {
        todo: 0,
        progress: 0,
        done: 0
    };

    tasks.forEach(task => {

        const list = document.getElementById(lists[task.status]);

        if (!list) return;

        counts[task.status]++;

        const card = document.createElement("div");
        card.className = "task-card";
        card.draggable = true;
        card.dataset.id = task.id;

        // Drag start
        card.addEventListener("dragstart", function(e) {

            e.dataTransfer.setData("text/plain", String(task.id));

            card.classList.add("dragging");

        });

        card.addEventListener("dragend", function() {
            card.classList.remove("dragging");
        });

        // Task title
        const heading = document.createElement("h4");
        heading.textContent = task.title;

        // Description
        const desc = document.createElement("p");
        desc.textContent = task.description || "No description";

        // Priority
        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority + " Priority";

        // Due date
        const dueDate = document.createElement("p");

        if (task.date) {
            dueDate.textContent = "📅 Due: " + task.date;
        } else {
            dueDate.textContent = "📅 No due date";
        }

        // Edit button
        const editBtn = document.createElement("button");
        editBtn.className = "edit";
        editBtn.textContent = "Edit";

        editBtn.onclick = () => {
            openModal(task.status, task);
        };

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete";
        deleteBtn.textContent = "Delete";

        deleteBtn.onclick = () => {

            if (confirm("Are you sure you want to delete this task?")) {

                tasks = tasks.filter(t => t.id !== task.id);

                saveTasks();
                displayTasks();

            }

        };

        const actions = document.createElement("div");
        actions.className = "task-actions";

        actions.append(editBtn, deleteBtn);

        card.append(
            heading,
            desc,
            priority,
            dueDate,
            actions
        );

        list.appendChild(card);

    });

    // Empty column message
    Object.keys(lists).forEach(status => {

        const list = document.getElementById(lists[status]);

        if (counts[status] === 0) {
            list.innerHTML = '<div class="empty">No tasks yet</div>';
        }

        document.getElementById(status + "Count").textContent =
            counts[status];

        document.getElementById(status + "Badge").textContent =
            counts[status];

    });

    // Total tasks
    document.getElementById("total").textContent = tasks.length;

}

// Drag and Drop
document.querySelectorAll(".task-list").forEach(list => {

    list.addEventListener("dragover", function(e) {

        e.preventDefault();
        list.classList.add("drag-over");

    });

    list.addEventListener("dragleave", function(e) {

        if (!list.contains(e.relatedTarget)) {
            list.classList.remove("drag-over");
        }

    });

    list.addEventListener("drop", function(e) {

        e.preventDefault();

        list.classList.remove("drag-over");

        const taskId = Number(
            e.dataTransfer.getData("text/plain")
        );

        const task = tasks.find(t => t.id === taskId);

        if (task) {

            task.status = list.dataset.status;

            saveTasks();
            displayTasks();

        }

    });

});

// Load saved tasks automatically
displayTasks();

