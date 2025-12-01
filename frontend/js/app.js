/**
 * app.js - Lógica de gestión de proyectos
 */

const API_URL = 'http://localhost:3003/api';
let isEditing = false;
let editingProjectId = null;

// Cargar proyectos desde la API
async function cargarProyectos() {
  try {
    showLoading('Cargando proyectos...');

    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = 'login.html';
      return;
    }

    const res = await fetch(`${API_URL}/projects`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
        return;
      }
      throw new Error('Error al cargar proyectos');
    }

    const data = await res.json();
    const container = document.getElementById("projects-list");

    if (!container) return;

    if (data.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>No tienes proyectos. ¡Crea uno nuevo!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = data.map(p => `
      <div class="project-card">
        <h3>${escapeHtml(p.project_name)}</h3>
        <p>${escapeHtml(p.description || 'Sin descripción')}</p>
        <div class="project-meta">
          <span class="project-status status-${p.status.toLowerCase().replace(' ', '')}">
            ${escapeHtml(p.status)}
          </span>
          <span class="project-date">
            ${p.start_date ? formatDate(p.start_date) : 'Sin fecha'}
          </span>
        </div>
        <div class="project-actions">
          <button class="btn-edit" onclick="editarProyecto(${p.project_id})">Editar</button>
          <button class="btn-delete" onclick="eliminarProyecto(${p.project_id})">Eliminar</button>
        </div>
      </div>
    `).join('');

  } catch (error) {
    console.error("Error al cargar proyectos:", error);
    showToast('Error al cargar proyectos', 'error');
    const container = document.getElementById("projects-list");
    if (container) {
      container.innerHTML = createEmptyState(
        'Error al cargar proyectos. Verifica que el servidor esté corriendo.',
        'Reintentar',
        'javascript:location.reload()'
      );
    }
  } finally {
    hideLoading();
  }
}

// Crear o actualizar proyecto
const projectForm = document.getElementById("project-form");
if (projectForm) {
  projectForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = 'login.html';
      return;
    }

    const projectData = {
      project_name: document.getElementById("project-name").value.trim(),
      description: document.getElementById("project-description").value.trim(),
      status: document.getElementById("project-status").value,
      start_date: document.getElementById("project-start").value || null,
      end_date: document.getElementById("project-end").value || null
    };

    try {
      let res;
      if (isEditing && editingProjectId) {
        // Actualizar proyecto existente
        res = await fetch(`${API_URL}/projects/${editingProjectId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(projectData)
        });
      } else {
        // Crear nuevo proyecto
        res = await fetch(`${API_URL}/projects`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(projectData)
        });
      }

      const submitBtn = document.getElementById('submit-btn');
      setButtonLoading(submitBtn, true);

      const result = await res.json();

      if (res.ok) {
        showToast(
          isEditing ? 'Proyecto actualizado correctamente' : 'Proyecto creado correctamente',
          'success'
        );
        projectForm.reset();
        cancelEdit();
        await cargarProyectos();
      } else {
        showToast(`Error: ${result.error || result.message}`, 'error');
      }

      setButtonLoading(submitBtn, false);
    } catch (error) {
      showToast(`Error de conexión: ${error.message}`, 'error');
      setButtonLoading(document.getElementById('submit-btn'), false);
    }
  });
}

// Editar proyecto
async function editarProyecto(id) {
  try {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/projects/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!res.ok) {
      throw new Error('Error al cargar proyecto');
    }

    const proyecto = await res.json();

    // Llenar formulario
    document.getElementById("project-name").value = proyecto.project_name;
    document.getElementById("project-description").value = proyecto.description || '';
    document.getElementById("project-status").value = proyecto.status;
    document.getElementById("project-start").value = proyecto.start_date || '';
    document.getElementById("project-end").value = proyecto.end_date || '';

    // Cambiar a modo edición
    isEditing = true;
    editingProjectId = id;
    document.getElementById("form-title").textContent = 'Editar Proyecto';
    document.getElementById("submit-btn").textContent = 'Actualizar Proyecto';
    document.getElementById("cancel-btn").style.display = 'inline-block';

    // Scroll al formulario
    document.getElementById("project-form").scrollIntoView({ behavior: 'smooth' });

  } catch (error) {
    showToast('Error al cargar proyecto: ' + error.message, 'error');
  }
}

// Cancelar edición
function cancelEdit() {
  isEditing = false;
  editingProjectId = null;
  document.getElementById("form-title").textContent = 'Crear Nuevo Proyecto';
  document.getElementById("submit-btn").textContent = 'Crear Proyecto';
  document.getElementById("cancel-btn").style.display = 'none';
  document.getElementById("project-form").reset();
}

// Eliminar proyecto
async function eliminarProyecto(id) {
  confirmDialog(
    '¿Estás seguro de que deseas eliminar este proyecto? Esta acción no se puede deshacer.',
    async () => {
      try {
        showLoading('Eliminando proyecto...');

        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/projects/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const result = await res.json();

        if (res.ok) {
          showToast('Proyecto eliminado correctamente', 'success');
          await cargarProyectos();
        } else {
          showToast(`Error: ${result.error || result.message}`, 'error');
        }
      } catch (error) {
        showToast(`Error: ${error.message}`, 'error');
      } finally {
        hideLoading();
      }
    },
    {
      title: 'Eliminar Proyecto',
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger'
    }
  );
}

// Las funciones showMessage, formatDate y escapeHtml ahora están en ui.js
