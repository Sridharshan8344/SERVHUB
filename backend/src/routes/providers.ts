import { Router, Response } from 'express';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/providers?location=&category=&brand=&available=
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { location, category, brand, available } = req.query;

    let sql = `
      SELECT
        p.id,
        p.company_name,
        p.location,
        p.lat,
        p.lng,
        p.years_experience,
        p.base_price,
        p.available,
        p.rating,
        p.review_count,
        p.license_file,
        c.name AS category_name,
        u.email,
        COALESCE(
          json_agg(DISTINCT sb.brand_name) FILTER (WHERE sb.brand_name IS NOT NULL),
          '[]'
        ) AS brands
      FROM providers p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN supported_brands sb ON sb.provider_id = p.id
      WHERE u.is_active = TRUE
    `;

    const params: any[] = [];
    let idx = 1;

    if (location) {
      sql += ` AND LOWER(p.location) LIKE LOWER($${idx})`;
      params.push(`%${location}%`);
      idx++;
    }

    if (category) {
      sql += ` AND LOWER(c.name) LIKE LOWER($${idx})`;
      params.push(`%${category}%`);
      idx++;
    }

    if (brand) {
      sql += ` AND p.id IN (
        SELECT provider_id FROM supported_brands WHERE LOWER(brand_name) LIKE LOWER($${idx})
      )`;
      params.push(`%${brand}%`);
      idx++;
    }

    if (available === 'true') {
      sql += ` AND p.available = TRUE`;
    }

    sql += ' GROUP BY p.id, c.name, u.email ORDER BY p.rating DESC, p.review_count DESC';

    const result = await query(sql, params);
    res.json({ providers: result.rows, total: result.rows.length });
  } catch (err) {
    console.error('Providers list error:', err);
    res.status(500).json({ error: 'Failed to fetch providers' });
  }
});

// GET /api/providers/:id
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = await query(`
      SELECT
        p.*,
        c.name AS category_name,
        u.email,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object('brand', sb.brand_name)) FILTER (WHERE sb.brand_name IS NOT NULL),
          '[]'
        ) AS brands,
        COALESCE(
          json_agg(DISTINCT jsonb_build_object(
            'id', r.id, 'rating', r.rating, 'comment', r.comment, 'created_at', r.created_at
          )) FILTER (WHERE r.id IS NOT NULL),
          '[]'
        ) AS reviews
      FROM providers p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN supported_brands sb ON sb.provider_id = p.id
      LEFT JOIN reviews r ON r.provider_id = p.id
      WHERE p.id = $1
      GROUP BY p.id, c.name, u.email
    `, [id]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Provider not found' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch provider' });
  }
});

// PATCH /api/providers/:id/availability (provider only)
router.patch('/:id/availability', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { available } = req.body;

    // Verify ownership
    const provResult = await query('SELECT p.id FROM providers p JOIN users u ON u.id = p.user_id WHERE p.id = $1 AND u.id = $2', [id, req.user!.id]);
    if (provResult.rows.length === 0) {
      res.status(403).json({ error: 'Not authorized' });
      return;
    }

    await query('UPDATE providers SET available = $1 WHERE id = $2', [available, id]);
    res.json({ message: `Availability updated to ${available}`, available });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update availability' });
  }
});

// GET /api/providers/me/profile (authenticated provider)
router.get('/me/profile', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await query(`
      SELECT p.*, c.name AS category_name,
        COALESCE(json_agg(sb.brand_name) FILTER (WHERE sb.brand_name IS NOT NULL), '[]') AS brands
      FROM providers p
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN supported_brands sb ON sb.provider_id = p.id
      WHERE p.user_id = $1
      GROUP BY p.id, c.name
    `, [req.user!.id]);

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Provider profile not found' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

export default router;
