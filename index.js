require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { pool, initDb } = require('./db');
const { requireAuth, JWT_SECRET } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// Public API routes
// ---------------------------------------------------------------------------

// Services (read-only for public consumers)
app.get('/api/services', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM services WHERE is_active = TRUE ORDER BY id'
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/services:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/testimonials', (req, res) => res.json([]));
app.get('/api/gallery', (req, res) => res.json([]));

// Public booking submission
app.post('/api/bookings', async (req, res) => {
  const { service_id, customer_name, customer_email, booking_date } = req.body;
  if (!customer_name || !customer_email || !booking_date) {
    return res.status(400).json({ error: 'customer_name, customer_email, and booking_date are required' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO bookings (service_id, customer_name, customer_email, booking_date)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [service_id || null, customer_name, customer_email, booking_date]
    );
    console.log('New booking:', rows[0]);
    res.json({ success: true, booking: rows[0] });
  } catch (err) {
    console.error('POST /api/bookings:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ---------------------------------------------------------------------------
// Admin auth routes (unauthenticated)
// ---------------------------------------------------------------------------

/**
 * POST /admin/register
 * Creates the first admin user. Fails if any admin already exists so this
 * endpoint cannot be used to add additional admins without direct DB access.
 */
app.post('/admin/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }
  try {
    const existing = await pool.query('SELECT 1 FROM admin_users LIMIT 1');
    if (existing.rowCount > 0) {
      return res.status(403).json({ error: 'An admin user already exists' });
    }
    const password_hash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      'INSERT INTO admin_users (username, password_hash) VALUES ($1, $2) RETURNING id, username, created_at',
      [username, password_hash]
    );
    res.status(201).json({ success: true, admin: rows[0] });
  } catch (err) {
    console.error('POST /admin/register:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * POST /admin/login
 * Validates credentials and returns a signed JWT.
 */
app.post('/admin/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }
  try {
    const { rows } = await pool.query(
      'SELECT * FROM admin_users WHERE username = $1',
      [username]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const admin = rows[0];
    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ success: true, token });
  } catch (err) {
    console.error('POST /admin/login:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ---------------------------------------------------------------------------
// Admin protected routes (require valid JWT)
// ---------------------------------------------------------------------------

// Bookings management
app.get('/admin/bookings', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT b.*, s.name AS service_name
       FROM bookings b
       LEFT JOIN services s ON s.id = b.service_id
       ORDER BY b.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /admin/bookings:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/admin/bookings/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const allowed = ['pending', 'confirmed', 'cancelled', 'completed'];
  if (!status || !allowed.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${allowed.join(', ')}` });
  }
  try {
    const { rows, rowCount } = await pool.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (rowCount === 0) return res.status(404).json({ error: 'Booking not found' });
    res.json({ success: true, booking: rows[0] });
  } catch (err) {
    console.error('PUT /admin/bookings/:id:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/admin/bookings/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const { rowCount } = await pool.query('DELETE FROM bookings WHERE id = $1', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Booking not found' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /admin/bookings/:id:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Services management
app.get('/admin/services', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM services ORDER BY id');
    res.json(rows);
  } catch (err) {
    console.error('GET /admin/services:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/admin/services', requireAuth, async (req, res) => {
  const { name, description, price, duration, is_active } = req.body;
  if (!name || price == null || duration == null) {
    return res.status(400).json({ error: 'name, price, and duration are required' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO services (name, description, price, duration, is_active)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, description || null, price, duration, is_active !== false]
    );
    res.status(201).json({ success: true, service: rows[0] });
  } catch (err) {
    console.error('POST /admin/services:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/admin/services/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { name, description, price, duration, is_active } = req.body;
  try {
    const { rows, rowCount } = await pool.query(
      `UPDATE services
       SET name        = COALESCE($1, name),
           description = COALESCE($2, description),
           price       = COALESCE($3, price),
           duration    = COALESCE($4, duration),
           is_active   = COALESCE($5, is_active)
       WHERE id = $6
       RETURNING *`,
      [name || null, description || null, price || null, duration || null, is_active ?? null, id]
    );
    if (rowCount === 0) return res.status(404).json({ error: 'Service not found' });
    res.json({ success: true, service: rows[0] });
  } catch (err) {
    console.error('PUT /admin/services/:id:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/admin/services/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const { rowCount } = await pool.query('DELETE FROM services WHERE id = $1', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Service not found' });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /admin/services/:id:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

const PORT = process.env.PORT || 3001;

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to initialise database:', err);
    process.exit(1);
  });
