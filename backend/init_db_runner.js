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

    let sql = fs.readFileSync(sqlPath, 'utf8');

    // remove BOM and weird control characters that may break the parser
    sql = sql.replace(/^\uFEFF/, '').replace(/[\u0000-\u001F&&[^\r\n\t]]/g, '');

    // DEBUG: print a short preview of the SQL being executed
    console.log('init_db.sql preview (first 800 chars):\n', sql.slice(0, 800).replace(/\r/g, ''));

    // connect without selecting a DB to ensure CREATE DATABASE works
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      multipleStatements: false // execute statements one-by-one to pinpoint parse errors
    });

    // split statements safely by semicolon followed by newline or end
    const stmts = sql
      .split(/;\s*(\r?\n|$)/)
      .map(s => s && s.trim())
      .filter(Boolean);

    for (let i = 0; i < stmts.length; i++) {
      const stmt = stmts[i];
      try {
        console.log(`init_db: executing statement ${i + 1}/${stmts.length} (preview):`, stmt.slice(0, 200).replace(/\n/g, ' '));
        await conn.query(stmt);
      } catch (stmtErr) {
        console.error(`init_db: statement ${i + 1} failed. preview:`, stmt.slice(0, 400));
        throw stmtErr;
      }
    }

    await conn.end();
    console.log('✅ init_db.sql executed (DB/tables created if missing).');
  } catch (err) {
    console.error('init_db_runner error:', err && err.stack ? err.stack : err);
    throw err;
  }
}

module.exports = { runInit };