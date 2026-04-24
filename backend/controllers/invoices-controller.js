import db from '../db/database.js';

// ============================
// CREAR FACTURA
// ============================
export const createInvoice = (req, res) => {
  const { items, customer_id } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json('No hay items en la factura');
  }

  if (!customer_id) {
    return res.status(400).json('Cliente requerido');
  }

  const placeholders = items.map(() => '?').join(',');

  db.all(
    `SELECT id, stock, price FROM products WHERE id IN (${placeholders})`,
    items.map((i) => Number(i.product_id)),
    (err, products) => {
      if (err) {
        console.error(err);
        return res.status(500).json(err.message);
      }

      // VALIDAR PRODUCTOS
      for (let item of items) {
        const product = products.find((p) => p.id === Number(item.product_id));

        if (!product) {
          return res.status(400).json(`Producto ${item.product_id} no existe`);
        }

        if (product.stock <= 0) {
          return res.status(400).json(`Producto sin stock: ${product.id}`);
        }

        if (item.quantity > product.stock) {
          return res.status(400).json(`Stock insuficiente para producto ${product.id}`);
        }
      }

      // CALCULAR TOTAL
      let total = 0;
      for (let item of items) {
        const product = products.find((p) => p.id === Number(item.product_id));
        total += product.price * item.quantity;
      }

      db.run(
        `INSERT INTO invoices (total, status, customer_id) VALUES (?, ?, ?)`,
        [total, 'ACTIVE', customer_id],
        function (err) {
          if (err) {
            console.error(err);
            return res.status(500).json(err.message);
          }

          const invoiceId = this.lastID;

          db.serialize(() => {
            items.forEach((item) => {
              const product = products.find((p) => p.id === Number(item.product_id));

              db.run(
                `INSERT INTO invoice_items (invoice_id, product_id, quantity, price)
                 VALUES (?, ?, ?, ?)`,
                [invoiceId, item.product_id, item.quantity, product.price],
              );

              db.run(`UPDATE products SET stock = stock - ? WHERE id = ?`, [
                item.quantity,
                item.product_id,
              ]);
            });
          });

          res.json({ invoiceId, total });
        },
      );
    },
  );
};

// ============================
// LISTAR FACTURAS
// ============================
export const getInvoices = (req, res) => {
  const { status } = req.query;

  let query = `
    SELECT
      i.id,
      i.total,
      i.created_at,
      i.status,
      c.name as customer_name
    FROM invoices i
    LEFT JOIN customers c ON c.id = i.customer_id
  `;

  let params = [];

  if (status) {
    query += ` WHERE i.status = ?`;
    params.push(status);
  }

  query += ` ORDER BY i.id ASC`;

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json(err.message);
    res.json(rows);
  });
};

// ============================
// DETALLE DE FACTURA
// ============================
export const getInvoiceById = (req, res) => {
  const { id } = req.params;

  db.get(
    `SELECT i.*, c.name as customer_name
     FROM invoices i
     LEFT JOIN customers c ON c.id = i.customer_id
     WHERE i.id = ?`,
    [id],
    (err, invoice) => {
      if (err) return res.status(500).json(err.message);
      if (!invoice) return res.status(404).json('Factura no encontrada');

      db.all(
        `SELECT
          ii.product_id,
          ii.quantity,
          ii.price,
          p.name as product_name
        FROM invoice_items ii
        JOIN products p ON p.id = ii.product_id
        WHERE ii.invoice_id = ?`,
        [id],
        (err, items) => {
          if (err) return res.status(500).json(err.message);

          res.json({
            ...invoice,
            items,
          });
        },
      );
    },
  );
};

export const updateInvoice = (req, res) => {
  const { id } = req.params;
  const { total } = req.body;

  db.run(`UPDATE invoices SET total = ? WHERE id = ?`, [total, id], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json(err.message);
    }

    if (this.changes === 0) {
      return res.status(404).json('Factura no encontrada');
    }

    res.json({ message: 'Factura actualizada correctamente' });
  });
};

// ============================
// CANCELAR FACTURA
// ============================
export const cancelInvoice = (req, res) => {
  const { id } = req.params;

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    db.get(`SELECT status FROM invoices WHERE id = ?`, [id], (err, invoice) => {
      if (err || !invoice) {
        db.run('ROLLBACK');
        return res.status(500).json('Error al obtener factura');
      }

      if (invoice.status === 'CANCELLED') {
        db.run('ROLLBACK');
        return res.status(400).json('Factura ya cancelada');
      }

      db.all(
        `SELECT product_id, quantity FROM invoice_items WHERE invoice_id = ?`,
        [id],
        (err, items) => {
          if (err) {
            db.run('ROLLBACK');
            return res.status(500).json(err.message);
          }

          items.forEach((item) => {
            db.run(`UPDATE products SET stock = stock + ? WHERE id = ?`, [
              item.quantity,
              item.product_id,
            ]);
          });

          db.run(`UPDATE invoices SET status = 'CANCELLED' WHERE id = ?`, [id], function (err) {
            if (err) {
              db.run('ROLLBACK');
              return res.status(500).json(err.message);
            }

            db.run('COMMIT');
            res.json({ message: 'Factura anulada correctamente' });
          });
        },
      );
    });
  });
};

// ============================
// DASHBOARD
// ============================
export const getDashboardStats = (req, res) => {
  const stats = {};

  db.get(
    `SELECT SUM(total) as total_sales FROM invoices WHERE status = 'ACTIVE'`,
    [],
    (err, row) => {
      if (err) return res.status(500).json(err.message);
      stats.total_sales = row.total_sales || 0;

      db.get(`SELECT COUNT(*) as total_invoices FROM invoices`, [], (err, row) => {
        if (err) return res.status(500).json(err.message);
        stats.total_invoices = row.total_invoices;

        db.get(`SELECT SUM(quantity) as total_items FROM invoice_items`, [], (err, row) => {
          if (err) return res.status(500).json(err.message);
          stats.total_items = row.total_items || 0;

          db.get(`SELECT COUNT(*) as low_stock FROM products WHERE stock < 5`, [], (err, row) => {
            if (err) return res.status(500).json(err.message);
            stats.low_stock = row.low_stock || 0;

            res.json(stats);
          });
        });
      });
    },
  );
};
