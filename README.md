# TaskFlow v1 🚀

**TaskFlow** es una aplicación web de gestión de proyectos colaborativa construida con Node.js, Express, MySQL y Sequelize ORM.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)
![MySQL](https://img.shields.io/badge/mysql-8.0-orange.svg)

---

## 📋 Tabla de Contenidos

- [Características](#características)
- [Stack Tecnológico](#stack-tecnológico)
- [Instalación](#instalación)
- [Uso](#uso)
- [API Endpoints](#api-endpoints)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Roadmap](#roadmap)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

---

## ✨ Características

### Funcionalidades Implementadas (v1.0)

#### Backend
- ✅ **REST API completa** con Express.js
- ✅ **ORM Sequelize** para gestión de base de datos
- ✅ **CRUD completo** para:
  - Usuarios (Users)
  - Proyectos (Projects)
  - Tareas (Tasks)
- ✅ **Relaciones de base de datos** con claves foráneas
- ✅ **Validación y manejo de errores**
- ✅ **CORS habilitado** para consumo desde frontend

#### Frontend
- ✅ **Interfaz HTML5** moderna y responsiva
- ✅ **Consumo de API REST** con Fetch API
- ✅ **Formularios interactivos** para crear proyectos
- ✅ **Operaciones CRUD** desde la interfaz:
  - Crear proyectos
  - Listar proyectos existentes
  - Editar proyectos
  - Eliminar proyectos
- ✅ **Actualización dinámica** sin recargar página
- ✅ **Mensajes de éxito/error** en tiempo real

#### Base de Datos
- ✅ **MySQL** como motor de base de datos
- ✅ **3 tablas relacionales**:
  - `users` - Gestión de usuarios
  - `projects` - Gestión de proyectos
  - `tasks` - Gestión de tareas
- ✅ **Sincronización automática** con Sequelize

---

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** - Runtime de JavaScript
- **Express.js** v4.19.0 - Framework web
- **Sequelize** - ORM para MySQL
- **MySQL2** v3.10.0 - Driver de base de datos
- **CORS** v2.8.5 - Cross-Origin Resource Sharing
- **dotenv** v16.4.0 - Variables de entorno

### Frontend
- **HTML5** - Estructura
- **CSS3** - Estilos y diseño
- **Vanilla JavaScript** - Lógica del cliente
- **Fetch API** - Consumo de API REST

### Base de Datos
- **MySQL 8.0** - Sistema de gestión de base de datos

### Herramientas de Desarrollo
- **Nodemon** v3.1.0 - Auto-reload del servidor
- **npm** - Gestor de paquetes

---

## 📦 Instalación

### Prerrequisitos
- Node.js (v14 o superior)
- MySQL (v8.0 o superior)
- npm o yarn

### Pasos de instalación

1. **Clonar el repositorio**
```bash
git clone https://github.com/tuusuario/taskflow.git
cd taskflow
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar la base de datos**
```sql
CREATE DATABASE taskflow_db;
```

4. **Configurar credenciales**
Edita `backend/sequelize.js` con tus credenciales de MySQL:
```javascript
const sequelize = new Sequelize('taskflow_db', 'root', 'tu_password', {
  host: 'localhost',
  dialect: 'mysql'
});
```

5. **Sincronizar base de datos**
```bash
node backend/sync-database.js
```

6. **Iniciar el servidor**
```bash
npm run dev
```

El servidor estará corriendo en `http://localhost:4000`

7. **Abrir la aplicación**
Abre `frontend/index.html` en tu navegador

---

## 🚀 Uso

### Crear un usuario (requerido para proyectos)
```bash
curl -X POST http://localhost:4000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Juan",
    "last_name": "Pérez",
    "email": "juan@example.com",
    "password_hash": "password123"
  }'
```

### Crear un proyecto desde la interfaz
1. Abre `frontend/index.html` en tu navegador
2. Llena el formulario "Crear Nuevo Proyecto"
3. Haz clic en "Crear Proyecto"
4. El proyecto aparecerá en la lista automáticamente

### Editar un proyecto
1. Haz clic en el botón "Editar" de cualquier proyecto
2. Modifica los campos deseados
3. Haz clic en "Guardar Cambios"

### Eliminar un proyecto
1. Haz clic en el botón "Eliminar"
2. Confirma la acción

---

## 📡 API Endpoints

### Usuarios

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/users` | Obtener todos los usuarios |
| GET | `/api/users/:id` | Obtener un usuario por ID |
| POST | `/api/users` | Crear un nuevo usuario |
| PUT | `/api/users/:id` | Actualizar un usuario |
| DELETE | `/api/users/:id` | Eliminar un usuario |

### Proyectos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/projects` | Obtener todos los proyectos |
| GET | `/api/projects/:id` | Obtener un proyecto por ID |
| POST | `/api/projects` | Crear un nuevo proyecto |
| PUT | `/api/projects/:id` | Actualizar un proyecto |
| DELETE | `/api/projects/:id` | Eliminar un proyecto |

### Tareas

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/tasks` | Obtener todas las tareas |
| GET | `/api/tasks/:id` | Obtener una tarea por ID |
| GET | `/api/tasks/project/:projectId` | Obtener tareas de un proyecto |
| POST | `/api/tasks` | Crear una nueva tarea |
| PUT | `/api/tasks/:id` | Actualizar una tarea |
| DELETE | `/api/tasks/:id` | Eliminar una tarea |

### Ejemplo de petición (Crear Proyecto)

```bash
curl -X POST http://localhost:4000/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "project_name": "Mi Proyecto",
    "description": "Descripción del proyecto",
    "owner_id": 1,
    "status": "Active",
    "start_date": "2025-01-01",
    "end_date": "2025-12-31"
  }'
```

**Respuesta:**
```json
{
  "message": "Proyecto creado correctamente",
  "project_id": 1
}
```

---

## 📁 Estructura del Proyecto

```
Taskflow/
├── backend/                    # Backend application
│   ├── db.js                  # MySQL connection (legacy)
│   ├── sequelize.js           # Sequelize ORM configuration
│   ├── server.js              # Express server entry point
│   ├── sync-database.js       # Database sync script
│   ├── models/                # Sequelize models
│   │   ├── User.js            # User model
│   │   ├── Project.js         # Project model
│   │   ├── Task.js            # Task model
│   │   ├── users.sql          # User table schema (reference)
│   │   ├── projects.sql       # Project table schema (reference)
│   │   └── tasks.sql          # Task table schema (reference)
│   └── routes/                # API route handlers
│       ├── users.js           # User endpoints
│       ├── projects.js        # Project endpoints
│       └── tasks.js           # Task endpoints
│
├── frontend/                   # Frontend application
│   ├── index.html             # Main HTML page
│   ├── css/
│   │   └── style.css          # Stylesheet
│   └── js/
│       └── app.js             # Client-side JavaScript
│
├── node_modules/              # Dependencies
├── package.json               # Project metadata
├── package-lock.json          # Dependency lock file
└── README.md                  # This file
```

---

## 🗺️ Roadmap

### v1.5 (Próxima versión)
- [ ] **Gestión de tareas desde frontend**
  - Interfaz para crear/editar/eliminar tareas
  - Asignar tareas a proyectos
  - Cambiar estados de tareas (To Do, In Progress, Done)
- [ ] **Filtros y búsqueda**
  - Buscar proyectos por nombre
  - Filtrar por estado
  - Ordenar por fecha

### v2.0 (Mediano plazo)
- [ ] **Sistema de autenticación**
  - Login/Logout de usuarios
  - JWT tokens
  - Hash de contraseñas con bcrypt
  - Protección de rutas
- [ ] **Dashboard mejorado**
  - Estadísticas de proyectos
  - Gráficas de progreso
  - Panel de usuario
- [ ] **Notificaciones**
  - Alertas de tareas próximas a vencer
  - Notificaciones en tiempo real

### v3.0 (Largo plazo)
- [ ] **Colaboración en tiempo real**
  - WebSockets para actualizaciones en vivo
  - Chat entre miembros del equipo
  - Notificaciones push
- [ ] **Asignación de roles**
  - Admin, Manager, Developer, Viewer
  - Permisos granulares
- [ ] **Exportación de datos**
  - Exportar proyectos a PDF
  - Reportes en Excel
- [ ] **Aplicación móvil**
  - React Native app
  - Sincronización offline
- [ ] **Integraciones**
  - Slack, Discord
  - Google Calendar
  - GitHub integration

### Mejoras técnicas
- [ ] Migraciones de base de datos con Sequelize
- [ ] Tests unitarios y de integración (Jest)
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Documentación de API con Swagger
- [ ] Rate limiting y seguridad mejorada
- [ ] Logging y monitoreo (Winston, Morgan)

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

---

## 👨‍💻 Autor

**Tu Nombre**
- GitHub: [@tuusuario](https://github.com/tuusuario)
- Email: tu@email.com

---

## 🙏 Agradecimientos

- Universidad Tecmilenio - Curso de Diseño Web
- Anthropic Claude - Asistencia en desarrollo

---

**⭐ Si este proyecto te fue útil, considera darle una estrella en GitHub!**
