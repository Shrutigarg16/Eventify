
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const databasePath = path.join(__dirname, '../../eventify.sqlite');

let db;
let activeDatabasePath = databasePath;

async function initializeDatabase(filePath = databasePath) {
  activeDatabasePath = filePath;
  const SQL = await initSqlJs();

  if (fs.existsSync(filePath)) {
    const fileBuffer = fs.readFileSync(filePath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON;');

  // Create the database tables if they do not exist.
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      venue TEXT NOT NULL,
      city TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      price REAL NOT NULL CHECK (price >= 0),
      available_seats INTEGER NOT NULL CHECK (available_seats >= 0)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity >= 1),
      total_price REAL NOT NULL,
      booking_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (event_id) REFERENCES events(id)
    );
  `);

  // Add image_url to existing databases without deleting existing events.
  const eventColumns = db.exec('PRAGMA table_info(events)');

  const hasImageColumn = eventColumns[0]?.values.some(
    column => column[1] === 'image_url'
  );

  if (!hasImageColumn) {
    db.run('ALTER TABLE events ADD COLUMN image_url TEXT');
  }

  saveDatabase(filePath);
  return db;
}

function saveDatabase(filePath = activeDatabasePath) {
  if (!db) return;

  const data = db.export();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, Buffer.from(data));
}

function getDatabase() {
  if (!db) {
    throw new Error('Database is not initialized. Start the server first.');
  }

  return db;
}

function rowsFromResult(result) {
  if (!result || result.length === 0) {
    return [];
  }

  const { columns, values } = result[0];

  return values.map(row => {
    return Object.fromEntries(
      columns.map((column, index) => [column, row[index]])
    );
  });
}

module.exports = {
  initializeDatabase,
  saveDatabase,
  getDatabase,
  rowsFromResult
};
