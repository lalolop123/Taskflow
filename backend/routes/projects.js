const express = require("express");
const router = express.Router();
const Project = require("../models/Project");

// Obtener todos los proyectos
router.get("/", async (req, res) => {
  try {
    const projects = await Project.findAll();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener un proyecto por ID
router.get("/:id", async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Proyecto no encontrado" });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear nuevo proyecto
router.post("/", async (req, res) => {
  try {
    const { project_name, description, owner_id, status, start_date, end_date } = req.body;
    const project = await Project.create({
      project_name,
      description,
      owner_id,
      status: status || 'Active',
      start_date,
      end_date
    });
    res.status(201).json({
      message: "Proyecto creado correctamente",
      project_id: project.project_id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Actualizar proyecto
router.put("/:id", async (req, res) => {
  try {
    const { project_name, description, status, start_date, end_date } = req.body;
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Proyecto no encontrado" });
    }
    await project.update({
      project_name,
      description,
      status,
      start_date,
      end_date
    });
    res.json({ message: "Proyecto actualizado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar proyecto
router.delete("/:id", async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Proyecto no encontrado" });
    }
    await project.destroy();
    res.json({ message: "Proyecto eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
