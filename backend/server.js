const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();
const db = require("./db");

// Inicializar asociaciones de modelos
const initializeAssociations = require("./models/associations");
initializeAssociations();

app.use(cors());
app.use(express.json());

// Servir archivos estáticos del frontend
const path = require("path");
app.use(express.static(path.join(__dirname, "../frontend")));

// Rutas de API
const authRoutes = require("./routes/auth");
const statsRoutes = require("./routes/stats");
const userRoutes = require("./routes/users");
const projectRoutes = require("./routes/projects");
const taskRoutes = require("./routes/tasks");

app.use("/api/auth", authRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Servidor corriendo en http://localhost:${PORT}`));
