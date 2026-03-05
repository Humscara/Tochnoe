const API_BASE = 'http://localhost:7001/api';

let currentDate = new Date();
let selectedDate = new Date();
let tasks = [];
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
    initCalendar();
    loadTasks();
    setupEventListeners();
    updateSelectedDateDisplay();
});

function setupEventListeners() {
    document.getElementById('addTaskBtn').addEventListener('click', addTask);
    document.getElementById('taskTitle').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
}

function initCalendar() {
    renderCalendar();
}

function changeMonth(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    renderCalendar();
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
        'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    document.getElementById('currentMonthYear').textContent =
        `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    let startDay = new Date(firstDay);
    startDay.setDate(startDay.getDate() - (startDay.getDay() === 0 ? 6 : startDay.getDay() - 1));

    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 42; i++) {
        const day = new Date(startDay);
        day.setDate(startDay.getDate() + i);
        day.setHours(0, 0, 0, 0);

        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day.getDate();

        if (day.getMonth() !== month) {
            dayElement.classList.add('other-month');
        }

        if (day.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }

        if (day.toDateString() === selectedDate.toDateString()) {
            dayElement.classList.add('selected');
        }

        const dateStr = formatDate(day);
        if (tasks.some(t => t.date === dateStr)) {
            dayElement.classList.add('has-tasks');
        }

        dayElement.addEventListener('click', () => selectDate(day));

        calendarDays.appendChild(dayElement);
    }
}

function selectDate(date) {
    selectedDate = date;
    updateSelectedDateDisplay();
    renderCalendar();
    renderTasks();
}

function updateSelectedDateDisplay() {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = selectedDate.toLocaleDateString('ru', options);

    const weekday = selectedDate.toLocaleDateString('ru', { weekday: 'long' });
    document.getElementById('selectedDateDisplay').textContent =
        `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${formattedDate}`;

    document.getElementById('selectedDateLabel').textContent = formattedDate;
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function loadTasks() {
    try {
        const response = await fetch(`${API_BASE}/Tasks`);
        if (!response.ok) throw new Error('Ошибка загрузки задач');
        const data = await response.json();

        console.log('Загруженные задачи:', data); 

        tasks = data.map(task => ({
            id: task.id,
            title: task.title,
            date: task.date.split('T')[0],
            isCompleted: task.isCompleted,
            status: task.status
        }));

        console.log('Обработанные задачи:', tasks); 

        updateStats();
        renderCalendar();
        renderTasks();
    } catch (error) {
        console.error('Ошибка:', error);
        showNotification('Не удалось загрузить задачи', 'error');
    }
}

async function addTask() {
    const titleInput = document.getElementById('taskTitle');
    const title = titleInput.value.trim();

    if (!title) {
        showNotification('Введите название задачи', 'warning');
        return;
    }

    const taskDate = new Date(selectedDate);
    taskDate.setHours(12, 0, 0, 0);

    const newTask = {
        title: title,
        date: formatDate(taskDate),
        isCompleted: false,
        status: 'active'
    };

    try {
        const response = await fetch(`${API_BASE}/Tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask)
        });

        if (!response.ok) throw new Error('Ошибка создания задачи');

        const createdTask = await response.json();


        const task = {
            id: createdTask.id,
            title: createdTask.title,
            date: createdTask.date.split('T')[0],
            isCompleted: createdTask.isCompleted,
            status: createdTask.status
        };

        tasks.push(task);

        titleInput.value = '';
        updateStats();
        renderCalendar();
        renderTasks();

        showNotification('Задача успешно добавлена', 'success');
    } catch (error) {
        console.error('Ошибка:', error);
        showNotification('Не удалось создать задачу', 'error');
    }
}

async function updateTaskStatus(taskId, isCompleted) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    let status;
    if (isCompleted) {
        status = 'completed';
    } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const taskDate = new Date(task.date + 'T12:00:00');

        if (taskDate < today) {
            status = 'pending';
        } else {
            status = 'active';
        }
    }

    const updatedTask = {
        id: task.id,
        title: task.title,
        date: task.date,
        isCompleted: isCompleted,
        status: status
    };

    console.log('Отправляем на сервер:', updatedTask);

    try {
        const response = await fetch(`${API_BASE}/Tasks/${taskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedTask)
        });

        if (!response.ok) throw new Error('Ошибка обновления задачи');

        const result = await response.json();
        console.log('Ответ от сервера:', result);

        task.isCompleted = result.isCompleted;
        task.status = result.status;

        updateStats();
        renderTasks();
        renderCalendar();

        showNotification('Статус задачи обновлён', 'success');
    } catch (error) {
        console.error('Ошибка:', error);
        showNotification('Не удалось обновить задачу', 'error');
    }
}

async function deleteTask(taskId) {
    if (!confirm('Удалить задачу?')) return;

    try {
        const response = await fetch(`${API_BASE}/Tasks/${taskId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Ошибка удаления задачи');

        tasks = tasks.filter(t => t.id !== taskId);
        updateStats();
        renderTasks();
        renderCalendar();

        showNotification('Задача удалена', 'success');
    } catch (error) {
        console.error('Ошибка:', error);
        showNotification('Не удалось удалить задачу', 'error');
    }
}

function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.isCompleted === true).length;
    const activeTasks = tasks.filter(t => !t.isCompleted && t.status === 'active').length;
    const pendingTasks = tasks.filter(t => !t.isCompleted && t.status === 'pending').length;

    console.log('Статистика:', { totalTasks, completedTasks, activeTasks, pendingTasks });

    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('completedTasks').textContent = completedTasks;
    document.getElementById('activeTasks').textContent = activeTasks;
    document.getElementById('pendingTasks').textContent = pendingTasks;
}

function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    const emptyState = document.getElementById('emptyState');
    const tasksCount = document.getElementById('tasksCount');

    const dateStr = formatDate(selectedDate);

    console.log('Выбранная дата:', dateStr);
    console.log('Все задачи:', tasks);

    let filteredTasks = tasks.filter(task => {
        return task.date === dateStr;
    });

    console.log('Задачи на выбранную дату:', filteredTasks);

    //фильтр
    if (currentFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => {
            if (currentFilter === 'completed') return task.isCompleted === true;
            if (currentFilter === 'active') return !task.isCompleted && task.status === 'active';
            if (currentFilter === 'pending') return !task.isCompleted && task.status === 'pending';
            return true;
        });
    }

    console.log('Задачи после фильтра:', filteredTasks);

    const word = getTaskWord(filteredTasks.length);
    tasksCount.textContent = `${filteredTasks.length} ${word}`;

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    tasksList.innerHTML = '';

    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksList.appendChild(taskElement);
    });
}

function createTaskElement(task) {
    const template = document.getElementById('taskTemplate');
    const taskElement = template.content.cloneNode(true).querySelector('.task-item');

    taskElement.dataset.taskId = task.id;
    taskElement.classList.add(task.status || 'active');

    const checkbox = taskElement.querySelector('.task-checkbox');
    const checkboxId = `task-${task.id}`;
    checkbox.id = checkboxId;
    checkbox.checked = task.isCompleted;

    const label = taskElement.querySelector('.checkbox-label');
    label.setAttribute('for', checkboxId);

    const title = taskElement.querySelector('.task-title');
    title.textContent = task.title;

    const statusBadge = taskElement.querySelector('.task-status-badge');
    statusBadge.textContent = getStatusText(task.status, task.isCompleted);

    checkbox.addEventListener('change', (e) => {
        updateTaskStatus(task.id, e.target.checked);
    });

    const deleteBtn = taskElement.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    return taskElement;
}

function getStatusText(status, isCompleted) {
    if (isCompleted) return 'Выполнено';
    switch (status) {
        case 'pending': return 'Просрочено';
        case 'active': return 'Активно';
        default: return 'Активно';
    }
}

function getTaskWord(count) {
    if (count % 10 === 1 && count % 100 !== 11) return 'задача';
    if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return 'задачи';
    return 'задач';
}

function showNotification(message, type = 'info') {
    console.log(`[${type}] ${message}`);
    alert(message);
}

window.onerror = function (msg, url, line) {
    console.error('Ошибка:', msg, 'на строке', line);
    return false;
};

loadTasks();