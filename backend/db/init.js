import db from './database.js';

db.serialize(() => {
  // PRODUCTS
  db.run(`
    DELETE FROM invoices WHERE status IS NULL;
    `);

  console.log('Tablas creadas correctamente');
});
