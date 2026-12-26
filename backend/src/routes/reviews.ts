import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/reviews
router.post('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { booking_id, rating, comment } = req.body;
    if (!booking_id || !rating) { res.status(400).json({ error: 'booking_id and rating are required' }); return; }
    if (rating < 1 || rating > 5) { res.status(400).json({ error: 'Rating must be between 1 and 5' }); return; }

    const custResult = await query('SELECT id FROM customers WHERE user_id = $1', [req.user!.id]);
    if (!custResult.rows.length) { res.status(403).json({ error: 'Customer profile required' }); return; }
    const customer_id = custResult.rows[0].id;

    const bookingResult = await query('SELECT * FROM bookings WHERE id = $1 AND customer_id = $2 AND status = $3', [booking_id, customer_id, 'completed']);
    if (!bookingResult.rows.length) { res.status(400).json({ error: 'Booking not found or not completed' }); return; }
    const booking = bookingResult.rows[0];

    const rev = await query(
      `INSERT INTO reviews (booking_id, customer_id, provider_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [booking_id, customer_id, booking.provider_id, rating, comment || null]
    );

    // Update provider aggregate rating
    await query(`
      UPDATE providers SET
        rating = (SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE provider_id = $1),
        review_count = (SELECT COUNT(*) FROM reviews WHERE provider_id = $1)
      WHERE id = $1
    `, [booking.provider_id]);

    res.status(201).json({ message: 'Review submitted', review: rev.rows[0] });
  } catch (err) {
    console.error('Review error:', err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// GET /api/reviews/provider/:providerId
router.get('/provider/:providerId', async (req, res: Response): Promise<void> => {
  try {
    const result = await query(`
      SELECT r.*, cu.full_name AS customer_name
      FROM reviews r
      JOIN customers cu ON cu.id = r.customer_id
      WHERE r.provider_id = $1
      ORDER BY r.created_at DESC
      LIMIT 20
    `, [req.params.providerId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

export default router;
