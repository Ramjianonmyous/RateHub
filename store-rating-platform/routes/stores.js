const express = require('express');
const db = require('../config/database');
const { auth, roleAuth } = require('../middleware/auth');

const router = express.Router();

// List stores for normal users — with search, sorting, pagination, and user's own rating
router.get('/', auth, roleAuth('normal'), async (req, res) => {
  try {
    const { name, address, sort = 'name', order = 'asc', page = 1, limit = 10 } = req.query;
    const userId = req.user.id;
    let where = ['1=1'], params = [], idx = 1;

    if (name) { where.push(`s.name ILIKE $${idx++}`); params.push(`%${name}%`); }
    if (address) { where.push(`s.address ILIKE $${idx++}`); params.push(`%${address}%`); }

    const allowedSorts = ['name', 'address', 'average_rating'];
    const sortField = allowedSorts.includes(sort) ? sort : 'name';
    const sortOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const whereClause = where.join(' AND ');
    const [countRes, dataRes] = await Promise.all([
      db.query(`SELECT COUNT(*) FROM stores s WHERE ${whereClause}`, params),
      db.query(
        `SELECT s.id, s.name, s.email, s.address,
         COALESCE(ROUND(AVG(r_all.rating), 1), 0)::float as average_rating,
         COUNT(r_all.id)::int as total_ratings,
         my_r.rating as my_rating
         FROM stores s
         LEFT JOIN ratings r_all ON s.id = r_all.store_id
         LEFT JOIN ratings my_r ON s.id = my_r.store_id AND my_r.user_id = $${idx++}
         WHERE ${whereClause}
         GROUP BY s.id, my_r.rating
         ORDER BY ${sortField} ${sortOrder}
         LIMIT $${idx++} OFFSET $${idx++}`,
        [...params, userId, parseInt(limit), offset]
      ),
    ]);

    res.json({
      stores: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(parseInt(countRes.rows[0].count) / parseInt(limit)),
    });
  } catch (error) {
    console.error('User get stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit or update rating (upsert)
router.post('/:id/rate', auth, roleAuth('normal'), async (req, res) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    if (!rating || rating < 1 || rating > 5 || !Number.isInteger(rating)) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
    }

    const storeRes = await db.query('SELECT id FROM stores WHERE id = $1', [id]);
    if (storeRes.rows.length === 0) return res.status(404).json({ error: 'Store not found' });

    const result = await db.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id) DO UPDATE SET rating = $3, updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [userId, id, rating]
    );

    const avgRes = await db.query(
      `SELECT COALESCE(ROUND(AVG(r.rating), 1), 0)::float as average_rating, COUNT(*)::int as total_ratings
       FROM ratings r WHERE r.store_id = $1`, [id]
    );

    res.json({
      rating: result.rows[0],
      averageRating: avgRes.rows[0].average_rating,
      totalRatings: avgRes.rows[0].total_ratings,
    });
  } catch (error) {
    console.error('Rate store error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
