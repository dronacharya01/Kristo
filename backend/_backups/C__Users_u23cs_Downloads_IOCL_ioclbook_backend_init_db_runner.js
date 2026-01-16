const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function runInit() {
  try {
    const sqlPath = path.join(__dirname, 'init_db.sql');
    if (!fs.existsSync(sqlPath)) {
      console.log('init_db.sql not found, skipping DB init.');
      return;
    }
    const sql = fs.readFileSync(sqlPath, 'utf8');
    // connect without selecting a DB to ensure CREATE DATABASE works
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      multipleStatements: true
    });
    await conn.query(sql);
    await conn.end();
    console.log('✅ init_db.sql executed (DB/tables created if missing).');
  } catch (err) {
    console.error('init_db_runner error:', err && err.stack ? err.stack : err);
    throw err;
  }
}

module.exports = { runInit };