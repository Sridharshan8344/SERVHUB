import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { query } from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Multer for license upload
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// POST /api/onboarding/customer
router.post('/customer', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { full_name, phone, location, lat, lng } = req.body;
    if (!full_name || !phone) {
      res.status(400).json({ error: 'full_name and phone are required' });
      return;
    }

    await query(
      `INSERT INTO customers (user_id, full_name, phone, location, lat, lng)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id) DO UPDATE
       SET full_name=$2, phone=$3, location=$4, lat=$5, lng=$6`,
      [req.user!.id, full_name, phone, location || 'Perundurai', lat || 11.2742, lng || 77.5827]
    );

    await query('UPDATE users SET onboarded = TRUE WHERE id = $1', [req.user!.id]);
    res.json({ message: 'Customer profile created successfully' });
  } catch (err) {
    console.error('Customer onboarding error:', err);
    res.status(500).json({ error: 'Failed to save customer profile' });
  }
});

// POST /api/onboarding/provider
router.post('/provider', authenticate, upload.single('license'), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { company_name, location, lat, lng, category_id, years_experience, base_price, brands } = req.body;
    if (!company_name || !category_id) {
      res.status(400).json({ error: 'company_name and category_id are required' });
      return;
    }

    const licenseFile = req.file?.filename || null;

    const result = await query(
      `INSERT INTO providers (user_id, company_name, location, lat, lng, category_id, years_experience, base_price, license_file)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (user_id) DO UPDATE
       SET company_name=$2, location=$3, lat=$4, lng=$5, category_id=$6, years_experience=$7, base_price=$8, license_file=COALESCE($9, providers.license_file)
       RETURNING id`,
      [req.user!.id, company_name, location || 'Perundurai', lat || 11.2742, lng || 77.5827,
       category_id, years_experience || 0, base_price || 0, licenseFile]
    );

    const providerId = result.rows[0].id;

    // Insert supported brands
    if (brands) {
      const brandList: string[] = Array.isArray(brands) ? brands : JSON.parse(brands);
      await query('DELETE FROM supported_brands WHERE provider_id = $1', [providerId]);
      for (const brand of brandList) {
        if (brand.trim()) {
          await query('INSERT INTO supported_brands (provider_id, brand_name) VALUES ($1, $2)', [providerId, brand.trim()]);
        }
      }
    }

    await query('UPDATE users SET onboarded = TRUE WHERE id = $1', [req.user!.id]);
    res.json({ message: 'Provider profile created successfully' });
  } catch (err) {
    console.error('Provider onboarding error:', err);
    res.status(500).json({ error: 'Failed to save provider profile' });
  }
});

// GET /api/onboarding/categories
router.get('/categories', async (_req, res: Response): Promise<void> => {
  try {
    const result = await query('SELECT * FROM categories ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

export default router;
