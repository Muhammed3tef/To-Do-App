const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("task-input");
const filterItems = document.querySelectorAll(".filter-item");
const taskBoxes = document.querySelector(".tasks-boxes");

let taskBoxId = 1;
let allTasks = [];

// Load tasks from localStorage on page load
if (localStorage.getItem("tasks")) {
  allTasks = JSON.parse(localStorage.getItem("tasks") || "[]");
  allTasks.forEach((task) => {
    createTaskBox(task.value, task.date, task.time, false, task.done, task.id);
  });
}

const notyf = new Notyf({
  position: {
    x: "right",
    y: "top",
  },
});

filterItems.forEach((item) => {
  item.addEventListener("click", () => {
    filterItems.forEach((e) => {
      e.classList.remove("active");
      item.classList.add("active");
    });
  });
});

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let date = new Date();
  let day = date.toISOString().split("T");
  let taskDate = day[0];
  let taskTime = day[1].split(".")[0];
  let taskValue = taskInput.value;
  let regex = {
    taskInput: /^[a-zA-z]{3,200}$/i,
  };
  if (regex.taskInput.test(taskInput.value)) {
    createTaskBox(taskValue, taskDate, taskTime, true);
    notyf.success("Valid");
    taskInput.value = "";
  } else {
    notyf.error("Not Valid");
    taskInput.value = "";
  }
});

function createTaskBox(taskValue, taskDate, taskTime, saveToStorage = true, done = false, id = null) {
  let taskBox = document.createElement("div");
  taskBox.className = "task-box";
  taskBox.id = id || taskBoxId;
  if (done) taskBox.classList.add("done");
  taskBoxId++;

  const taskBoxContent = document.createElement("div");
  taskBoxContent.className = "task-box-content";

  const taskBoxContentTitle = document.createElement("h4");
  taskBoxContentTitle.className = "tasks-box-content-title";
  const titleText = document.createTextNode(taskValue);
  taskBoxContentTitle.appendChild(titleText);

  const taskBoxContentDate = document.createElement("span");
  taskBoxContentDate.className = "task-box-content-date";
  const dateText = document.createTextNode(`${taskDate} At ${taskTime}`);
  taskBoxContentDate.appendChild(dateText);

  taskBoxContent.appendChild(taskBoxContentTitle);
  taskBoxContent.appendChild(taskBoxContentDate);

  const taskBoxBtnControllers = document.createElement("div");
  taskBoxBtnControllers.className = "task-box-bt-controllers";

  const taskBoxBtnEdit = document.createElement("button");
  taskBoxBtnEdit.className = "task-box-btn edit-task";
  taskBoxBtnEdit.id = "edit-task";
  const editText = document.createTextNode("Edit");
  taskBoxBtnEdit.appendChild(editText);

  const taskBoxBtnDelete = document.createElement("button");
  taskBoxBtnDelete.className = "task-box-btn delete-task";
  taskBoxBtnDelete.id = "delete-task";
  const deleteText = document.createTextNode("Delete");
  taskBoxBtnDelete.appendChild(deleteText);

  taskBoxBtnControllers.appendChild(taskBoxBtnEdit);
  taskBoxBtnControllers.appendChild(taskBoxBtnDelete);

  taskBox.appendChild(taskBoxContent);
  taskBox.appendChild(taskBoxBtnControllers);

  taskBoxes.appendChild(taskBox);

  if (saveToStorage) {
    allTasks.push({
      id: taskBox.id,
      value: taskValue,
      date: taskDate,
      time: taskTime,
      done: false,
    });
    localStorage.setItem("tasks", JSON.stringify(allTasks));
  }
}

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("task-box")) {
    e.target.classList.toggle("done");
    const taskId = e.target.id;
    allTasks = allTasks.map((task) => {
      if (task.id == taskId) {
        task.done = e.target.classList.contains("done");
      }
      return task;
    });
    localStorage.setItem("tasks", JSON.stringify(allTasks));
  }

  if (e.target.id === "allTasks") {
    taskBoxes.innerHTML = "";
    allTasks?.forEach((task) => createTaskBox(task.value, task.date, task.time, false, task.done, task.id));
  }

  if (e.target.id === "finishedTasks") {
    taskBoxes.innerHTML = "";
    allTasks?.forEach((task) => {
      if (task.done) {
        createTaskBox(task.value, task.date, task.time, false, task.done, task.id);
      }
    });
  }

  if (e.target.id === "notFinishedTasks") {
    taskBoxes.innerHTML = "";
    allTasks?.forEach((task) => {
      if (!task.done) {
        createTaskBox(task.value, task.date, task.time, false, task.done, task.id);
      }
    });
  }

  if (e.target.id === "clear-all") {
    taskBoxes.innerHTML = "";
    allTasks = [];
    localStorage.removeItem("tasks");
  }

  if (e.target.id === "clear-finished") {
    taskBoxes.innerHTML = "";
    allTasks = allTasks.filter((task) => !task.done);
    localStorage.setItem("tasks", JSON.stringify(allTasks));
    allTasks.forEach((task) => createTaskBox(task.value, task.date, task.time, false, task.done, task.id));
  }

  if (e.target.id === "delete-task") {
    const controllerDiv = e.target.parentNode;
    const taskBox = controllerDiv.parentNode;

    allTasks = allTasks.filter((task) => task.id != taskBox.id);
    localStorage.setItem("tasks", JSON.stringify(allTasks));
    taskBoxes.innerHTML = "";
    allTasks.forEach((task) => createTaskBox(task.value, task.date, task.time, false, task.done, task.id));
  }

  if (e.target.id === "edit-task") {
    const controllerDiv = e.target.parentNode;
    const currentDiv = controllerDiv.parentNode;
    const currentDivText = currentDiv.children[0].children[0].innerText;

    taskInput.value = currentDivText;

    allTasks = allTasks.filter((task) => task.id != currentDiv.id);
    localStorage.setItem("tasks", JSON.stringify(allTasks));
    taskBoxes.innerHTML = "";
    allTasks.forEach((task) => createTaskBox(task.value, task.date, task.time, false, task.done, task.id));
  }
});