const API_URL = 'http://localhost:4000/api';

// Cargar proyectos desde la API
async function cargarProyectos() {
  try {
    const res = await fetch(`${API_URL}/projects`);
    const data = await res.json();
    const container = document.getElementById("project-list");

    container.innerHTML = "";

    if (data.length === 0) {
      container.innerHTML = "<p>No hay proyectos. Crea uno usando el formulario arriba.</p>";
      return;
    }

    data.forEach(p => {
      const card = document.createElement("div");
      card.className = "project-card";
      card.innerHTML = `
        <h3>${p.project_name}</h3>
        <p><strong>Descripción:</strong> ${p.description || "Sin descripción"}</p>
        <p><strong>Estado:</strong> ${p.status}</p>
        <p><strong>Owner ID:</strong> ${p.owner_id || "N/A"}</p>
        <p><strong>Inicio:</strong> ${p.start_date || "N/A"} | <strong>Fin:</strong> ${p.end_date || "N/A"}</p>
        <p><strong>ID:</strong> ${p.project_id}</p>
        <div class="project-actions">
          <button class="edit-btn" onclick="editarProyecto(${p.project_id})">Editar</button>
          <button class="delete-btn" onclick="eliminarProyecto(${p.project_id})">Eliminar</button>
        </div>
      `;
      container.appendChild(card);
    });
  } catch (error) {
    console.error("Error al cargar proyectos:", error);
    document.getElementById("project-list").innerHTML =
      "<p style='color: red;'>Error al cargar proyectos. Verifica que el servidor esté corriendo.</p>";
  }
}

// Crear nuevo proyecto
document.getElementById("create-project-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const projectData = {
    project_name: document.getElementById("project-name").value,
    description: document.getElementById("project-description").value,
    owner_id: document.getElementById("project-owner").value || null,
    status: document.getElementById("project-status").value,
    start_date: document.getElementById("project-start").value || null,
    end_date: document.getElementById("project-end").value || null
  };

  try {
    const res = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projectData)
    });

    const result = await res.json();

    if (res.ok) {
      showMessage('create-message', 'success', `Proyecto creado exitosamente! ID: ${result.project_id}`);
      document.getElementById("create-project-form").reset();
      cargarProyectos();
    } else {
      showMessage('create-message', 'error', `Error: ${result.error || result.message}`);
    }
  } catch (error) {
    showMessage('create-message', 'error', `Error de conexión: ${error.message}`);
  }
});

// Editar proyecto
async function editarProyecto(id) {
  try {
    const res = await fetch(`${API_URL}/projects/${id}`);
    const proyecto = await res.json();

    document.getElementById("update-project-id").value = proyecto.project_id;
    document.getElementById("update-project-name").value = proyecto.project_name;
    document.getElementById("update-project-description").value = proyecto.description || '';
    document.getElementById("update-project-status").value = proyecto.status;
    document.getElementById("update-project-start").value = proyecto.start_date || '';
    document.getElementById("update-project-end").value = proyecto.end_date || '';

    document.getElementById("update-section").style.display = 'block';
    document.getElementById("update-section").scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    alert('Error al cargar proyecto: ' + error.message);
  }
}

// Actualizar proyecto
document.getElementById("update-project-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("update-project-id").value;
  const projectData = {
    project_name: document.getElementById("update-project-name").value,
    description: document.getElementById("update-project-description").value,
    status: document.getElementById("update-project-status").value,
    start_date: document.getElementById("update-project-start").value || null,
    end_date: document.getElementById("update-project-end").value || null
  };

  try {
    const res = await fetch(`${API_URL}/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projectData)
    });

    const result = await res.json();

    if (res.ok) {
      showMessage('update-message', 'success', 'Proyecto actualizado exitosamente!');
      setTimeout(() => {
        document.getElementById("update-section").style.display = 'none';
        document.getElementById("update-project-form").reset();
      }, 2000);
      cargarProyectos();
    } else {
      showMessage('update-message', 'error', `Error: ${result.error || result.message}`);
    }
  } catch (error) {
    showMessage('update-message', 'error', `Error de conexión: ${error.message}`);
  }
});

// Cancelar actualización
document.getElementById("cancel-update-btn").addEventListener("click", () => {
  document.getElementById("update-section").style.display = 'none';
  document.getElementById("update-project-form").reset();
});

// Eliminar proyecto
async function eliminarProyecto(id) {
  if (!confirm('¿Estás seguro de eliminar este proyecto?')) {
    return;
  }

  try {
    const res = await fetch(`${API_URL}/projects/${id}`, {
      method: 'DELETE'
    });

    const result = await res.json();

    if (res.ok) {
      alert('Proyecto eliminado exitosamente');
      cargarProyectos();
    } else {
      alert(`Error: ${result.error || result.message}`);
    }
  } catch (error) {
    alert(`Error de conexión: ${error.message}`);
  }
}

// Refrescar lista
document.getElementById("refresh-btn").addEventListener("click", cargarProyectos);

// Mostrar mensajes
function showMessage(elementId, type, message) {
  const element = document.getElementById(elementId);
  element.className = type;
  element.textContent = message;
  element.style.display = 'block';

  setTimeout(() => {
    element.style.display = 'none';
  }, 5000);
}

// Cargar proyectos al inicio
cargarProyectos();
