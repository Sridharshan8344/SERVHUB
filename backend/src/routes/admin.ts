import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireRole } from '../middleware/role';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireRole('admin'));

// GET /api/admin/dashboard
router.get('/dashboard', async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [users, providers, bookings, revenue, categoryStats, riskProviders, recentBookings] = await Promise.all([
      query('SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE role=\'customer\') AS customers, COUNT(*) FILTER (WHERE role=\'provider\') AS providers_count FROM users WHERE is_active=TRUE'),
      query('SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE available=TRUE) AS active FROM providers'),
      query('SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE) AS today, COUNT(*) FILTER (WHERE status=\'completed\') AS completed FROM bookings'),
      query('SELECT COALESCE(SUM(total_amount),0) AS total FROM bookings WHERE status=\'completed\''),
      query(`SELECT c.name AS category, COUNT(p.id) AS provider_count, ROUND(AVG(p.rating),2) AS avg_rating
             FROM categories c LEFT JOIN providers p ON p.category_id = c.id
             GROUP BY c.name ORDER BY provider_count DESC`),
      query('SELECT p.id, p.company_name, p.rating, p.review_count, c.name AS category FROM providers p LEFT JOIN categories c ON c.id=p.category_id WHERE p.rating < 3.5 AND p.review_count > 5 ORDER BY p.rating ASC'),
      query(`SELECT b.id, b.status, b.created_at, cu.full_name AS customer, p.company_name AS provider
             FROM bookings b JOIN customers cu ON cu.id=b.customer_id JOIN providers p ON p.id=b.provider_id
             ORDER BY b.created_at DESC LIMIT 10`),
    ]);

    res.json({
      stats: {
        ...users.rows[0],
        ...providers.rows[0],
        ...bookings.rows[0],
        total_revenue: parseFloat(revenue.rows[0].total),
      },
      categoryStats: categoryStats.rows,
      riskProviders: riskProviders.rows,
      recentBookings: recentBookings.rows,
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// GET /api/admin/users
router.get('/users', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query(`
      SELECT u.id, u.email, u.role, u.onboarded, u.is_active, u.created_at, u.last_login,
             COALESCE(cu.full_name, p.company_name) AS display_name
      FROM users u
      LEFT JOIN customers cu ON cu.user_id = u.id
      LEFT JOIN providers p ON p.user_id = u.id
      ORDER BY u.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// PATCH /api/admin/users/:id/status
router.patch('/users/:id/status', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { is_active } = req.body;
    await query('UPDATE users SET is_active = $1 WHERE id = $2', [is_active, req.params.id]);
    res.json({ message: `User ${is_active ? 'activated' : 'suspended'} successfully` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

// GET /api/admin/providers
router.get('/providers', async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query(`
      SELECT p.*, c.name AS category_name, u.email, u.is_active,
             COALESCE(json_agg(sb.brand_name) FILTER (WHERE sb.brand_name IS NOT NULL), '[]') AS brands
      FROM providers p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN supported_brands sb ON sb.provider_id = p.id
      GROUP BY p.id, c.name, u.email, u.is_active
      ORDER BY p.rating DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch providers' });
  }
});

export default router;
