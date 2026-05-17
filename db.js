const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('localhost')
    ? false
    : { rejectUnauthorized: false },
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id        SERIAL PRIMARY KEY,
      username  VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS services (
      id          SERIAL PRIMARY KEY,
      name        VARCHAR(255) NOT NULL,
      description TEXT,
      price       NUMERIC(10, 2) NOT NULL,
      duration    INTEGER NOT NULL,
      is_active   BOOLEAN DEFAULT TRUE,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id             SERIAL PRIMARY KEY,
      service_id     INTEGER REFERENCES services(id) ON DELETE SET NULL,
      customer_name  VARCHAR(255) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      booking_date   TIMESTAMPTZ NOT NULL,
      status         VARCHAR(50) DEFAULT 'pending',
      created_at     TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  // Seed default services if the table is empty
  const { rowCount } = await pool.query('SELECT 1 FROM services LIMIT 1');
  if (rowCount === 0) {
    await pool.query(`
      INSERT INTO services (name, description, price, duration) VALUES
        ('Swedish Massage',      'A relaxing full body massage',      95,  60),
        ('Deep Tissue Massage',  'Targets deep muscle layers',        120, 75),
        ('Hot Stone Massage',    'Warm stones for deep relaxation',   145, 90),
        ('Prenatal Massage',     'Safe for expecting mothers',        110, 60),
        ('Aromatherapy Massage', 'Essential oils for mind and body',  130, 75)
    `);
  }

  console.log('Database initialised');
}

module.exports = { pool, initDb };
