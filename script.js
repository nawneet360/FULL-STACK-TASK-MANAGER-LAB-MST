const taskNameInput = document.getElementById('task-name');
const taskPrioritySelect = document.getElementById('task-priority');
const addTaskBtn = document.getElementById('add-task');
const tasksList = document.getElementById('tasks');
const filterButtons = document.querySelectorAll('.filter-btn');
const taskCountEl = document.getElementById('task-count');
const toast = document.getElementById('toast');

let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
let currentFilter = 'all';
let toastTimer = null;

function saveTasks(){
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function showToast(msg){
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function updateTaskCount(){
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  taskCountEl.textContent = `${total} task${total!==1? 's' : ''} • ${done} completed`;
}

function renderTasks(){
  tasksList.innerHTML = '';
  const filtered = tasks.filter(t => currentFilter === 'all' ? true : (currentFilter === 'completed' ? t.completed : true));
  if(filtered.length === 0){
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No tasks found';
    tasksList.appendChild(li);
    updateTaskCount();
    return;
  }

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');

    const left = document.createElement('div');
    left.className = 'task-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
      showToast(task.completed ? 'Marked complete' : 'Marked active');
    });

    const name = document.createElement('div');
    name.className = 'task-name';
    name.textContent = task.name;

    const badge = document.createElement('div');
    badge.className = 'priority-badge ' + (task.priority === 'Low' ? 'priority-low' : task.priority === 'Medium' ? 'priority-medium' : 'priority-high');
    badge.textContent = task.priority;

    left.appendChild(checkbox);
    left.appendChild(name);
    left.appendChild(badge);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.addEventListener('click', () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveTasks();
      renderTasks();
      showToast('Task deleted');
    });

    const complete = document.createElement('button');
    complete.textContent = task.completed ? 'Uncomplete' : 'Complete';
    complete.addEventListener('click', () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
      showToast(task.completed ? 'Task completed' : 'Task uncompleted');
    });

    actions.appendChild(complete);
    actions.appendChild(del);

    li.appendChild(left);
    li.appendChild(actions);
    tasksList.appendChild(li);
  });
  updateTaskCount();
}

addTaskBtn.addEventListener('click', () => {
  const name = taskNameInput.value.trim();
  const priority = taskPrioritySelect.value;
  if(!name) return showToast('Please enter a task name');
  const newTask = { id: Date.now().toString(), name, priority, completed: false };
  tasks.unshift(newTask);
  saveTasks();
  taskNameInput.value = '';
  renderTasks();
  showToast('Task added');
});

// Enter key submits
taskNameInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter') addTaskBtn.click();
});

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

renderTasks();
