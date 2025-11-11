const { Sequelize } = require('sequelize');

// Configuración de Sequelize con MySQL
const sequelize = new Sequelize('taskflow_db', 'root', '1544gato', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false, // Desactiva el logging de SQL queries
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// Probar la conexión
sequelize.authenticate()
  .then(() => {
    console.log('✅ Conexión a la base de datos exitosa (Sequelize)');
  })
  .catch(err => {
    console.error('❌ Error al conectar con la base de datos:', err);
  });

module.exports = sequelize;
