const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');

const pendingCount = document.getElementById('pending-count');
const completedCount = document.getElementById('completed-count');
const totalCount = document.getElementById('total-count');

let tasks = [];

function updateCounters() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;

    totalCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = total - completed;
}


function renderTasks() {
    taskList.innerHTML = tasks.map((task, i) => `
        <tr>
            <td>
                <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask(${i})">
            </td>
            <td class="${task.completed ? 'completed-text' : ''}">${task.text}</td>
            <td class="actions-cell">
                <button class="btn-action btn-edit" onclick="editTask(${i})">Editar</button>
                <button class="btn-action btn-delete" onclick="deleteTask(${i})">Eliminar</button>
            </td>
        </tr>
    `).join('');

    updateCounters();
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    tasks.push({ text, completed: false });
    taskInput.value = '';
    renderTasks();
}

const toggleTask = (i) => {
    tasks[i].completed = !tasks[i].completed;
    renderTasks();
};
const deleteTask = (i) => {
    tasks.splice(i, 1);
    renderTasks();
};

function editTask(i) {
    const newText = prompt('Editar tarea:', tasks[i].text);
    if (newText && newText.trim()) {
        tasks[i].text = newText.trim();
        renderTasks();
    }
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => e.key === 'Enter' && addTask());