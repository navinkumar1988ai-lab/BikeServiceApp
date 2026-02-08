import { getDb } from './db';

export async function loginUser(username, password) {
  const db = getDb();
  if (!db) return null;
  const row = await db.getFirstAsync(
    'SELECT id, username FROM users WHERE username = ? AND password = ?',
    username,
    password
  );
  return row || null;
}

export async function getCustomerByVehicleNumber(vehicleNumber) {
  const db = getDb();
  if (!db) return null;
  const row = await db.getFirstAsync(
    'SELECT * FROM customers WHERE LOWER(TRIM(vehicle_number)) = LOWER(TRIM(?))',
    vehicleNumber
  );
  return row || null;
}

export async function getAllCustomers() {
  const db = getDb();
  if (!db) return [];
  return await db.getAllAsync('SELECT * FROM customers ORDER BY created_at DESC');
}

export async function addCustomer(vehicleNumber, customerName, mobileNumber) {
  const db = getDb();
  if (!db) return null;
  const result = await db.runAsync(
    'INSERT INTO customers (vehicle_number, customer_name, mobile_number) VALUES (?, ?, ?)',
    vehicleNumber.trim(),
    customerName.trim(),
    mobileNumber.trim()
  );
  return result.lastInsertRowId;
}

export async function getCustomerById(id) {
  const db = getDb();
  if (!db) return null;
  return await db.getFirstAsync('SELECT * FROM customers WHERE id = ?', id);
}

export async function getServicesByCustomerId(customerId) {
  const db = getDb();
  if (!db) return [];
  return await db.getAllAsync(
    'SELECT * FROM services WHERE customer_id = ? ORDER BY service_date DESC',
    customerId
  );
}

export async function getServiceById(serviceId) {
  const db = getDb();
  if (!db) return null;
  return await db.getFirstAsync('SELECT * FROM services WHERE id = ?', serviceId);
}

export async function addService(customerId, serviceAmount, jobCardPath, billPath, notes) {
  const db = getDb();
  if (!db) return null;
  const result = await db.runAsync(
    'INSERT INTO services (customer_id, service_amount, job_card_path, bill_path, notes) VALUES (?, ?, ?, ?, ?)',
    customerId,
    serviceAmount,
    jobCardPath || null,
    billPath || null,
    notes || null
  );
  return result.lastInsertRowId;
}

export async function updateService(serviceId, serviceAmount, jobCardPath, billPath, notes) {
  const db = getDb();
  if (!db) return;
  await db.runAsync(
    'UPDATE services SET service_amount = ?, job_card_path = COALESCE(?, job_card_path), bill_path = COALESCE(?, bill_path), notes = ? WHERE id = ?',
    serviceAmount,
    jobCardPath,
    billPath,
    notes || null,
    serviceId
  );
}

export async function getServiceWithCustomer(serviceId) {
  const db = getDb();
  if (!db) return null;
  const row = await db.getFirstAsync(
    `SELECT s.*, c.vehicle_number, c.customer_name, c.mobile_number 
     FROM services s 
     JOIN customers c ON s.customer_id = c.id 
     WHERE s.id = ?`,
    serviceId
  );
  return row || null;
}
