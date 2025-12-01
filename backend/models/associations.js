const User = require('./User');
const Project = require('./Project');
const Task = require('./Task');

function initializeAssociations() {
  // Project belongs to User (owner)
  Project.belongsTo(User, {
    foreignKey: 'owner_id',
    as: 'owner'
  });

  // User has many Projects
  User.hasMany(Project, {
    foreignKey: 'owner_id',
    as: 'projects'
  });

  // Task belongs to Project
  Task.belongsTo(Project, {
    foreignKey: 'project_id',
    as: 'project'
  });

  // Project has many Tasks
  Project.hasMany(Task, {
    foreignKey: 'project_id',
    as: 'tasks'
  });

  // Task belongs to User (assigned_to)
  Task.belongsTo(User, {
    foreignKey: 'assigned_to',
    as: 'assignedUser'
  });

  // Task belongs to User (created_by)
  Task.belongsTo(User, {
    foreignKey: 'created_by',
    as: 'creator'
  });

  // User has many Tasks (assigned)
  User.hasMany(Task, {
    foreignKey: 'assigned_to',
    as: 'assignedTasks'
  });

  // User has many Tasks (created)
  User.hasMany(Task, {
    foreignKey: 'created_by',
    as: 'createdTasks'
  });

  console.log('✅ Asociaciones de modelos inicializadas');
}

module.exports = initializeAssociations;
