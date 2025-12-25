const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.SUPABASE_DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,  // This bypasses SSL certificate validation
  }
});

// Connect to the database
pool.connect((err) => {
  if (err) {
    console.error('Error connecting to the database:', err);
  } else {
    console.log('Connected to Supabase PostgreSQL database');
    
    // Test query: Get the current time from the database
    pool.query('SELECT NOW()', (err, res) => {
      if (err) {
        console.error('Error executing query:', err);
      } else {
        console.log('Query result:', res.rows);
      }
    });
  }
});

// Gracefully shutdown the pool when the process is stopped
process.on('SIGINT', () => {
  console.log('Shutting down the server and closing the database connection...');
  pool.end(() => {
    console.log('Database pool has ended');
    process.exit(0); // Exit the process after the pool is closed
  });
});

process.on('SIGTERM', () => {
  pool.end(() => {
    console.log('Database pool closed on SIGTERM');
    process.exit(0);
  });
});

module.exports = pool;

