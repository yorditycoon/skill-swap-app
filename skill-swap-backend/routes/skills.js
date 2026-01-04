const express = require('express');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.id, s.user_id, s.skill_name, s.description, s.created_at, 
              u.name AS user_name, u.email AS user_email
       FROM skills s
       JOIN users u ON s.user_id = u.id
       ORDER BY s.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Get skills error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    let userId = null;
    const authHeader = req.headers['authorization'] || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const jwt = require('jsonwebtoken');
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'mysecretkey');
        userId = payload.id;
      } catch (e) {}
    }

    const { user_id, skill_name, description } = req.body;
    const resolvedUserId = userId || user_id;
    if (!resolvedUserId) return res.status(400).json({ error: 'user_id required' });
    if (!skill_name) return res.status(400).json({ error: 'skill_name is required' });

    const [result] = await pool.execute(
      'INSERT INTO skills (user_id, skill_name, description) VALUES (?, ?, ?)',
      [resolvedUserId, skill_name, description || null]
    );

    const insertedId = result.insertId;
    const [rows] = await pool.execute('SELECT * FROM skills WHERE id = ?', [insertedId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Add skill error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const skillId = req.params.id;
  const userId = req.user.id;

  try {
    const [rows] = await pool.execute('SELECT user_id FROM skills WHERE id = ?', [skillId]);
    if (!rows.length) return res.status(404).json({ error: 'Skill not found' });

    if (rows[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not allowed' });
    }

    await pool.execute('DELETE FROM skills WHERE id = ?', [skillId]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete skill error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
