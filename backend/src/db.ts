import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

// Standard PostgreSQL pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://servhub:servhub123@localhost:5432/servhub',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

let usePostgres = false;
let connectionChecked = false;

// Check if PostgreSQL is live
async function checkPostgres() {
  if (connectionChecked) return usePostgres;
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    usePostgres = true;
    console.log('✅ Connected to live PostgreSQL database.');
  } catch (err: any) {
    usePostgres = false;
    console.log('ℹ️  PostgreSQL not running on 5432. Using ServHub embedded high-performance memory store with Perundurai seed data.');
  }
  connectionChecked = true;
  return usePostgres;
}

// ==========================================
// Embedded In-Memory Store & Seed Data
// ==========================================

export interface UserRow {
  id: number;
  email: string;
  role: string;
  otp_code?: string | null;
  otp_expires_at?: Date | null;
  otp_attempts: number;
  onboarded: boolean;
  is_active: boolean;
  last_login?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CustomerRow {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  location: string;
  lat: number;
  lng: number;
  created_at: Date;
  updated_at: Date;
}

export interface ProviderRow {
  id: number;
  user_id: number;
  company_name: string;
  location: string;
  lat: number;
  lng: number;
  category_id: number;
  years_experience: number;
  base_price: number;
  license_file?: string | null;
  available: boolean;
  rating: number;
  review_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface CategoryRow {
  id: number;
  name: string;
  icon: string;
}

export interface SupportedBrandRow {
  id: number;
  provider_id: number;
  brand_name: string;
}

export interface BookingRow {
  id: number;
  customer_id: number;
  provider_id: number;
  status: string;
  scheduled_at: Date | null;
  notes: string | null;
  total_amount: number;
  invoice_number: string;
  created_at: Date;
  updated_at: Date;
}

export interface ReviewRow {
  id: number;
  booking_id: number;
  customer_id: number;
  provider_id: number;
  rating: number;
  comment: string | null;
  created_at: Date;
}

// In-Memory Database instance
class MemoryDatabase {
  users: UserRow[] = [];
  customers: CustomerRow[] = [];
  providers: ProviderRow[] = [];
  categories: CategoryRow[] = [];
  supportedBrands: SupportedBrandRow[] = [];
  bookings: BookingRow[] = [];
  reviews: ReviewRow[] = [];

  private nextUserId = 1;
  private nextCustomerId = 1;
  private nextProviderId = 1;
  private nextBrandId = 1;
  private nextBookingId = 1;
  private nextReviewId = 1;

  constructor() {
    this.seed();
  }

  seed() {
    // 1. Categories
    this.categories = [
      { id: 1, name: 'AC Services', icon: 'wind' },
      { id: 2, name: 'Plumbing', icon: 'droplets' },
      { id: 3, name: 'Electrical', icon: 'zap' },
      { id: 4, name: 'Painting', icon: 'paintbrush' },
      { id: 5, name: 'Appliance Repair', icon: 'settings' },
    ];

    // 2. Admin user
    this.users.push({
      id: this.nextUserId++,
      email: 'admin@servhub.in',
      role: 'admin',
      otp_attempts: 0,
      onboarded: true,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
    });

    // 3. Seed Providers in Perundurai
    const providerSeeds = [
      {
        email: 'kongu.ac@servhub.in',
        company_name: 'Kongu AC Works',
        location: 'Perundurai Main Rd',
        lat: 11.2761,
        lng: 77.5842,
        category_id: 1,
        years_experience: 12,
        base_price: 450,
        rating: 4.9,
        review_count: 112,
        brands: ['Blue Star Only'],
      },
      {
        email: 'cooltech.hvac@servhub.in',
        company_name: 'CoolTech HVAC Services',
        location: 'Perundurai RS',
        lat: 11.2728,
        lng: 77.5798,
        category_id: 1,
        years_experience: 8,
        base_price: 550,
        rating: 4.8,
        review_count: 84,
        brands: ['Mitsubishi', 'Daikin'],
      },
      {
        email: 'apex.ac@servhub.in',
        company_name: 'Apex Multi-Brand AC',
        location: 'Santhaimedu',
        lat: 11.2712,
        lng: 77.5811,
        category_id: 1,
        years_experience: 15,
        base_price: 400,
        rating: 4.6,
        review_count: 150,
        brands: ['LG', 'Samsung', 'Voltas', 'Multi-Brand AC'],
      },
      {
        email: 'perundurai.plumbing@servhub.in',
        company_name: 'Perundurai Plumbing Co.',
        location: 'Perundurai',
        lat: 11.2748,
        lng: 77.5835,
        category_id: 2,
        years_experience: 10,
        base_price: 350,
        rating: 4.9,
        review_count: 96,
        brands: ['Astral Pipes', 'Finolex'],
      },
      {
        email: 'powergrid.elec@servhub.in',
        company_name: 'PowerGrid Electricals',
        location: 'Perundurai Main Rd',
        lat: 11.2755,
        lng: 77.5820,
        category_id: 3,
        years_experience: 18,
        base_price: 300,
        rating: 4.8,
        review_count: 120,
        brands: ['Havells Certified', 'Schneider'],
      },
      {
        email: 'erode.asianpaints@servhub.in',
        company_name: 'Erode Asian Paints Pro',
        location: 'Perundurai RS',
        lat: 11.2738,
        lng: 77.5790,
        category_id: 4,
        years_experience: 6,
        base_price: 800,
        rating: 5.0,
        review_count: 45,
        brands: ['Asian Paints Exclusively'],
      },
    ];

    for (const seed of providerSeeds) {
      const uId = this.nextUserId++;
      this.users.push({
        id: uId,
        email: seed.email,
        role: 'provider',
        otp_attempts: 0,
        onboarded: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const pId = this.nextProviderId++;
      this.providers.push({
        id: pId,
        user_id: uId,
        company_name: seed.company_name,
        location: seed.location,
        lat: seed.lat,
        lng: seed.lng,
        category_id: seed.category_id,
        years_experience: seed.years_experience,
        base_price: seed.base_price,
        available: true,
        rating: seed.rating,
        review_count: seed.review_count,
        created_at: new Date(),
        updated_at: new Date(),
      });

      for (const brand of seed.brands) {
        this.supportedBrands.push({
          id: this.nextBrandId++,
          provider_id: pId,
          brand_name: brand,
        });
      }
    }

    // Seed a sample customer and completed booking for demo/testing
    const custUserId = this.nextUserId++;
    this.users.push({
      id: custUserId,
      email: 'customer@servhub.in',
      role: 'customer',
      otp_attempts: 0,
      onboarded: true,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
    });

    const custId = this.nextCustomerId++;
    this.customers.push({
      id: custId,
      user_id: custUserId,
      full_name: 'Murugan Sundaram',
      phone: '+91 94433 12345',
      location: 'Perundurai',
      lat: 11.2742,
      lng: 77.5827,
      created_at: new Date(),
      updated_at: new Date(),
    });

    // Sample booking
    const bId = this.nextBookingId++;
    this.bookings.push({
      id: bId,
      customer_id: custId,
      provider_id: 1, // Kongu AC Works
      status: 'completed',
      scheduled_at: new Date(),
      notes: 'AC general water wash and refrigerant check',
      total_amount: 450.0,
      invoice_number: `SH-SEED-1001`,
      created_at: new Date(Date.now() - 3600000 * 24),
      updated_at: new Date(),
    });

    // Sample review
    this.reviews.push({
      id: this.nextReviewId++,
      booking_id: bId,
      customer_id: custId,
      provider_id: 1,
      rating: 5,
      comment: 'Excellent Blue Star AC service! Quick arrival in Perundurai Main Rd.',
      created_at: new Date(),
    });
  }

  // Handle SQL queries in memory
  async execute(sql: string, params: any[] = []): Promise<{ rows: any[]; rowCount: number }> {
    const trimmed = sql.trim();

    // 1. SELECT * FROM users WHERE email = $1
    if (trimmed.includes('FROM users WHERE email =')) {
      const email = params[0]?.toLowerCase();
      const user = this.users.find((u) => u.email.toLowerCase() === email);
      return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
    }

    // 2. INSERT INTO users (email, role, onboarded) VALUES ($1, $2, FALSE) RETURNING *
    if (trimmed.includes('INSERT INTO users')) {
      const email = params[0]?.toLowerCase();
      const role = params[1];
      const newUser: UserRow = {
        id: this.nextUserId++,
        email,
        role,
        otp_attempts: 0,
        onboarded: false,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      };
      this.users.push(newUser);
      return { rows: [newUser], rowCount: 1 };
    }

    // 3. UPDATE users SET last_login = NOW() WHERE id = $1
    if (trimmed.includes('UPDATE users SET last_login')) {
      const id = params[0];
      const u = this.users.find((user) => user.id === id);
      if (u) u.last_login = new Date();
      return { rows: u ? [u] : [], rowCount: u ? 1 : 0 };
    }

    // 4. SELECT * FROM users WHERE id = $1
    if (trimmed.includes('FROM users WHERE id =')) {
      const id = params[0];
      const user = this.users.find((u) => u.id === id);
      return { rows: user ? [user] : [], rowCount: user ? 1 : 0 };
    }

    // 5. UPDATE users SET onboarded = TRUE WHERE id = $1
    if (trimmed.includes('UPDATE users SET onboarded = TRUE')) {
      const id = params[0];
      const u = this.users.find((user) => user.id === id);
      if (u) u.onboarded = true;
      return { rows: u ? [u] : [], rowCount: u ? 1 : 0 };
    }

    // 6. UPDATE users SET is_active = $1 WHERE id = $2
    if (trimmed.includes('UPDATE users SET is_active =')) {
      const isActive = params[0];
      const id = params[1];
      const u = this.users.find((user) => user.id === id);
      if (u) u.is_active = isActive;
      return { rows: u ? [u] : [], rowCount: u ? 1 : 0 };
    }

    // 7. Categories: SELECT * FROM categories ORDER BY name ASC
    if (trimmed.includes('FROM categories')) {
      return { rows: [...this.categories].sort((a, b) => a.name.localeCompare(b.name)), rowCount: this.categories.length };
    }

    // 8. Customers: SELECT id FROM customers WHERE user_id = $1
    if (trimmed.includes('FROM customers WHERE user_id =')) {
      const userId = params[0];
      const c = this.customers.find((cust) => cust.user_id === userId);
      return { rows: c ? [c] : [], rowCount: c ? 1 : 0 };
    }

    // 9. INSERT INTO customers
    if (trimmed.includes('INSERT INTO customers')) {
      const [userId, fullName, phone, location, lat, lng] = params;
      let c = this.customers.find((cust) => cust.user_id === userId);
      if (c) {
        c.full_name = fullName;
        c.phone = phone;
        c.location = location;
        c.lat = lat;
        c.lng = lng;
        c.updated_at = new Date();
      } else {
        c = {
          id: this.nextCustomerId++,
          user_id: userId,
          full_name: fullName,
          phone,
          location: location || 'Perundurai',
          lat: lat || 11.2742,
          lng: lng || 77.5827,
          created_at: new Date(),
          updated_at: new Date(),
        };
        this.customers.push(c);
      }
      return { rows: [c], rowCount: 1 };
    }

    // 10. INSERT INTO providers
    if (trimmed.includes('INSERT INTO providers')) {
      const [userId, companyName, location, lat, lng, categoryId, yearsExp, basePrice, licenseFile] = params;
      let p = this.providers.find((prov) => prov.user_id === userId);
      if (p) {
        p.company_name = companyName;
        p.location = location;
        p.lat = lat;
        p.lng = lng;
        p.category_id = categoryId;
        p.years_experience = yearsExp;
        p.base_price = basePrice;
        if (licenseFile) p.license_file = licenseFile;
        p.updated_at = new Date();
      } else {
        p = {
          id: this.nextProviderId++,
          user_id: userId,
          company_name: companyName,
          location: location || 'Perundurai',
          lat: lat || 11.2742,
          lng: lng || 77.5827,
          category_id: parseInt(categoryId),
          years_experience: parseInt(yearsExp) || 0,
          base_price: parseFloat(basePrice) || 0,
          license_file: licenseFile || null,
          available: true,
          rating: 5.0,
          review_count: 0,
          created_at: new Date(),
          updated_at: new Date(),
        };
        this.providers.push(p);
      }
      return { rows: [{ id: p.id }], rowCount: 1 };
    }

    // 11. DELETE FROM supported_brands WHERE provider_id = $1
    if (trimmed.includes('DELETE FROM supported_brands WHERE provider_id =')) {
      const providerId = params[0];
      this.supportedBrands = this.supportedBrands.filter((sb) => sb.provider_id !== providerId);
      return { rows: [], rowCount: 0 };
    }

    // 12. INSERT INTO supported_brands (provider_id, brand_name) VALUES ($1, $2)
    if (trimmed.includes('INSERT INTO supported_brands')) {
      const [providerId, brandName] = params;
      const sb: SupportedBrandRow = {
        id: this.nextBrandId++,
        provider_id: providerId,
        brand_name: brandName,
      };
      this.supportedBrands.push(sb);
      return { rows: [sb], rowCount: 1 };
    }

    // 13. Provider by user_id: SELECT p.* ... WHERE p.user_id = $1
    if (trimmed.includes('FROM providers p') && trimmed.includes('WHERE p.user_id =')) {
      const userId = params[0];
      const p = this.providers.find((prov) => prov.user_id === userId);
      if (!p) return { rows: [], rowCount: 0 };
      const cat = this.categories.find((c) => c.id === p.category_id);
      const brands = this.supportedBrands.filter((sb) => sb.provider_id === p.id).map((sb) => sb.brand_name);
      return {
        rows: [{ ...p, category_name: cat?.name || '', brands }],
        rowCount: 1,
      };
    }

    // 14. Provider by ID: SELECT p.* ... WHERE p.id = $1
    if (trimmed.includes('FROM providers p') && trimmed.includes('WHERE p.id = $1')) {
      const id = parseInt(params[0]);
      const p = this.providers.find((prov) => prov.id === id);
      if (!p) return { rows: [], rowCount: 0 };
      const cat = this.categories.find((c) => c.id === p.category_id);
      const user = this.users.find((u) => u.id === p.user_id);
      const brands = this.supportedBrands
        .filter((sb) => sb.provider_id === p.id)
        .map((sb) => ({ brand: sb.brand_name }));
      const reviews = this.reviews
        .filter((r) => r.provider_id === p.id)
        .map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          created_at: r.created_at,
        }));
      return {
        rows: [
          {
            ...p,
            category_name: cat?.name || '',
            email: user?.email || '',
            brands,
            reviews,
          },
        ],
        rowCount: 1,
      };
    }

    // 15. Provider base price: SELECT base_price FROM providers WHERE id = $1
    if (trimmed.includes('SELECT base_price FROM providers WHERE id =')) {
      const id = parseInt(params[0]);
      const p = this.providers.find((prov) => prov.id === id);
      return { rows: p ? [{ base_price: p.base_price }] : [], rowCount: p ? 1 : 0 };
    }

    // 16. Update provider availability: UPDATE providers SET available = $1 WHERE id = $2
    if (trimmed.includes('UPDATE providers SET available =')) {
      const available = params[0];
      const id = parseInt(params[1]);
      const p = this.providers.find((prov) => prov.id === id);
      if (p) p.available = available;
      return { rows: p ? [p] : [], rowCount: p ? 1 : 0 };
    }

    // 17. Verify provider ownership: SELECT p.id FROM providers p JOIN users u ON u.id = p.user_id WHERE p.id = $1 AND u.id = $2
    if (trimmed.includes('WHERE p.id = $1 AND u.id = $2')) {
      const pId = parseInt(params[0]);
      const uId = parseInt(params[1]);
      const p = this.providers.find((prov) => prov.id === pId && prov.user_id === uId);
      return { rows: p ? [{ id: p.id }] : [], rowCount: p ? 1 : 0 };
    }

    // 18. Providers listing (with filters): GET /api/providers
    if (trimmed.includes('FROM providers p') && trimmed.includes('u.is_active = TRUE')) {
      let filtered = this.providers.filter((p) => {
        const u = this.users.find((user) => user.id === p.user_id);
        return u?.is_active;
      });

      // Filter by location
      if (sql.includes('LOWER(p.location) LIKE LOWER(')) {
        const locIdx = params.findIndex((pr) => typeof pr === 'string' && pr.startsWith('%') && !pr.includes('Star') && !pr.includes('AC') && !pr.includes('Plumbing') && !pr.includes('Paints'));
        if (locIdx !== -1) {
          const locVal = params[locIdx].replace(/%/g, '').toLowerCase();
          filtered = filtered.filter((p) => p.location.toLowerCase().includes(locVal));
        }
      }

      // Filter by category
      if (sql.includes('LOWER(c.name) LIKE LOWER(')) {
        const catParam = params.find((pr) => {
          const s = String(pr).replace(/%/g, '').toLowerCase();
          return ['ac', 'plumb', 'elec', 'paint', 'appliance'].some((k) => s.includes(k));
        });
        if (catParam) {
          const cVal = String(catParam).replace(/%/g, '').toLowerCase();
          filtered = filtered.filter((p) => {
            const cat = this.categories.find((c) => c.id === p.category_id);
            return cat?.name.toLowerCase().includes(cVal);
          });
        }
      }

      // Filter by brand
      if (sql.includes('supported_brands WHERE LOWER(brand_name) LIKE LOWER(')) {
        const brandParam = params.find((pr) => {
          const s = String(pr).replace(/%/g, '').toLowerCase();
          return ['star', 'blue', 'mitsubishi', 'daikin', 'lg', 'astral', 'finolex', 'havells', 'schneider', 'asian'].some((k) => s.includes(k));
        });
        if (brandParam) {
          const bVal = String(brandParam).replace(/%/g, '').toLowerCase();
          filtered = filtered.filter((p) => {
            const brands = this.supportedBrands.filter((sb) => sb.provider_id === p.id);
            return brands.some((b) => b.brand_name.toLowerCase().includes(bVal));
          });
        }
      }

      // Filter by available
      if (sql.includes('p.available = TRUE')) {
        filtered = filtered.filter((p) => p.available);
      }

      // Format result rows
      const rows = filtered
        .map((p) => {
          const cat = this.categories.find((c) => c.id === p.category_id);
          const u = this.users.find((user) => user.id === p.user_id);
          const brands = this.supportedBrands.filter((sb) => sb.provider_id === p.id).map((sb) => sb.brand_name);
          return {
            id: p.id,
            company_name: p.company_name,
            location: p.location,
            lat: p.lat,
            lng: p.lng,
            years_experience: p.years_experience,
            base_price: p.base_price,
            available: p.available,
            rating: p.rating,
            review_count: p.review_count,
            license_file: p.license_file,
            category_name: cat?.name || '',
            email: u?.email || '',
            brands,
          };
        })
        .sort((a, b) => b.rating - a.rating || b.review_count - a.review_count);

      return { rows, rowCount: rows.length };
    }

    // 19. INSERT INTO bookings
    if (trimmed.includes('INSERT INTO bookings')) {
      const [customerId, providerId, scheduledAt, notes, totalAmount, invoiceNumber] = params;
      const b: BookingRow = {
        id: this.nextBookingId++,
        customer_id: customerId,
        provider_id: providerId,
        status: 'requested',
        scheduled_at: scheduledAt ? new Date(scheduledAt) : null,
        notes: notes || null,
        total_amount: parseFloat(totalAmount),
        invoice_number: invoiceNumber,
        created_at: new Date(),
        updated_at: new Date(),
      };
      this.bookings.push(b);
      return { rows: [b], rowCount: 1 };
    }

    // 20. UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *
    if (trimmed.includes('UPDATE bookings SET status =')) {
      const status = params[0];
      const id = parseInt(params[1]);
      const b = this.bookings.find((bk) => bk.id === id);
      if (b) {
        b.status = status;
        b.updated_at = new Date();
      }
      return { rows: b ? [b] : [], rowCount: b ? 1 : 0 };
    }

    // 21. Booking by ID: SELECT b.* ... WHERE b.id = $1
    if (trimmed.includes('FROM bookings b') && trimmed.includes('WHERE b.id = $1')) {
      const id = parseInt(params[0]);
      const b = this.bookings.find((bk) => bk.id === id);
      if (!b) return { rows: [], rowCount: 0 };

      const c = this.customers.find((cust) => cust.id === b.customer_id);
      const p = this.providers.find((prov) => prov.id === b.provider_id);
      const cat = p ? this.categories.find((catItem) => catItem.id === p.category_id) : null;
      const uCust = c ? this.users.find((u) => u.id === c.user_id) : null;
      const uProv = p ? this.users.find((u) => u.id === p.user_id) : null;

      return {
        rows: [
          {
            ...b,
            customer_name: c?.full_name || '',
            customer_phone: c?.phone || '',
            customer_location: c?.location || '',
            customer_lat: c?.lat,
            customer_lng: c?.lng,
            company_name: p?.company_name || '',
            provider_location: p?.location || '',
            provider_lat: p?.lat,
            provider_lng: p?.lng,
            base_price: p?.base_price,
            category_name: cat?.name || '',
            customer_email: uCust?.email || '',
            provider_email: uProv?.email || '',
          },
        ],
        rowCount: 1,
      };
    }

    // 22. Bookings list: GET /api/bookings
    if (trimmed.includes('FROM bookings b')) {
      let bList = [...this.bookings];
      if (sql.includes('WHERE cu.user_id = $1')) {
        const uId = params[0];
        const cust = this.customers.find((c) => c.user_id === uId);
        bList = cust ? bList.filter((bk) => bk.customer_id === cust.id) : [];
      } else if (sql.includes('WHERE p.user_id = $1')) {
        const uId = params[0];
        const prov = this.providers.find((p) => p.user_id === uId);
        bList = prov ? bList.filter((bk) => bk.provider_id === prov.id) : [];
      }

      const rows = bList
        .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
        .map((b) => {
          const c = this.customers.find((cust) => cust.id === b.customer_id);
          const p = this.providers.find((prov) => prov.id === b.provider_id);
          const cat = p ? this.categories.find((catItem) => catItem.id === p.category_id) : null;
          return {
            ...b,
            customer_name: c?.full_name || 'Customer',
            customer_phone: c?.phone || '',
            customer_location: c?.location || 'Perundurai',
            company_name: p?.company_name || 'Provider',
            provider_location: p?.location || 'Perundurai',
            category_name: cat?.name || '',
            rating: p?.rating || 5.0,
          };
        });

      return { rows, rowCount: rows.length };
    }

    // 23. Reviews: INSERT INTO reviews
    if (trimmed.includes('INSERT INTO reviews')) {
      const [bookingId, customerId, providerId, rating, comment] = params;
      const r: ReviewRow = {
        id: this.nextReviewId++,
        booking_id: bookingId,
        customer_id: customerId,
        provider_id: providerId,
        rating,
        comment: comment || null,
        created_at: new Date(),
      };
      this.reviews.push(r);
      return { rows: [r], rowCount: 1 };
    }

    // 24. Update provider rating from reviews
    if (trimmed.includes('UPDATE providers SET') && trimmed.includes('AVG(rating)')) {
      const provId = params[0];
      const pReviews = this.reviews.filter((r) => r.provider_id === provId);
      const p = this.providers.find((prov) => prov.id === provId);
      if (p && pReviews.length > 0) {
        const avg = pReviews.reduce((sum, r) => sum + r.rating, 0) / pReviews.length;
        p.rating = Math.round(avg * 100) / 100;
        p.review_count = pReviews.length;
      }
      return { rows: [], rowCount: 1 };
    }

    // 25. Reviews for provider: SELECT r.*, cu.full_name ...
    if (trimmed.includes('FROM reviews r')) {
      const provId = parseInt(params[0]);
      const pReviews = this.reviews
        .filter((r) => r.provider_id === provId)
        .map((r) => {
          const cust = this.customers.find((c) => c.id === r.customer_id);
          return {
            ...r,
            customer_name: cust?.full_name || 'Customer',
          };
        });
      return { rows: pReviews, rowCount: pReviews.length };
    }

    // 26. Admin: Dashboard Stats
    if (trimmed.includes('COUNT(*) AS total, COUNT(*) FILTER (WHERE role=\'customer\')')) {
      const customers = this.users.filter((u) => u.role === 'customer' && u.is_active).length;
      const providers_count = this.users.filter((u) => u.role === 'provider' && u.is_active).length;
      return {
        rows: [{ total: this.users.filter((u) => u.is_active).length, customers, providers_count }],
        rowCount: 1,
      };
    }

    if (trimmed.includes('COUNT(*) AS total, COUNT(*) FILTER (WHERE available=TRUE) AS active FROM providers')) {
      return {
        rows: [{ total_providers: this.providers.length, active_providers: this.providers.filter((p) => p.available).length }],
        rowCount: 1,
      };
    }

    if (trimmed.includes('COUNT(*) AS total, COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE) AS today')) {
      const completed = this.bookings.filter((b) => b.status === 'completed').length;
      return {
        rows: [{ total_bookings: this.bookings.length, today_bookings: this.bookings.length, completed_bookings: completed }],
        rowCount: 1,
      };
    }

    if (trimmed.includes('COALESCE(SUM(total_amount),0) AS total FROM bookings WHERE status=\'completed\'')) {
      const total = this.bookings.filter((b) => b.status === 'completed').reduce((sum, b) => sum + (b.total_amount || 0), 0);
      return { rows: [{ total }], rowCount: 1 };
    }

    if (trimmed.includes('SELECT c.name AS category, COUNT(p.id) AS provider_count')) {
      const rows = this.categories.map((c) => {
        const provs = this.providers.filter((p) => p.category_id === c.id);
        const avg = provs.length ? (provs.reduce((sum, p) => sum + p.rating, 0) / provs.length).toFixed(2) : '5.00';
        return {
          category: c.name,
          provider_count: String(provs.length),
          avg_rating: avg,
        };
      });
      return { rows, rowCount: rows.length };
    }

    if (trimmed.includes('WHERE p.rating < 3.5')) {
      const risk = this.providers.filter((p) => p.rating < 3.5);
      return { rows: risk, rowCount: risk.length };
    }

    if (trimmed.includes('FROM bookings b JOIN customers cu') && trimmed.includes('LIMIT 10')) {
      const rows = this.bookings.slice(0, 10).map((b) => {
        const c = this.customers.find((cust) => cust.id === b.customer_id);
        const p = this.providers.find((prov) => prov.id === b.provider_id);
        return {
          id: b.id,
          status: b.status,
          created_at: b.created_at,
          customer: c?.full_name || 'Customer',
          provider: p?.company_name || 'Provider',
        };
      });
      return { rows, rowCount: rows.length };
    }

    if (trimmed.includes('FROM users u') && trimmed.includes('ORDER BY u.created_at DESC')) {
      const rows = this.users.map((u) => {
        const cust = this.customers.find((c) => c.user_id === u.id);
        const prov = this.providers.find((p) => p.user_id === u.id);
        return {
          id: u.id,
          email: u.email,
          role: u.role,
          onboarded: u.onboarded,
          is_active: u.is_active,
          created_at: u.created_at,
          last_login: u.last_login,
          display_name: cust?.full_name || prov?.company_name || null,
        };
      });
      return { rows, rowCount: rows.length };
    }

    if (trimmed.includes('SELECT p.*, c.name AS category_name, u.email, u.is_active')) {
      const rows = this.providers.map((p) => {
        const cat = this.categories.find((c) => c.id === p.category_id);
        const u = this.users.find((user) => user.id === p.user_id);
        const brands = this.supportedBrands.filter((sb) => sb.provider_id === p.id).map((sb) => sb.brand_name);
        return {
          ...p,
          category_name: cat?.name || '',
          email: u?.email || '',
          is_active: u?.is_active ?? true,
          brands,
        };
      });
      return { rows, rowCount: rows.length };
    }

    return { rows: [], rowCount: 0 };
  }
}

const memoryDb = new MemoryDatabase();

// Export unified query interface
export const query = async (text: string, params: any[] = []): Promise<any> => {
  const isPg = await checkPostgres();
  if (isPg) {
    return pool.query(text, params);
  }
  return memoryDb.execute(text, params);
};

export const getClient = async () => {
  const isPg = await checkPostgres();
  if (isPg) return pool.connect();
  return {
    query: (text: string, params: any[] = []) => memoryDb.execute(text, params),
    release: () => {},
  };
};

export default pool;
