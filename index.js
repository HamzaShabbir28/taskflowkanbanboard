
const modal = document.getElementById("modal");
const form = document.getElementById("taskForm");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let selectedStatus = "todo";

function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

document.getElementById("openModal").onclick = () => {
    selectedStatus = "todo";
    modal.classList.add("show");
};

document.getElementById("close").onclick = () =>
    modal.classList.remove("show");

document.querySelectorAll(".add-task").forEach(btn => {
    btn.onclick = () => {
        selectedStatus = btn.dataset.status;
        modal.classList.add("show");
    };
});

form.onsubmit = e => {
    e.preventDefault();

    tasks.push({
        id: Date.now(),
        title: document.getElementById("title").value.trim(),
        description: document.getElementById("description").value,
        priority: document.getElementById("priority").value,
        date: document.getElementById("date").value,
        status: selectedStatus
    });

    save();
    form.reset();
    modal.classList.remove("show");
    display();
};

function display() {
    const lists = {
        todo: "todoList",
        progress: "progressList",
        done: "doneList"
    };

    Object.values(lists).forEach(id => {
        document.getElementById(id).innerHTML = "";
    });

    Object.keys(lists).forEach(status => {
        const filtered = tasks.filter(t => t.status === status);
        const list = document.getElementById(lists[status]);

        filtered.forEach(task => {
            const card = document.createElement("div");
            card.className = "task-card";

            const title = document.createElement("h4");
            title.textContent = task.title;

            const desc = document.createElement("p");
            desc.textContent = task.description || "No description";

            const info = document.createElement("p");
            info.textContent = task.priority + " Priority • " +
                (task.date || "No due date");

            const select = document.createElement("select");

            [["todo", "To-Do"], ["progress", "In Progress"],
             ["done", "Done"]].forEach(([value, label]) => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = label;
                select.appendChild(option);
            });

            select.value = task.status;
            select.onchange = () => {
                task.status = select.value;
                save();
                display();
            };

            const del = document.createElement("button");
            del.className = "delete";
            del.textContent = "Delete";
            del.onclick = () => {
                tasks = tasks.filter(t => t.id !== task.id);
                save();
                display();
            };

            card.append(title, desc, info, select, del);
            list.appendChild(card);
        });

        if (!filtered.length) {
            list.textContent = "No tasks yet";
            list.className = "empty";
        } else {
            list.className = "";
        }

        document.getElementById(status + "Count").textContent =
            filtered.length;

        document.getElementById(status + "Badge").textContent =
            filtered.length;
    });

    document.getElementById("total").textContent = tasks.length;
}

display();
