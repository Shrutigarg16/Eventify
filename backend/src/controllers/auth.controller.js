
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDatabase, saveDatabase } = require('../config/database');

const allowedEmailDomains = [
  'gmail.com',
  'yahoo.com',
  'yahoo.in',
  'outlook.com',
  'outlook.in',
  'hotmail.com',
  'hotmail.co.uk'
];


function isAllowedEmail(email) {
  const parts = email.toLowerCase().trim().split('@');

  return parts.length === 2 &&
    /^[^\s@]+$/.test(parts[0]) &&
    allowedEmailDomains.includes(parts[1]);
}
function register(req, res) {
  try {
    const { name, email, password } = req.body;
    

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!isAllowedEmail(email)) {
  return res.status(400).json({
    message: 'Please use a Gmail, Yahoo, Outlook, or Hotmail email address.'
  });
}

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const db = getDatabase();
    const existingUser = db.exec(
      'SELECT id FROM users WHERE email = ?',
      [email.toLowerCase()]
    );

    if (existingUser.length > 0 && existingUser[0].values.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    db.run(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email.toLowerCase(), hashedPassword]
    );

    saveDatabase();

    return res.status(201).json({ message: 'Registration successful' });
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed' });
  }
}

function login(req, res) {
  try {
    const { email, password } = req.body;
    const db = getDatabase();

    const result = db.exec(
      'SELECT * FROM users WHERE email = ?',
      [email.toLowerCase()]
    );

    if (!result.length || !result[0].values.length) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = Object.fromEntries(
      result[0].columns.map((column, index) => [
        column,
        result[0].values[0][index]
      ])
    );

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'eventify-development-secret',
      { expiresIn: '1d' }
    );

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed' });
  }
}

module.exports = { register, login };
