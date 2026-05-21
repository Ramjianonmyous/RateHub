const express = require('express');
const db = require('../config/database');
const { auth, roleAuth } = require('../middleware/auth');

const router = express.Router();
router.use(auth, roleAuth('store_owner'));

// Owner dashboard — store info, average rating, list of raters
router.get('/dashboard', async (req, res) => {
  try {
    const ownerId = req.user.id;

    const storeRes = await db.query(
      `SELECT s.id, s.name, s.email, s.address,
       COALESCE(ROUND(AVG(r.rating), 1), 0)::float as average_rating,
       COUNT(r.id)::int as total_ratings
       FROM stores s LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = $1 GROUP BY s.id`,
      [ownerId]
    );

    if (storeRes.rows.length === 0) {
      return res.json({ store: null, averageRating: 0, totalRatings: 0, raters: [] });
    }

    const store = storeRes.rows[0];

    const ratersRes = await db.query(
      `SELECT u.id, u.name, u.email, u.address, r.rating, r.created_at as rated_at
       FROM ratings r JOIN users u ON r.user_id = u.id
       WHERE r.store_id = $1 ORDER BY r.created_at DESC`,
      [store.id]
    );

    res.json({
      store: { id: store.id, name: store.name, email: store.email, address: store.address },
      averageRating: store.average_rating,
      totalRatings: store.total_ratings,
      raters: ratersRes.rows,
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
