const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

// Obtener todas las tareas
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.findAll();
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

// Crear nueva tarea
router.post("/", async (req, res) => {
  try {
    const { project_id, task_title, description, assigned_to, created_by, priority, status, due_date } = req.body;
    const task = await Task.create({
      project_id,
      task_title,
      description,
      assigned_to,
      created_by,
      priority: priority || 'Medium',
      status: status || 'To Do',
      due_date
    });
    res.status(201).json({
      message: "Tarea creada correctamente",
      task_id: task.task_id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Actualizar tarea
router.put("/:id", async (req, res) => {
  try {
    const { task_title, description, assigned_to, priority, status, due_date } = req.body;
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Tarea no encontrada" });
    }
    await task.update({
      task_title,
      description,
      assigned_to,
      priority,
      status,
      due_date
    });
    res.json({ message: "Tarea actualizada correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar tarea
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Tarea no encontrada" });
    }
    await task.destroy();
    res.json({ message: "Tarea eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
