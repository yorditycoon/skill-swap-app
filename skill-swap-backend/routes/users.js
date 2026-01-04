const express = require('express');
const pool = require('../config/db');

const router = express.Router();

router.get('/:id/skills', async (req, res) => {
  const userId = req.params.id;
  try {
    const [rows] = await pool.execute(
      `SELECT id, user_id, skill_name, description, created_at
       FROM skills
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error('Get user skills error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
