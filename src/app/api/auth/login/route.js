import bcrypt from 'bcryptjs';
import User from '@/models/User';
import { handler, ok, readJson, ApiError } from '@/lib/api';
import { loginSchema } from '@/lib/validators';
import { startSession } from '@/lib/auth';
import { rateLimit, clientIp } from '@/lib/rate-limit';

export const POST = handler(
  async ({ request }) => {
    const { email, password } = loginSchema.parse(await readJson(request));

    const limit = rateLimit(`login:${clientIp(request)}:${email}`, { limit: 8, windowMs: 15 * 60 * 1000 });
    if (!limit.ok) throw new ApiError(429, 'Too many sign-in attempts. Wait a few minutes and try again.');

    const user = await User.findOne({ email });
    const valid = user && user.active && (await bcrypt.compare(password, user.passwordHash));
    if (!valid) throw new ApiError(401, 'That email and password do not match an active account.');

    user.lastLoginAt = new Date();
    await user.save();
    await startSession(user);

    return ok({ user: { name: user.name, email: user.email, role: user.role } });
  },
  { auth: false }
);
