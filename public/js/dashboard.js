// dashboard.js

let tasks = [];
let currentUsername = '';

document.addEventListener('DOMContentLoaded', async () => {
    await checkAuth();
    await fetchTasks();
    
    document.getElementById('logout-btn').addEventListener('click', logout);
    document.getElementById('task-form').addEventListener('submit', addTask);
    
    // Modal events
    document.querySelector('.close-btn').addEventListener('click', closeModal);
    document.getElementById('edit-task-form').addEventListener('submit', updateTask);
    window.onclick = function(event) {
        const modal = document.getElementById('edit-modal');
        if (event.target === modal) {
            closeModal();
        }
    }
});

async function checkAuth() {
    try {
        const res = await fetch('/api/auth/status');
        const data = await res.json();
        if (!data.authenticated) {
            window.location.href = '/';
        } else {
            currentUsername = data.username;
            document.getElementById('user-greeting').textContent = `Welcome, ${currentUsername}!`;
        }
    } catch (error) {
        window.location.href = '/';
    }
}

async function logout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        window.location.href = '/';
    } catch (error) {
        console.error('Logout error', error);
    }
}

async function fetchTasks() {
    try {
        const res = await fetch('/api/tasks');
        const data = await res.json();
        if (res.ok) {
            tasks = data.tasks;
            renderTasks();
            updateStats();
        }
    } catch (error) {
        console.error('Error fetching tasks', error);
    }
}

function renderTasks() {
    const container = document.getElementById('tasks-container');
    container.innerHTML = '';
    
    if (tasks.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:var(--text-muted);">No tasks found. Add one above!</p>';
        return;
    }

    tasks.forEach(task => {
        const item = document.createElement('div');
        item.className = `task-item ${task.status}`;
        
        // Format date
        let formattedDate = 'No deadline';
        if (task.deadline) {
            const dateObj = new Date(task.deadline);
            formattedDate = dateObj.toLocaleDateString();
        }

        item.innerHTML = `
            <div class="task-content">
                <div class="task-title">${task.title}</div>
                <div class="task-desc">${task.description || ''}</div>
                <div class="task-meta">
                    <span>📅 ${formattedDate}</span>
                    <span class="task-status ${task.status}">${task.status}</span>
                </div>
            </div>
            <div class="task-actions">
                ${task.status === 'pending' ? 
                    `<button class="btn-icon" onclick="markComplete(${task.id})" title="Mark Complete">✅</button>` : 
                    `<button class="btn-icon" onclick="markPending(${task.id})" title="Mark Pending">⏳</button>`
                }
                <button class="btn-icon" onclick="openEditModal(${task.id})" title="Edit Task">✏️</button>
                <button class="btn-icon" onclick="deleteTask(${task.id})" title="Delete Task">🗑️</button>
            </div>
        `;
        container.appendChild(item);
    });
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = total - completed;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-completed').textContent = completed;
    document.getElementById('stat-pending').textContent = pending;
}

async function addTask(e) {
    e.preventDefault();
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-desc').value;
    const deadline = document.getElementById('task-deadline').value;

    try {
        const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, description, deadline })
        });
        
        if (res.ok) {
            document.getElementById('task-form').reset();
            await fetchTasks();
        } else {
            alert('Failed to add task');
        }
    } catch (error) {
        console.error('Error adding task', error);
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        if (res.ok) {
            await fetchTasks();
        } else {
            alert('Failed to delete task');
        }
    } catch (error) {
        console.error('Error deleting task', error);
    }
}

async function updateTaskStatus(id, newStatus) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    try {
        const res = await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...task, status: newStatus })
        });
        
        if (res.ok) {
            await fetchTasks();
        }
    } catch (error) {
        console.error('Error updating task status', error);
    }
}

function markComplete(id) { updateTaskStatus(id, 'completed'); }
function markPending(id) { updateTaskStatus(id, 'pending'); }

// Edit Modal Logic
function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    document.getElementById('edit-task-id').value = task.id;
    document.getElementById('edit-task-title').value = task.title;
    document.getElementById('edit-task-desc').value = task.description;
    document.getElementById('edit-task-deadline').value = task.deadline || '';
    document.getElementById('edit-task-status').value = task.status;
    
    document.getElementById('edit-modal').style.display = 'block';
}

function closeModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

async function updateTask(e) {
    e.preventDefault();
    const id = document.getElementById('edit-task-id').value;
    const title = document.getElementById('edit-task-title').value;
    const description = document.getElementById('edit-task-desc').value;
    const deadline = document.getElementById('edit-task-deadline').value;
    const status = document.getElementById('edit-task-status').value;

    try {
        const res = await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, description, deadline, status })
        });
        
        if (res.ok) {
            closeModal();
            await fetchTasks();
        } else {
            alert('Failed to update task');
        }
    } catch (error) {
        console.error('Error updating task', error);
    }
}
