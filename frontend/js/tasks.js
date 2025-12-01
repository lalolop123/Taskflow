/**
 * tasks.js - Lógica de gestión de tareas
 */

const API_URL = 'http://localhost:3003/api';
let allTasks = [];
let allProjects = [];

// Verificar autenticación al cargar
document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  await loadUserInfo();
  await loadProjects();
  await loadTasks();

  // Event listeners
  document.getElementById('create-task-form').addEventListener('submit', createTask);
  document.getElementById('edit-task-form').addEventListener('submit', updateTask);
  document.getElementById('logout-btn').addEventListener('click', logout);
});

/**
 * Cargar información del usuario
 */
async function loadUserInfo() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    document.getElementById('user-name').textContent = `${user.first_name} ${user.last_name}`;
    document.getElementById('user-email').textContent = user.email;
  }
}

/**
 * Cargar proyectos para los selects
 */
async function loadProjects() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/projects`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 401) {
        logout();
        return;
      }
      throw new Error('Error al cargar proyectos');
    }

    allProjects = await response.json();

    // Llenar select de crear tarea
    const taskProjectSelect = document.getElementById('task-project');
    taskProjectSelect.innerHTML = '<option value="">Seleccionar Proyecto</option>';
    allProjects.forEach(project => {
      const option = document.createElement('option');
      option.value = project.project_id;
      option.textContent = project.project_name;
      taskProjectSelect.appendChild(option);
    });

    // Llenar select de editar tarea
    const editProjectSelect = document.getElementById('edit-task-project');
    editProjectSelect.innerHTML = '<option value="">Seleccionar Proyecto</option>';
    allProjects.forEach(project => {
      const option = document.createElement('option');
      option.value = project.project_id;
      option.textContent = project.project_name;
      editProjectSelect.appendChild(option);
    });

    // Llenar select de filtros
    const filterProjectSelect = document.getElementById('filter-project');
    filterProjectSelect.innerHTML = '<option value="">Todos los proyectos</option>';
    allProjects.forEach(project => {
      const option = document.createElement('option');
      option.value = project.project_id;
      option.textContent = project.project_name;
      filterProjectSelect.appendChild(option);
    });

  } catch (error) {
    console.error('Error al cargar proyectos:', error);
    showMessage('Error al cargar proyectos', 'error');
  }
}

/**
 * Cargar todas las tareas
 */
async function loadTasks(filters = {}) {
  try {
    const token = localStorage.getItem('token');

    // Construir query params
    const params = new URLSearchParams();
    if (filters.project_id) params.append('project_id', filters.project_id);
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);

    const url = `${API_URL}/tasks${params.toString() ? '?' + params.toString() : ''}`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 401) {
        logout();
        return;
      }
      throw new Error('Error al cargar tareas');
    }

    allTasks = await response.json();
    renderTasks(allTasks);

  } catch (error) {
    console.error('Error al cargar tareas:', error);
    showMessage('Error al cargar tareas', 'error');
  }
}

/**
 * Renderizar tarjetas de tareas
 */
function renderTasks(tasks) {
  const container = document.getElementById('tasks-list');

  if (tasks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No tienes tareas. ¡Crea una nueva!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = tasks.map(task => `
    <div class="task-card priority-${task.priority.toLowerCase()}">
      <div class="task-header">
        <h3>${escapeHtml(task.task_title)}</h3>
        <div class="task-badges">
          <span class="task-priority priority-${task.priority.toLowerCase()}">${task.priority}</span>
          <span class="task-status status-${task.status.replace(' ', '-').toLowerCase()}">${task.status}</span>
        </div>
      </div>

      <p class="task-description">${escapeHtml(task.description || 'Sin descripción')}</p>

      <div class="task-meta">
        <span class="project-name">📁 ${task.project ? escapeHtml(task.project.project_name) : 'Sin proyecto'}</span>
        <span class="task-date">📅 ${task.due_date ? formatDate(task.due_date) : 'Sin fecha límite'}</span>
      </div>

      <div class="task-actions">
        <button class="btn-edit" onclick="editTask(${task.task_id})">Editar</button>
        <button class="btn-delete" onclick="deleteTask(${task.task_id})">Eliminar</button>
      </div>
    </div>
  `).join('');
}

/**
 * Aplicar filtros
 */
function applyFilters() {
  const filters = {
    project_id: document.getElementById('filter-project').value,
    status: document.getElementById('filter-status').value,
    priority: document.getElementById('filter-priority').value
  };

  // Eliminar filtros vacíos
  Object.keys(filters).forEach(key => {
    if (!filters[key]) delete filters[key];
  });

  loadTasks(filters);
}

/**
 * Limpiar filtros
 */
function clearFilters() {
  document.getElementById('filter-project').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-priority').value = '';
  loadTasks();
}

/**
 * Crear tarea
 */
async function createTask(e) {
  e.preventDefault();

  try {
    const token = localStorage.getItem('token');

    const taskData = {
      project_id: parseInt(document.getElementById('task-project').value),
      task_title: document.getElementById('task-title').value.trim(),
      description: document.getElementById('task-description').value.trim(),
      priority: document.getElementById('task-priority').value,
      status: document.getElementById('task-status').value,
      due_date: document.getElementById('task-due-date').value || null
    };

    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(taskData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Error al crear tarea');
    }

    showMessage('Tarea creada correctamente', 'success');

    // Limpiar formulario
    document.getElementById('create-task-form').reset();

    // Recargar lista
    await loadTasks();

  } catch (error) {
    console.error('Error al crear tarea:', error);
    showMessage(error.message, 'error');
  }
}

/**
 * Editar tarea
 */
function editTask(taskId) {
  const task = allTasks.find(t => t.task_id === taskId);
  if (!task) return;

  // Llenar formulario de edición
  document.getElementById('edit-task-id').value = task.task_id;
  document.getElementById('edit-task-title').value = task.task_title;
  document.getElementById('edit-task-description').value = task.description || '';
  document.getElementById('edit-task-project').value = task.project_id || '';
  document.getElementById('edit-task-priority').value = task.priority;
  document.getElementById('edit-task-status').value = task.status;
  document.getElementById('edit-task-due-date').value = task.due_date || '';

  // Mostrar modal
  document.getElementById('edit-modal').style.display = 'flex';
}

/**
 * Cerrar modal
 */
function closeEditModal() {
  document.getElementById('edit-modal').style.display = 'none';
  document.getElementById('edit-task-form').reset();
}

/**
 * Actualizar tarea
 */
async function updateTask(e) {
  e.preventDefault();

  try {
    const token = localStorage.getItem('token');
    const taskId = document.getElementById('edit-task-id').value;

    const taskData = {
      task_title: document.getElementById('edit-task-title').value.trim(),
      description: document.getElementById('edit-task-description').value.trim(),
      project_id: parseInt(document.getElementById('edit-task-project').value),
      priority: document.getElementById('edit-task-priority').value,
      status: document.getElementById('edit-task-status').value,
      due_date: document.getElementById('edit-task-due-date').value || null
    };

    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(taskData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Error al actualizar tarea');
    }

    showMessage('Tarea actualizada correctamente', 'success');
    closeEditModal();
    await loadTasks();

  } catch (error) {
    console.error('Error al actualizar tarea:', error);
    showMessage(error.message, 'error');
  }
}

/**
 * Eliminar tarea
 */
async function deleteTask(taskId) {
  if (!confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
    return;
  }

  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Error al eliminar tarea');
    }

    showMessage('Tarea eliminada correctamente', 'success');
    await loadTasks();

  } catch (error) {
    console.error('Error al eliminar tarea:', error);
    showMessage(error.message, 'error');
  }
}

/**
 * Mostrar mensaje
 */
function showMessage(text, type) {
  const messageDiv = document.getElementById('message');
  messageDiv.textContent = text;
  messageDiv.className = `message ${type}`;
  messageDiv.style.display = 'block';

  setTimeout(() => {
    messageDiv.style.display = 'none';
  }, 5000);
}

/**
 * Formatear fecha
 */
function formatDate(dateString) {
  if (!dateString) return 'Sin fecha';
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Escapar HTML
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Cerrar sesión
 */
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}
