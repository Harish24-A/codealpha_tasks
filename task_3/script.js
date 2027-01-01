
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const form = document.getElementById("taskForm");

form.addEventListener("submit", function(event) {
    event.preventDefault();

    let task = {
        id: Date.now(),
        name: document.getElementById("taskName").value,
        person: document.getElementById("assignedTo").value,
        date: document.getElementById("dueDate").value,
        priority: document.getElementById("priority").value,
        status: "Pending"
    };

    tasks.push(task);

    saveTasks();
    form.reset();
    displayTasks();
});

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function displayTasks() {

    let list = document.getElementById("taskList");
    let search = document.getElementById("search").value.toLowerCase();

    list.innerHTML = "";

    tasks.forEach(function(task) {

        if (!task.name.toLowerCase().includes(search)) {
            return;
        }

        let div = document.createElement("div");
        div.className = "task";

        let heading = document.createElement("h3");
        heading.textContent = task.name;

        let person = document.createElement("p");
        person.textContent = "Assigned to: " + task.person;

        let date = document.createElement("p");
        date.textContent = "Due Date: " + (task.date || "Not set");

        let priority = document.createElement("p");
        priority.textContent = "Priority: " + task.priority;

        let status = document.createElement("p");
        status.textContent = "Status: " + task.status;

        let completeButton = document.createElement("button");
        completeButton.textContent = "Complete";
        completeButton.className = "done";

        completeButton.onclick = function() {
            task.status = "Completed";
            saveTasks();
            displayTasks();
        };

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete";

        deleteButton.onclick = function() {
            tasks = tasks.filter(function(item) {
                return item.id !== task.id;
            });

            saveTasks();
            displayTasks();
        };

        div.appendChild(heading);
        div.appendChild(person);
        div.appendChild(date);
        div.appendChild(priority);
        div.appendChild(status);
        div.appendChild(completeButton);
        div.appendChild(deleteButton);

        list.appendChild(div);
    });

    updateSummary();
}

function updateSummary() {

    document.getElementById("total").textContent = tasks.length;

    document.getElementById("pending").textContent =
        tasks.filter(task => task.status === "Pending").length;

    document.getElementById("completed").textContent =
        tasks.filter(task => task.status === "Completed").length;
}

displayTasks();
