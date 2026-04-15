const express = require('express');
const jwt = require('jsonwebtoken');

module.exports = (db) => {
  const router = express.Router();
  
  // Middleware to verify JWT token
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
  
  // Get all projects for user
  router.get('/', authenticateToken, (req, res) => {
    const query = 'SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC';
    db.query(query, [req.user.id], (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(results);
    });
  });
  
  // Create new project
  router.post('/', authenticateToken, (req, res) => {
    const { project_name, issue_owner, decision_team, save_date, audience, overview, business_reqs } = req.body;
    
    const query = `INSERT INTO projects 
      (user_id, project_name, issue_owner, decision_team, save_date, audience, overview, business_reqs) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.query(query, [req.user.id, project_name, issue_owner, decision_team, save_date, audience, overview, business_reqs], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      
      res.status(201).json({ 
        id: result.insertId,
        message: 'Project created successfully' 
      });
    });
  });
  
  // Get specific project with all related data
  router.get('/:id', authenticateToken, (req, res) => {
    const projectId = req.params.id;
    
    // Verify ownership
    const ownershipQuery = 'SELECT * FROM projects WHERE id = ? AND user_id = ?';
    db.query(ownershipQuery, [projectId, req.user.id], (err, projectResults) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (projectResults.length === 0) return res.status(404).json({ error: 'Project not found' });
      
      const project = projectResults[0];
      
      // Get related data
      const meetingsQuery = 'SELECT * FROM meetings WHERE project_id = ?';
      const criteriaQuery = 'SELECT * FROM criteria WHERE project_id = ? ORDER BY created_at';
      const alternativesQuery = 'SELECT * FROM alternatives WHERE project_id = ? ORDER BY created_at';
      const evaluationsQuery = `
        SELECT e.*, c.description as criteria_name, a.name as alternative_name 
        FROM evaluations e 
        JOIN criteria c ON e.criteria_id = c.id 
        JOIN alternatives a ON e.alternative_id = a.id 
        WHERE e.project_id = ?
      `;
      const risksQuery = 'SELECT * FROM risks WHERE project_id = ? ORDER BY created_at';
      
      Promise.all([
        new Promise((resolve, reject) => db.query(meetingsQuery, [projectId], (err, results) => err ? reject(err) : resolve(results))),
        new Promise((resolve, reject) => db.query(criteriaQuery, [projectId], (err, results) => err ? reject(err) : resolve(results))),
        new Promise((resolve, reject) => db.query(alternativesQuery, [projectId], (err, results) => err ? reject(err) : resolve(results))),
        new Promise((resolve, reject) => db.query(evaluationsQuery, [projectId], (err, results) => err ? reject(err) : resolve(results))),
        new Promise((resolve, reject) => db.query(risksQuery, [projectId], (err, results) => err ? reject(err) : resolve(results)))
      ]).then(([meetings, criteria, alternatives, evaluations, risks]) => {
        res.json({
          ...project,
          meetings,
          criteria,
          alternatives,
          evaluations,
          risks
        });
      }).catch(err => {
        res.status(500).json({ error: 'Database error' });
      });
    });
  });
  
  // Update project
  router.put('/:id', authenticateToken, (req, res) => {
    const projectId = req.params.id;
    const { project_name, issue_owner, decision_team, save_date, audience, overview, business_reqs } = req.body;
    
    const query = `UPDATE projects SET 
      project_name = ?, issue_owner = ?, decision_team = ?, save_date = ?, 
      audience = ?, overview = ?, business_reqs = ? 
      WHERE id = ? AND user_id = ?`;
    
    db.query(query, [project_name, issue_owner, decision_team, save_date, audience, overview, business_reqs, projectId, req.user.id], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Project not found' });
      
      res.json({ message: 'Project updated successfully' });
    });
  });
  
  // Delete project
  router.delete('/:id', authenticateToken, (req, res) => {
    const projectId = req.params.id;
    
    const query = 'DELETE FROM projects WHERE id = ? AND user_id = ?';
    db.query(query, [projectId, req.user.id], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Project not found' });
      
      res.json({ message: 'Project deleted successfully' });
    });
  });
  
  return router;
};
