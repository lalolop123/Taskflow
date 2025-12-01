/**
 * dashboard.js - Lógica del dashboard principal
 */

const API_URL = 'http://localhost:3003/api';
let chartInstance = null;

// Verificar autenticación al cargar
document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  displayUserInfo();
  await loadDashboardData();
});

/**
 * Verificar autenticación
 */
async function checkAuth() {
  const token = localStorage.getItem('token');

  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  // Verificar token con el servidor
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Token inválido');
    }

    const data = await response.json();
    localStorage.setItem('user', JSON.stringify(data.user));

  } catch (error) {
    console.error('Error de autenticación:', error);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
  }
}

/**
 * Mostrar información del usuario
 */
function displayUserInfo() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    const userNameElement = document.getElementById('user-name');
    if (userNameElement) {
      userNameElement.textContent = `${user.first_name} ${user.last_name}`;
    }

    const userEmailElement = document.getElementById('user-email');
    if (userEmailElement) {
      userEmailElement.textContent = user.email;
    }
  }
}

/**
 * Cargar todos los datos del dashboard
 */
async function loadDashboardData() {
  showLoading();

  try {
    await Promise.all([
      loadStats(),
      loadRecentProjects(),
      loadPendingTasks()
    ]);
  } catch (error) {
    console.error('Error al cargar datos del dashboard:', error);
    showToast('Error al cargar los datos del dashboard', 'error');
  } finally {
    hideLoading();
  }
}

/**
 * Cargar estadísticas
 */
async function loadStats() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/stats/dashboard`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al obtener estadísticas');
    }

    const stats = await response.json();
    displayStats(stats);
    initChart(stats);

  } catch (error) {
    console.error('Error al cargar estadísticas:', error);
  }
}

/**
 * Mostrar estadísticas en las cards
 */
function displayStats(stats) {
  // Total proyectos
  const totalProjectsEl = document.getElementById('stat-total-projects');
  if (totalProjectsEl) {
    totalProjectsEl.textContent = stats.projects.total;
  }

  // Proyectos activos
  const activeProjectsEl = document.getElementById('stat-active-projects');
  if (activeProjectsEl) {
    activeProjectsEl.textContent = stats.projects.active;
  }

  // Total tareas
  const totalTasksEl = document.getElementById('stat-total-tasks');
  if (totalTasksEl) {
    totalTasksEl.textContent = stats.tasks.total;
  }

  // Tareas completadas
  const completedTasksEl = document.getElementById('stat-completed-tasks');
  if (completedTasksEl) {
    completedTasksEl.textContent = stats.tasks.done;
  }
}

/**
 * Inicializar gráfica de proyectos
 */
function initChart(stats) {
  const ctx = document.getElementById('projectsChart');
  if (!ctx) return;

  // Destruir gráfica anterior si existe
  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Activos', 'Completados', 'En Espera'],
      datasets: [{
        data: [
          stats.projects.active,
          stats.projects.completed,
          stats.projects.onHold
        ],
        backgroundColor: [
          '#2196F3',
          '#4CAF50',
          '#9E9E9E'
        ],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 20,
            font: {
              size: 13
            }
          }
        },
        title: {
          display: true,
          text: 'Proyectos por Estado',
          font: {
            size: 16,
            weight: 'bold'
          },
          padding: {
            bottom: 20
          }
        }
      }
    }
  });
}

/**
 * Cargar proyectos recientes
 */
async function loadRecentProjects() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/projects?limit=5`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al obtener proyectos');
    }

    const projects = await response.json();
    displayProjects(projects);

  } catch (error) {
    console.error('Error al cargar proyectos:', error);
  }
}

/**
 * Mostrar proyectos en la interfaz
 */
function displayProjects(projects) {
  const container = document.getElementById('projects-list');
  if (!container) return;

  if (projects.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No tienes proyectos aún</p>
        <button class="btn-primary" onclick="window.location.href='projects.html'">
          Crear primer proyecto
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = projects.map(project => `
    <div class="project-card">
      <h3>${escapeHtml(project.project_name)}</h3>
      <p>${escapeHtml(project.description || 'Sin descripción')}</p>
      <div class="project-meta">
        <span class="project-status status-${project.status.toLowerCase().replace(' ', '')}">
          ${escapeHtml(project.status)}
        </span>
        <span class="project-date">
          ${project.start_date ? formatDate(project.start_date) : 'Sin fecha'}
        </span>
      </div>
    </div>
  `).join('');
}

/**
 * Cargar tareas pendientes
 */
async function loadPendingTasks() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/tasks`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al obtener tareas');
    }

    const allTasks = await response.json();

    // Filtrar tareas pendientes (To Do e In Progress)
    const pendingTasks = allTasks.filter(task =>
      task.status === 'To Do' || task.status === 'In Progress'
    ).slice(0, 10); // Mostrar solo las primeras 10

    displayTasks(pendingTasks);

  } catch (error) {
    console.error('Error al cargar tareas:', error);
  }
}

/**
 * Mostrar tareas en la interfaz
 */
function displayTasks(tasks) {
  const container = document.getElementById('tasks-list');
  if (!container) return;

  if (tasks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>No tienes tareas pendientes</p>
      </div>
    `;
    return;
  }

  container.innerHTML = tasks.map(task => `
    <div class="task-card priority-${task.priority.toLowerCase()}">
      <div class="task-info">
        <h4>${escapeHtml(task.task_title)}</h4>
        <p>${escapeHtml(task.description || 'Sin descripción')}</p>
      </div>
      <div class="task-meta">
        <span class="task-priority priority-${task.priority.toLowerCase()}">
          ${escapeHtml(task.priority)}
        </span>
        <span class="task-status status-${task.status.toLowerCase().replace(' ', '')}">
          ${escapeHtml(task.status)}
        </span>
      </div>
    </div>
  `).join('');
}

/**
 * Cerrar sesión
 */
function logout() {
  confirmDialog(
    '¿Estás seguro de que deseas cerrar sesión?',
    () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      showToast('Sesión cerrada correctamente', 'info');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 500);
    },
    {
      title: 'Cerrar Sesión',
      confirmText: 'Sí, cerrar sesión',
      cancelText: 'Cancelar',
      type: 'warning'
    }
  );
}

// Event listeners
document.getElementById('logout-btn')?.addEventListener('click', logout);
