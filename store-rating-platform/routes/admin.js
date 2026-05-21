const express = require('express');
const db = require('../config/database');
const { auth, roleAuth } = require('../middleware/auth');
const { validateUserCreation, validateStoreCreation } = require('../utils/validation');

const router = express.Router();
router.use(auth, roleAuth('admin'));

// Dashboard stats
router.get('/dashboard', async (req, res) => {
  try {
    const [usersRes, storesRes, ratingsRes] = await Promise.all([
      db.query('SELECT COUNT(*) FROM users'),
      db.query('SELECT COUNT(*) FROM stores'),
      db.query('SELECT COUNT(*) FROM ratings'),
    ]);
    res.json({
      totalUsers: parseInt(usersRes.rows[0].count),
      totalStores: parseInt(storesRes.rows[0].count),
      totalRatings: parseInt(ratingsRes.rows[0].count),
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List users — with filters, sorting, pagination
router.get('/users', async (req, res) => {
  try {
    const { name, email, address, role, sort = 'name', order = 'asc', page = 1, limit = 10 } = req.query;
    let where = ['1=1'], params = [], idx = 1;

    if (name) { where.push(`name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (email) { where.push(`email ILIKE $${idx++}`); params.push(`%${email}%`); }
    if (address) { where.push(`address ILIKE $${idx++}`); params.push(`%${address}%`); }
    if (role) { where.push(`role = $${idx++}`); params.push(role); }

    const allowedSorts = ['name', 'email', 'address', 'role', 'created_at'];
    const sortField = allowedSorts.includes(sort) ? sort : 'name';
    const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const whereClause = where.join(' AND ');
    const [countRes, dataRes] = await Promise.all([
      db.query(`SELECT COUNT(*) FROM users WHERE ${whereClause}`, params),
      db.query(
        `SELECT id, name, email, address, role, created_at FROM users WHERE ${whereClause} ORDER BY ${sortField} ${sortOrder} LIMIT $${idx++} OFFSET $${idx++}`,
        [...params, parseInt(limit), offset]
      ),
    ]);

    res.json({
      users: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(parseInt(countRes.rows[0].count) / parseInt(limit)),
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Single user details
router.get('/users/:id', async (req, res) => {
  try {
    const userRes = await db.query(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = $1', [req.params.id]
    );
    if (userRes.rows.length === 0) return res.status(404).json({ error: 'User not found' });

    const user = userRes.rows[0];
    if (user.role === 'store_owner') {
      const storeRes = await db.query(
        `SELECT s.id, s.name, s.email, s.address,
         COALESCE(ROUND(AVG(r.rating), 1), 0) as average_rating,
         COUNT(r.id) as total_ratings
         FROM stores s LEFT JOIN ratings r ON s.id = r.store_id
         WHERE s.owner_id = $1 GROUP BY s.id`, [req.params.id]
      );
      user.store = storeRes.rows[0] || null;
    }
    res.json({ user });
  } catch (error) {
    console.error('Get user detail error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create user
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    const errors = validateUserCreation({ name, email, password, address, role });
    if (errors.length > 0) return res.status(400).json({ errors });

    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ error: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.query(
      'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role',
      [name, email, hashedPassword, address || null, role]
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List stores — with filters, sorting, pagination
router.get('/stores', async (req, res) => {
  try {
    const { name, email, address, sort = 'name', order = 'asc', page = 1, limit = 10 } = req.query;
    let where = ['1=1'], params = [], idx = 1;

    if (name) { where.push(`s.name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (email) { where.push(`s.email ILIKE $${idx++}`); params.push(`%${email}%`); }
    if (address) { where.push(`s.address ILIKE $${idx++}`); params.push(`%${address}%`); }

    const allowedSorts = ['name', 'email', 'address', 'average_rating', 'created_at'];
    const sortField = allowedSorts.includes(sort) ? sort : 'name';
    const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const whereClause = where.join(' AND ');
    const [countRes, dataRes] = await Promise.all([
      db.query(`SELECT COUNT(*) FROM stores s WHERE ${whereClause}`, params),
      db.query(
        `SELECT s.id, s.name, s.email, s.address, s.owner_id, s.created_at,
         COALESCE(ROUND(AVG(r.rating), 1), 0)::float as average_rating,
         COUNT(r.id)::int as total_ratings,
         u.name as owner_name
         FROM stores s
         LEFT JOIN ratings r ON s.id = r.store_id
         LEFT JOIN users u ON s.owner_id = u.id
         WHERE ${whereClause}
         GROUP BY s.id, u.name
         ORDER BY ${sortField} ${sortOrder}
         LIMIT $${idx++} OFFSET $${idx++}`,
        [...params, parseInt(limit), offset]
      ),
    ]);

    res.json({
      stores: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(parseInt(countRes.rows[0].count) / parseInt(limit)),
    });
  } catch (error) {
    console.error('Admin get stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create store
router.post('/stores', async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;
    const errors = validateStoreCreation({ name, email, address });
    if (errors.length > 0) return res.status(400).json({ errors });

    if (owner_id) {
      const ownerRes = await db.query('SELECT role FROM users WHERE id = $1', [owner_id]);
      if (ownerRes.rows.length === 0 || ownerRes.rows[0].role !== 'store_owner') {
        return res.status(400).json({ error: 'Selected owner is not a valid store owner' });
      }
    }

    const result = await db.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, address, owner_id || null]
    );
    res.status(201).json({ store: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'Store email already exists' });
    console.error('Create store error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get store owners list (for dropdown when creating store)
router.get('/store-owners', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, name, email FROM users WHERE role = $1 ORDER BY name', ['store_owner']
    );
    res.json({ owners: result.rows });
  } catch (error) {
    console.error('Get store owners error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
