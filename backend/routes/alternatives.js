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
  
  // Get alternatives for project
  router.get('/project/:projectId', authenticateToken, (req, res) => {
    const query = 'SELECT * FROM alternatives WHERE project_id = ? ORDER BY created_at';
    db.query(query, [req.params.projectId], (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(results);
    });
  });
  
  // Create new alternative
  router.post('/project/:projectId', authenticateToken, (req, res) => {
    const { name, benefits, challenges } = req.body;
    
    const query = 'INSERT INTO alternatives (project_id, name, benefits, challenges) VALUES (?, ?, ?, ?)';
    db.query(query, [req.params.projectId, name, benefits, challenges], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      
      res.status(201).json({ 
        id: result.insertId,
        message: 'Alternative created successfully' 
      });
    });
  });
  
  // Update alternative
  router.put('/:id', authenticateToken, (req, res) => {
    const { name, benefits, challenges } = req.body;
    
    const query = 'UPDATE alternatives SET name = ?, benefits = ?, challenges = ? WHERE id = ?';
    db.query(query, [name, benefits, challenges, req.params.id], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Alternative not found' });
      
      res.json({ message: 'Alternative updated successfully' });
    });
  });
  
  // Delete alternative
  router.delete('/:id', authenticateToken, (req, res) => {
    const query = 'DELETE FROM alternatives WHERE id = ?';
    db.query(query, [req.params.id], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Alternative not found' });
      
      res.json({ message: 'Alternative deleted successfully' });
    });
  });
  
  return router;
};
