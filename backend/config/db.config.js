const sql = require('mssql');
require('dotenv').config();

const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  server: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'hospital_management',
  port: parseInt(process.env.DB_PORT) || 1433,
  options: {
    encrypt: false, // For local development/hospital network
    trustServerCertificate: true,
    enableArithAbort: true
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('✅ Connected to MSSQL');
    return pool;
  })
  .catch(err => {
    console.error('❌ MSSQL Connection Failed: ', err.message);
    process.exit(1);
  });

/**
 * Compatibility Layer for MySQL-style queries
 * Converts '?' to '@p1', '@p2' and handles basic MySQL-isms
 */
const query = async (queryString, params = []) => {
  try {
    const pool = await poolPromise;
    const request = pool.request();
    
    let mssqlQuery = queryString;
    
    // 1. Convert '?' placeholders to '@p1', '@p2'...
    if (params && params.length > 0) {
      params.forEach((val, i) => {
        const paramName = `p${i + 1}`;
        mssqlQuery = mssqlQuery.replace('?', `@${paramName}`);
        request.input(paramName, val);
      });
    }

    // 2. Convert MySQL-isms to MSSQL-isms
    // Replace LIMIT ? OFFSET ? with OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
    // This is a simple regex and might need refinement for complex queries
    if (mssqlQuery.includes('LIMIT') && mssqlQuery.includes('OFFSET')) {
        mssqlQuery = mssqlQuery.replace(/LIMIT\s+(@p\d+|[\d]+)\s+OFFSET\s+(@p\d+|[\d]+)/i, 'OFFSET $2 ROWS FETCH NEXT $1 ROWS ONLY');
    } else if (mssqlQuery.includes('LIMIT')) {
        // Handle LIMIT ? without OFFSET
        // For MSSQL, if there's no ORDER BY, we should add one or use TOP
        if (!mssqlQuery.includes('ORDER BY')) {
            mssqlQuery = mssqlQuery.replace(/SELECT\s+/i, 'SELECT TOP $1 ');
            mssqlQuery = mssqlQuery.replace(/LIMIT\s+@p\d+/i, '');
        } else {
             mssqlQuery = mssqlQuery.replace(/LIMIT\s+(@p\d+|[\d]+)/i, 'OFFSET 0 ROWS FETCH NEXT $1 ROWS ONLY');
        }
    }

    // Convert NOW() to GETDATE()
    mssqlQuery = mssqlQuery.replace(/NOW\(\)/gi, 'GETDATE()');

    const result = await request.query(mssqlQuery);
    
    // Return format compatible with mysql2/promise ([rows, fields])
    // MSSQL returns result.recordset
    return [result.recordset, null];
  } catch (err) {
    console.error('Database Query Error:', err.message);
    console.error('Query:', queryString);
    throw err;
  }
};

const testConnection = async () => {
    try {
        await poolPromise;
        return true;
    } catch (error) {
        return false;
    }
};

module.exports = {
  poolPromise,
  query,
  execute: query, // For compatibility
  getConnection: () => poolPromise,
  testConnection
};
