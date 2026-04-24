import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('./backend/db/database.sqlite', (err) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log('SQLite conectado');
  }
});

// 🔥 ACTIVAR FOREIGN KEYS
db.run('PRAGMA foreign_keys = ON');

export default db;
