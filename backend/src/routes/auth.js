const express = require('express');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../config/auth');
const router = express.Router();

// Simple hardcoded user for demo
const users = [
  {
    id: 1,
    username: 'admin',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' // password: password
  }
];

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = generateToken({ id: user.id, username: user.username });
  res.json({ token });
});

module.exports = router;