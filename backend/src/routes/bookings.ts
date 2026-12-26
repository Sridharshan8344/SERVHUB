import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/bookings — Customer creates a booking
router.post('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { provider_id, scheduled_at, notes } = req.body;
    if (!provider_id) { res.status(400).json({ error: 'provider_id is required' }); return; }

    const custResult = await query('SELECT id FROM customers WHERE user_id = $1', [req.user!.id]);
    if (custResult.rows.length === 0) { res.status(404).json({ error: 'Customer profile not found' }); return; }
    const customer_id = custResult.rows[0].id;

    const provResult = await query('SELECT base_price FROM providers WHERE id = $1', [provider_id]);
    if (provResult.rows.length === 0) { res.status(404).json({ error: 'Provider not found' }); return; }

    const invoiceNumber = `SH-${Date.now()}`;
    const result = await query(
      `INSERT INTO bookings (customer_id, provider_id, scheduled_at, notes, total_amount, invoice_number)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [customer_id, provider_id, scheduled_at || null, notes || null, provResult.rows[0].base_price, invoiceNumber]
    );

    const booking = result.rows[0];

    // Emit socket event to provider
    if (req.io) {
      req.io.to(`provider_${provider_id}`).emit('new_booking', booking);
    }

    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (err) {
    console.error('Booking create error:', err);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// GET /api/bookings — List bookings for current user
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let sql = '';
    let params: any[] = [];

    if (req.user!.role === 'customer') {
      sql = `
        SELECT b.*, p.company_name, p.location AS provider_location, p.rating, c.name AS category_name,
               cu.full_name AS customer_name, cu.phone AS customer_phone
        FROM bookings b
        JOIN customers cu ON cu.id = b.customer_id
        JOIN providers p ON p.id = b.provider_id
        LEFT JOIN categories c ON c.id = p.category_id
        WHERE cu.user_id = $1
        ORDER BY b.created_at DESC`;
      params = [req.user!.id];
    } else if (req.user!.role === 'provider') {
      sql = `
        SELECT b.*, cu.full_name AS customer_name, cu.phone AS customer_phone, cu.location AS customer_location,
               p.company_name, c.name AS category_name
        FROM bookings b
        JOIN customers cu ON cu.id = b.customer_id
        JOIN providers p ON p.id = b.provider_id
        LEFT JOIN categories c ON c.id = p.category_id
        WHERE p.user_id = $1
        ORDER BY b.created_at DESC`;
      params = [req.user!.id];
    } else {
      // Admin — all bookings
      sql = `
        SELECT b.*, cu.full_name AS customer_name, p.company_name, c.name AS category_name
        FROM bookings b
        JOIN customers cu ON cu.id = b.customer_id
        JOIN providers p ON p.id = b.provider_id
        LEFT JOIN categories c ON c.id = p.category_id
        ORDER BY b.created_at DESC LIMIT 100`;
    }

    const result = await query(sql, params);
    res.json({ bookings: result.rows, total: result.rows.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// GET /api/bookings/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query(`
      SELECT b.*, cu.full_name AS customer_name, cu.phone AS customer_phone, cu.location AS customer_location,
             cu.lat AS customer_lat, cu.lng AS customer_lng,
             p.company_name, p.location AS provider_location, p.lat AS provider_lat, p.lng AS provider_lng,
             p.base_price, c.name AS category_name,
             u_c.email AS customer_email, u_p.email AS provider_email
      FROM bookings b
      JOIN customers cu ON cu.id = b.customer_id
      JOIN providers p ON p.id = b.provider_id
      JOIN users u_c ON u_c.id = cu.user_id
      JOIN users u_p ON u_p.id = p.user_id
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE b.id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) { res.status(404).json({ error: 'Booking not found' }); return; }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// PATCH /api/bookings/:id/status — Provider or Customer updates status
router.patch('/:id/status', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ['accepted', 'rejected', 'on_the_way', 'started', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      return;
    }

    const result = await query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (result.rows.length === 0) { res.status(404).json({ error: 'Booking not found' }); return; }

    const booking = result.rows[0];

    // Emit real-time update
    if (req.io) {
      req.io.to(`booking_${booking.id}`).emit('booking_status_update', { bookingId: booking.id, status });
      req.io.to(`customer_${booking.customer_id}`).emit('booking_status_update', { bookingId: booking.id, status });
      req.io.to(`provider_${booking.provider_id}`).emit('booking_status_update', { bookingId: booking.id, status });
    }

    res.json({ message: 'Status updated', booking });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

export default router;
