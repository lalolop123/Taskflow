const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const authMiddleware = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// GET /api/stats/dashboard - Obtener estadísticas del dashboard del usuario
router.get('/dashboard', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Contar proyectos del usuario por estado
    const totalProjects = await Project.count({
      where: { owner_id: userId }
    });

    const activeProjects = await Project.count({
      where: { owner_id: userId, status: 'Active' }
    });

    const completedProjects = await Project.count({
      where: { owner_id: userId, status: 'Completed' }
    });

    const onHoldProjects = await Project.count({
      where: { owner_id: userId, status: 'On Hold' }
    });

    // Obtener todos los proyectos del usuario para filtrar tareas
    const userProjects = await Project.findAll({
      where: { owner_id: userId },
      attributes: ['project_id']
    });

    const projectIds = userProjects.map(p => p.project_id);

    // Contar tareas del usuario (donde el usuario es dueño del proyecto O está asignado)
    const totalTasks = await Task.count({
      where: {
        [Op.or]: [
          { project_id: { [Op.in]: projectIds } },
          { assigned_to: userId },
          { created_by: userId }
        ]
      }
    });

    const toDoTasks = await Task.count({
      where: {
        status: 'To Do',
        [Op.or]: [
          { project_id: { [Op.in]: projectIds } },
          { assigned_to: userId },
          { created_by: userId }
        ]
      }
    });

    const inProgressTasks = await Task.count({
      where: {
        status: 'In Progress',
        [Op.or]: [
          { project_id: { [Op.in]: projectIds } },
          { assigned_to: userId },
          { created_by: userId }
        ]
      }
    });

    const doneTasks = await Task.count({
      where: {
        status: 'Done',
        [Op.or]: [
          { project_id: { [Op.in]: projectIds } },
          { assigned_to: userId },
          { created_by: userId }
        ]
      }
    });

    return res.status(200).json({
      projects: {
        total: totalProjects,
        active: activeProjects,
        completed: completedProjects,
        onHold: onHoldProjects
      },
      tasks: {
        total: totalTasks,
        toDo: toDoTasks,
        inProgress: inProgressTasks,
        done: doneTasks
      }
    });

  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return res.status(500).json({
      error: 'Error al obtener estadísticas del dashboard.'
    });
  }
});

module.exports = router;
