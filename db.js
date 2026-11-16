const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'borya.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    date       TEXT NOT NULL,
    slot       TEXT NOT NULL,
    full_name  TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    UNIQUE (date, slot)
  );

  CREATE TABLE IF NOT EXISTS feedings (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    fed_at    TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    full_name TEXT NOT NULL
  );
`);

console.log(`База подключена: ${DB_PATH}`);

module.exports = db;
