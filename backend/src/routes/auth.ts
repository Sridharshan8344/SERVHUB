import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db';
import { sendOtpEmail } from '../services/emailService';

const router = Router();

// In-memory OTP store with 5-minute expiration
const otpStore = new Map<string, { otp: string; expires: number; role: string }>();

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateTokens(user: { id: number; email: string; role: string }) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: '15m' }
  );
  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
    { expiresIn: '7d' }
  );
  return { accessToken, refreshToken };
}

// POST /api/auth/send-otp
router.post('/send-otp', async (req: Request, res: Response): Promise<void> => {
  const { email, role } = req.body;

  if (!email || !role) {
    res.status(400).json({ error: 'Email and role are required' });
    return;
  }

  const validRoles = ['customer', 'provider', 'admin'];
  if (!validRoles.includes(role)) {
    res.status(400).json({ error: 'Invalid role. Must be customer, provider, or admin' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ error: 'Invalid email address' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const otp = generateOTP();
  const expires = Date.now() + 5 * 60 * 1000; // 5-minute expiration window

  try {
    // Deliver real email via Gmail SMTP
    await sendOtpEmail(normalizedEmail, otp);

    // Save in memory store with 5-minute expiry
    otpStore.set(normalizedEmail, { otp, expires, role });

    // Strict security: OTP is NEVER returned to client or logged to console
    res.json({
      message: '6-digit OTP sent to your email inbox. Please enter it below.',
    });
  } catch (err: any) {
    console.error('Email delivery error:', err.message);
    res.status(500).json({
      error: err.message || 'Failed to send OTP to email. Please check Gmail SMTP configuration.',
    });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req: Request, res: Response): Promise<void> => {
  const { email, otp, role } = req.body;

  if (!email || !otp) {
    res.status(400).json({ error: 'Email and OTP are required' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const stored = otpStore.get(normalizedEmail);

  if (!stored) {
    res.status(400).json({ error: 'OTP not found or already used. Please request a new OTP.' });
    return;
  }

  if (Date.now() > stored.expires) {
    otpStore.delete(normalizedEmail);
    res.status(400).json({ error: 'OTP has expired (valid for 5 minutes). Please request a new one.' });
    return;
  }

  if (stored.otp !== otp.toString().trim()) {
    res.status(400).json({ error: 'Invalid OTP. Please check your email and try again.' });
    return;
  }

  // OTP valid — clear from store
  otpStore.delete(normalizedEmail);

  const useRole = role || stored.role;

  // Upsert user in database
  const existingResult = await query('SELECT * FROM users WHERE email = $1', [normalizedEmail]);
  let user;

  if (existingResult.rows.length === 0) {
    const insertResult = await query(
      'INSERT INTO users (email, role, onboarded) VALUES ($1, $2, FALSE) RETURNING *',
      [normalizedEmail, useRole]
    );
    user = insertResult.rows[0];
  } else {
    user = existingResult.rows[0];
    await query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);
  }

  const tokens = generateTokens(user);

  res.json({
    message: 'Authentication successful',
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      onboarded: user.onboarded,
    },
  });
});

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(401).json({ error: 'Refresh token required' });
    return;
  }
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret') as any;
    const result = await query('SELECT * FROM users WHERE id = $1', [decoded.id]);
    if (result.rows.length === 0) {
      res.status(401).json({ error: 'User not found' });
      return;
    }
    const user = result.rows[0];
    const tokens = generateTokens(user);
    res.json({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

export default router;
