import db from '../db/database.js';

// 🔹 Obtener todos
export const getProducts = (req, res) => {
  db.all('SELECT * FROM products WHERE stock > 0 ORDER BY id ASC', [], (err, rows) => {
    if (err) return res.status(500).json(err.message);
    res.json(rows);
  });
};

// 🔹 Crear producto
export const createProduct = (req, res) => {
  const { name, price, stock } = req.body;

  if (!name || price == null || stock == null) {
    return res.status(400).json('Datos incompletos');
  }

  db.run(
    'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)',
    [name, price, stock],
    function (err) {
      if (err) return res.status(500).json(err.message);
      res.json({ id: this.lastID });
    }
  );
};

export const updateProduct = (req, res) => {
  const { id } = req.params;
  const { name, price, stock } = req.body;

  db.run(
    `UPDATE products
     SET name = ?, price = ?, stock = ?
     WHERE id = ?`,
    [name, price, stock, id],
    function (err) {
      if (err) return res.status(500).json(err.message);

      if (this.changes === 0) {
        return res.status(404).json('Producto no encontrado');
      }

      res.json({ message: 'Producto actualizado correctamente' });
    }
  );
};

export const deleteProduct = (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM products WHERE id = ?`, [id], function (err) {
    if (err) return res.status(500).json(err.message);

    if (this.changes === 0) {
      return res.status(404).json('Producto no encontrado');
    }

    res.json({ message: 'Producto eliminado correctamente' });
  });
};
