import * as SQLite from 'expo-sqlite';

let dbInstance = null;

export async function initDatabase() {
  if (dbInstance) return dbInstance;
  dbInstance = await SQLite.openDatabaseAsync('bikeservice.db');

  await dbInstance.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vehicle_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      mobile_number TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      service_amount REAL NOT NULL,
      job_card_path TEXT,
      bill_path TEXT,
      notes TEXT,
      service_date TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_customers_vehicle ON customers(vehicle_number);
    CREATE INDEX IF NOT EXISTS idx_services_customer ON services(customer_id);
  `);

  const result = await dbInstance.getFirstAsync('SELECT COUNT(*) as count FROM users');
  if (result?.count === 0) {
    await dbInstance.runAsync('INSERT INTO users (username, password) VALUES (?, ?)', 'admin', 'admin123');
  }

  return dbInstance;
}

export function getDb() {
  return dbInstance;
}

export function setDb(db) {
  dbInstance = db;
}
