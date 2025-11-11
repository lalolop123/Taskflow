const sequelize = require('./sequelize');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');

// Función para sincronizar la base de datos
async function syncDatabase() {
  try {
    console.log('🔄 Sincronizando base de datos con Sequelize...');

    // Sincronizar modelos con la base de datos
    // alter: true actualiza las tablas si ya existen
    await sequelize.sync({ alter: true });

    console.log('✅ Base de datos sincronizada correctamente');
    console.log('📊 Tablas verificadas: users, projects, tasks');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error al sincronizar la base de datos:', error);
    process.exit(1);
  }
}

syncDatabase();
