const express = require("express");
const router = express.Router();
const Project = require("../models/Project");
const authMiddleware = require("../middleware/auth");

// Proteger todas las rutas con autenticación
router.use(authMiddleware);

// Obtener todos los proyectos del usuario autenticado
router.get("/", async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : null;

    const queryOptions = {
      where: { owner_id: req.user.user_id },
      order: [['created_at', 'DESC']]
    };

    if (limit) {
      queryOptions.limit = limit;
    }

    const projects = await Project.findAll(queryOptions);
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener un proyecto por ID (solo si pertenece al usuario)
router.get("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({
      where: {
        project_id: req.params.id,
        owner_id: req.user.user_id
      }
    });
    if (!project) {
      return res.status(404).json({ message: "Proyecto no encontrado" });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear nuevo proyecto (automáticamente asignado al usuario autenticado)
router.post("/", async (req, res) => {
  try {
    const { project_name, description, status, start_date, end_date } = req.body;
    const project = await Project.create({
      project_name,
      description,
      owner_id: req.user.user_id, // Usar el user_id del token
      status: status || 'Active',
      start_date,
      end_date
    });
    res.status(201).json({
      message: "Proyecto creado correctamente",
      project_id: project.project_id,
      project
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Actualizar proyecto (solo si pertenece al usuario)
router.put("/:id", async (req, res) => {
  try {
    const { project_name, description, status, start_date, end_date } = req.body;
    const project = await Project.findOne({
      where: {
        project_id: req.params.id,
        owner_id: req.user.user_id
      }
    });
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
    res.json({ message: "Proyecto actualizado correctamente", project });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminar proyecto (solo si pertenece al usuario)
router.delete("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({
      where: {
        project_id: req.params.id,
        owner_id: req.user.user_id
      }
    });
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
