const express = require('express');

module.exports = (db) => {
  const router = express.Router();
  
  // Middleware to verify JWT token
  const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.status(401).json({ error: 'Access token required' });
    
    const jwt = require('jsonwebtoken');
    jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret', (err, user) => {
      if (err) return res.status(403).json({ error: 'Invalid token' });
      req.user = user;
      next();
    });
  };
  
  // Get evaluations for project
  router.get('/project/:projectId', authenticateToken, (req, res) => {
    const query = `
      SELECT e.*, c.description as criteria_name, a.name as alternative_name 
      FROM evaluations e 
      JOIN criteria c ON e.criteria_id = c.id 
      JOIN alternatives a ON e.alternative_id = a.id 
      WHERE e.project_id = ?
    `;
    db.query(query, [req.params.projectId], (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(results);
    });
  });
  
  // Create or update evaluation score
  router.post('/project/:projectId', authenticateToken, (req, res) => {
    const { criteria_id, alternative_id, score } = req.body;
    
    const query = `
      INSERT INTO evaluations (project_id, criteria_id, alternative_id, score) 
      VALUES (?, ?, ?, ?) 
      ON DUPLICATE KEY UPDATE score = ?
    `;
    
    db.query(query, [req.params.projectId, criteria_id, alternative_id, score, score], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      
      res.status(201).json({ 
        message: 'Evaluation saved successfully' 
      });
    });
  });
  
  // Bulk update evaluations
  router.post('/project/:projectId/bulk', authenticateToken, (req, res) => {
    const { evaluations } = req.body;
    
    if (!evaluations || evaluations.length === 0) {
      return res.status(400).json({ error: 'No evaluations provided' });
    }
    
    const values = evaluations.map(e => [req.params.projectId, e.criteria_id, e.alternative_id, e.score, e.score]);
    
    const query = `
      INSERT INTO evaluations (project_id, criteria_id, alternative_id, score) 
      VALUES ? 
      ON DUPLICATE KEY UPDATE score = VALUES(score)
    `;
    
    db.query(query, [values], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      
      res.json({ message: 'Evaluations saved successfully' });
    });
  });
  
  return router;
};
