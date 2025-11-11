CREATE TABLE tasks (
  task_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT,
  task_title VARCHAR(200) NOT NULL,
  description TEXT,
  assigned_to INT,
  created_by INT,
  priority VARCHAR(20) DEFAULT 'Medium',
  status VARCHAR(50) DEFAULT 'To Do',
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(project_id),
  FOREIGN KEY (assigned_to) REFERENCES users(user_id),
  FOREIGN KEY (created_by) REFERENCES users(user_id)
);
