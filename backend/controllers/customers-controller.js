import db from '../db/database.js';

// GET
export const getCustomers = (req, res) => {
  db.all(`SELECT * FROM customers ORDER BY id ASC`, [], (err, rows) => {
    if (err) return res.status(500).json(err.message);
    res.json(rows);
  });
};

// POST
export const createCustomer = (req, res) => {
  const { name, phone, email } = req.body;

  // 🔴 VALIDACIÓN FUERTE
  if (!name || !phone || !email) {
    return res.status(400).json('Todos los campos son obligatorios');
  }

  if (!/^[0-9]+$/.test(phone)) {
    return res.status(400).json('Teléfono inválido');
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json('Email inválido');
  }

  db.run(
    `INSERT INTO customers (name, phone, email) VALUES (?, ?, ?)`,
    [name, phone, email],
    function (err) {
      if (err) return res.status(500).json(err.message);
      res.json({ id: this.lastID });
    }
  );
};

// PUT
export const updateCustomer = (req, res) => {
  const { id } = req.params;
  const { name, phone, email } = req.body;

  db.run(
    `UPDATE customers SET name=?, phone=?, email=? WHERE id=?`,
    [name, phone, email, id],
    function (err) {
      if (err) return res.status(500).json(err.message);
      res.json({ updated: this.changes });
    }
  );
};

// DELETE
export const deleteCustomer = (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM customers WHERE id=?`, [id], function (err) {
    if (err) return res.status(500).json(err.message);
    res.json({ deleted: this.changes });
  });
};
