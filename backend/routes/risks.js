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
  
  // Get risks for project
  router.get('/project/:projectId', authenticateToken, (req, res) => {
    const query = 'SELECT * FROM risks WHERE project_id = ? ORDER BY created_at';
    db.query(query, [req.params.projectId], (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(results);
    });
  });
  
  // Create new risk
  router.post('/project/:projectId', authenticateToken, (req, res) => {
    const { description, mitigation } = req.body;
    
    const query = 'INSERT INTO risks (project_id, description, mitigation) VALUES (?, ?, ?)';
    db.query(query, [req.params.projectId, description, mitigation], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      
      res.status(201).json({ 
        id: result.insertId,
        message: 'Risk created successfully' 
      });
    });
  });
  
  // Update risk
  router.put('/:id', authenticateToken, (req, res) => {
    const { description, mitigation } = req.body;
    
    const query = 'UPDATE risks SET description = ?, mitigation = ? WHERE id = ?';
    db.query(query, [description, mitigation, req.params.id], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Risk not found' });
      
      res.json({ message: 'Risk updated successfully' });
    });
  });
  
  // Delete risk
  router.delete('/:id', authenticateToken, (req, res) => {
    const query = 'DELETE FROM risks WHERE id = ?';
    db.query(query, [req.params.id], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Risk not found' });
      
      res.json({ message: 'Risk deleted successfully' });
    });
  });
  
  return router;
};
