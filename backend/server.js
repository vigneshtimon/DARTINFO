require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Database connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'dar_app',
  multipleStatements: true
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database');
  
  // Initialize database schema
  initializeDatabase();
});

// Initialize database schema
function initializeDatabase() {
  const schema = `
    CREATE DATABASE IF NOT EXISTS dar_app;
    USE dar_app;
    
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS projects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      project_name VARCHAR(255) NOT NULL,
      issue_owner VARCHAR(100),
      decision_team TEXT,
      save_date DATE,
      audience TEXT,
      overview TEXT,
      business_reqs TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS meetings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      description TEXT,
      meeting_date DATE,
      location VARCHAR(255),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS criteria (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      description TEXT NOT NULL,
      rank INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS alternatives (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      name VARCHAR(255) NOT NULL,
      benefits TEXT,
      challenges TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
    
    CREATE TABLE IF NOT EXISTS evaluations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      criteria_id INT NOT NULL,
      alternative_id INT NOT NULL,
      score INT NOT NULL DEFAULT 0,
      weighted_score INT GENERATED ALWAYS AS (score * (SELECT rank FROM criteria WHERE id = criteria_id)) STORED,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY (criteria_id) REFERENCES criteria(id) ON DELETE CASCADE,
      FOREIGN KEY (alternative_id) REFERENCES alternatives(id) ON DELETE CASCADE,
      UNIQUE KEY unique_evaluation (criteria_id, alternative_id)
    );
    
    CREATE TABLE IF NOT EXISTS risks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      project_id INT NOT NULL,
      description TEXT NOT NULL,
      mitigation TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
  `;

  db.query(schema, (err) => {
    if (err) {
      console.error('Error initializing database:', err);
    } else {
      console.log('Database schema initialized successfully');
    }
  });
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'Access token required' });
  
  jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret', (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Routes
app.use('/api/auth', require('./routes/auth')(db, bcrypt, jwt));
app.use('/api/projects', require('./routes/projects')(db));
app.use('/api/criteria', require('./routes/criteria')(db));
app.use('/api/alternatives', require('./routes/alternatives')(db));
app.use('/api/evaluations', require('./routes/evaluations')(db));
app.use('/api/risks', require('./routes/risks')(db));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'DAR Backend is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
