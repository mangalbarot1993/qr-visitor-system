// Run this once to set up the database table:  npm run init-db
require('dotenv').config();
const pool = require('./pool');

const createTableQuery = `
CREATE TABLE IF NOT EXISTS visitors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(150),
  address TEXT,
  purpose VARCHAR(255),
  visited_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitors_name ON visitors (name);
CREATE INDEX IF NOT EXISTS idx_visitors_phone ON visitors (phone);
CREATE INDEX IF NOT EXISTS idx_visitors_visited_at ON visitors (visited_at);
`;

(async () => {
  try {
    await pool.query(createTableQuery);
    console.log('Database initialized successfully. "visitors" table is ready.');
  } catch (err) {
    console.error('Error initializing database:', err.message);
  } finally {
    await pool.end();
  }
})();
