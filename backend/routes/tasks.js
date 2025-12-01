const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const Project = require("../models/Project");
const authMiddleware = require("../middleware/auth");
const { Op } = require('sequelize');

// Proteger todas las rutas con autenticación
router.use(authMiddleware);

// Obtener todas las tareas del usuario autenticado
router.get("/", async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Obtener proyectos del usuario
    const userProjects = await Project.findAll({
      where: { owner_id: userId },
      attributes: ['project_id']
    });
    const projectIds = userProjects.map(p => p.project_id);

    // Aplicar filtros opcionales
    const whereClause = {
      [Op.or]: [
        { project_id: { [Op.in]: projectIds } },
        { assigned_to: userId },
        { created_by: userId }
      ]
    };

    // Filtrar por status si se proporciona
    if (req.query.status) {
      whereClause.status = req.query.status;
    }

    // Filtrar por priority si se proporciona
    if (req.query.priority) {
      whereClause.priority = req.query.priority;
    }

    // Filtrar por project_id si se proporciona
    if (req.query.project_id) {
      whereClause.project_id = parseInt(req.query.project_id);
    }

    const tasks = await Task.findAll({
      where: whereClause,
      include: [{
        model: Project,
        as: 'project',
        attributes: ['project_id', 'project_name', 'status']
      }],
      order: [['created_at', 'DESC']]
    });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener tareas por proyecto
router.get("/project/:projectId", async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { project_id: req.params.projectId }
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener una tarea por ID
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Tarea no encontrada" });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear nueva tarea (automáticamente asignada created_by al usuario autenticado)
router.post("/", async (req, res) => {
  try {
    const { project_id, task_title, description, assigned_to, priority, status, due_date } = req.body;

    // Verificar que el proyecto pertenece al usuario
    if (project_id) {
      const project = await Project.findOne({
        where: {
          project_id,
          owner_id: req.user.user_id
        }
      });
      if (!project) {
        return res.status(403).json({ message: "No tienes permiso para crear tareas en este proyecto" });
      }
    }

    const task = await Task.create({
      project_id,
      task_title,
      description,
      assigned_to,
      created_by: req.user.user_id, // Usar el user_id del token
      priority: priority || 'Medium',
      status: status || 'To Do',
      due_date
    });

    res.status(201).json({
      message: "Tarea creada correctamente",
      task_id: task.task_id,
      task
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Actualizar tarea (solo si pertenece al usuario)
router.put("/:id", async (req, res) => {
  try {
    const { task_title, description, assigned_to, priority, status, due_date, project_id } = req.body;
    const task = await Task.findOne({
      where: {
        task_id: req.params.id,
        created_by: req.user.user_id
      }
    });

    if (!task) {
      return res.status(404).json({ message: "Tarea no encontrada o no tienes permiso para modificarla" });
    }

    // Si se cambia el proyecto, verificar que pertenezca al usuario
    if (project_id && project_id !== task.project_id) {
      const project = await Project.findOne({
        where: {
          project_id,
          owner_id: req.user.user_id
        }
      });
      if (!project) {
        return res.status(403).json({ message: "No tienes permiso para asignar esta tarea a ese proyecto" });
      }
    }

    await task.update({
      task_title,
      description,
      assigned_to,
      priority,
      status,
      due_date,
      project_id: project_id || task.project_id
    });

    res.json({ message: "Tarea actualizada correctamente", task });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar tarea (solo si pertenece al usuario)
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({
      where: {
        task_id: req.params.id,
        created_by: req.user.user_id
      }
    });

    if (!task) {
      return res.status(404).json({ message: "Tarea no encontrada o no tienes permiso para eliminarla" });
    }

    await task.destroy();
    res.json({ message: "Tarea eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
