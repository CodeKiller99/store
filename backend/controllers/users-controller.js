import db from '../db/database.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const SECRET = 'secret_key'; // luego lo movemos a .env

// REGISTRO
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json('Campos obligatorios');
  }

  const hash = await bcrypt.hash(password, 10);

  db.run(
    `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
    [name, email, hash],
    function (err) {
      if (err) return res.status(500).json('Usuario ya existe');

      res.json({ id: this.lastID });
    },
  );
};

// LOGIN
export const login = (req, res) => {
  const { email, password } = req.body;

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (err) return res.status(500).json(err.message);
    if (!user) return res.status(400).json('Usuario no existe');

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) return res.status(400).json('Contraseña incorrecta');

    const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: '8h' });

    res.json({ token, user: { id: user.id, name: user.name } });
  });
};
