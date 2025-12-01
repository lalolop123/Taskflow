/**
 * kanban.js - Lógica del tablero Kanban con drag & drop
 */

const API_URL = 'http://localhost:3003/api';
let allTasks = [];

// Inicializar
document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  await loadUserInfo();
  await loadProjects();
  await loadKanbanTasks();

  // Event listener para logout
  document.getElementById('logout-btn').addEventListener('click', logout);
});

/**
 * Cargar información del usuario
 */
async function loadUserInfo() {
  try {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (res.ok) {
      const data = await res.json();
      const user = data.user;
      document.getElementById('user-name').textContent = `${user.first_name} ${user.last_name}`;
      document.getElementById('user-email').textContent = user.email;
    }
  } catch (error) {
    console.error('Error al cargar usuario:', error);
  }
}

/**
 * Cargar proyectos para el filtro
 */
async function loadProjects() {
  try {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/projects`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (res.ok) {
      const projects = await res.json();
      const select = document.getElementById('filter-project');
      select.innerHTML = '<option value="">Todos los proyectos</option>';

      projects.forEach(p => {
        const option = document.createElement('option');
        option.value = p.project_id;
        option.textContent = p.project_name;
        select.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Error al cargar proyectos:', error);
  }
}

/**
 * Cargar tareas en el tablero Kanban
 */
async function loadKanbanTasks() {
  try {
    const token = localStorage.getItem('token');
    const projectFilter = document.getElementById('filter-project').value;

    let url = `${API_URL}/tasks`;
    if (projectFilter) {
      url += `?project_id=${projectFilter}`;
    }

    const res = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      if (res.status === 401) {
        logout();
        return;
      }
      throw new Error('Error al cargar tareas');
    }

    allTasks = await res.json();
    renderKanban();

  } catch (error) {
    console.error('Error al cargar tareas:', error);
    showNotification('Error al cargar tareas', 'error');
  }
}

/**
 * Renderizar el tablero Kanban
 */
function renderKanban() {
  // Limpiar columnas
  document.getElementById('column-todo').innerHTML = '';
  document.getElementById('column-progress').innerHTML = '';
  document.getElementById('column-done').innerHTML = '';

  // Contadores
  let todoCount = 0, progressCount = 0, doneCount = 0;

  // Agrupar tareas por estado
  allTasks.forEach(task => {
    const card = createTaskCard(task);

    if (task.status === 'To Do') {
      document.getElementById('column-todo').appendChild(card);
      todoCount++;
    } else if (task.status === 'In Progress') {
      document.getElementById('column-progress').appendChild(card);
      progressCount++;
    } else if (task.status === 'Done') {
      document.getElementById('column-done').appendChild(card);
      doneCount++;
    }
  });

  // Actualizar contadores
  document.getElementById('count-todo').textContent = todoCount;
  document.getElementById('count-progress').textContent = progressCount;
  document.getElementById('count-done').textContent = doneCount;

  // Mensaje si no hay tareas
  if (allTasks.length === 0) {
    document.getElementById('column-todo').innerHTML =
      '<p class="no-tasks">No hay tareas. <a href="tasks.html">Crear una nueva tarea</a></p>';
  }
}

/**
 * Crear tarjeta de tarea
 */
function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = 'kanban-task-card';
  card.draggable = true;
  card.dataset.taskId = task.task_id;

  // Event listeners para drag & drop
  card.addEventListener('dragstart', dragStart);
  card.addEventListener('dragend', dragEnd);

  const priorityClass = `priority-${task.priority.toLowerCase()}`;

  card.innerHTML = `
    <div class="task-title">${escapeHtml(task.task_title)}</div>
    <div class="task-project">📁 ${task.project ? escapeHtml(task.project.project_name) : 'Sin proyecto'}</div>
    <div class="task-meta">
      <span class="priority-badge ${priorityClass}">${task.priority}</span>
      ${task.due_date ? `<span class="due-date">📅 ${formatDate(task.due_date)}</span>` : ''}
    </div>
  `;

  return card;
}

/**
 * Drag and Drop - Inicio del arrastre
 */
function dragStart(e) {
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', e.target.dataset.taskId);
  e.target.classList.add('dragging');

  // Agregar feedback visual a las columnas
  setTimeout(() => {
    document.querySelectorAll('.column-content').forEach(col => {
      col.classList.add('drag-active');
    });
  }, 0);
}

/**
 * Drag and Drop - Fin del arrastre
 */
function dragEnd(e) {
  e.target.classList.remove('dragging');

  // Remover feedback visual
  document.querySelectorAll('.column-content').forEach(col => {
    col.classList.remove('drag-active');
    col.classList.remove('drag-over');
  });
}

/**
 * Drag and Drop - Permitir soltar
 */
function allowDrop(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
}

/**
 * Drag and Drop - Entrar a zona de drop
 */
function dragEnter(e) {
  e.preventDefault();
  const column = e.target.closest('.column-content');
  if (column) {
    column.classList.add('drag-over');
  }
}

/**
 * Drag and Drop - Salir de zona de drop
 */
function dragLeave(e) {
  const column = e.target.closest('.column-content');
  if (column && !column.contains(e.relatedTarget)) {
    column.classList.remove('drag-over');
  }
}

/**
 * Drag and Drop - Soltar tarea
 */
async function drop(e) {
  e.preventDefault();

  const taskId = e.dataTransfer.getData('text/plain');
  const column = e.target.closest('.column-content');

  if (!column) return;

  const newStatus = column.closest('.kanban-column').dataset.status;

  // Remover feedback visual
  column.classList.remove('drag-over');

  // Encontrar la tarea
  const task = allTasks.find(t => t.task_id == taskId);

  if (!task) return;

  // Solo actualizar si el estado cambió
  if (task.status === newStatus) {
    return;
  }

  // Actualizar en el backend
  await updateTaskStatus(taskId, newStatus, task);
}

/**
 * Actualizar estado de tarea en el backend
 */
async function updateTaskStatus(taskId, newStatus, task) {
  try {
    const token = localStorage.getItem('token');

    // Preparar datos - mantener todos los campos actuales excepto status
    const taskData = {
      task_title: task.task_title,
      description: task.description,
      project_id: task.project_id,
      priority: task.priority,
      status: newStatus,
      due_date: task.due_date || null,
      assigned_to: task.assigned_to || null
    };

    const res = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(taskData)
    });

    if (res.ok) {
      // Recargar tablero
      await loadKanbanTasks();

      // Mostrar notificación de éxito
      const statusTranslation = {
        'To Do': 'Por Hacer',
        'In Progress': 'En Progreso',
        'Done': 'Completado'
      };
      showNotification(`Tarea movida a: ${statusTranslation[newStatus]}`);
    } else {
      throw new Error('Error al actualizar tarea');
    }
  } catch (error) {
    console.error('Error al actualizar tarea:', error);
    showNotification('Error al actualizar tarea', 'error');

    // Recargar para revertir cambio visual
    await loadKanbanTasks();
  }
}

/**
 * Mostrar notificación
 */
function showNotification(message, type = 'success') {
  // Remover notificación anterior si existe
  const existing = document.querySelector('.notification');
  if (existing) {
    existing.remove();
  }

  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);

  // Mostrar con animación
  setTimeout(() => {
    notification.classList.add('show');
  }, 100);

  // Ocultar después de 3 segundos
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

/**
 * Formatear fecha
 */
function formatDate(dateString) {
  if (!dateString) return 'Sin fecha';
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Escapar HTML para prevenir XSS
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
