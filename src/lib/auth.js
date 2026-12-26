import { cookies } from 'next/headers';
import { cache } from 'react';
import User from '@/models/User';
import { ready } from '@/lib/bootstrap';
import { SESSION_COOKIE, SESSION_DAYS, signSession, verifySession } from '@/lib/session-token';

/** The signed-in session payload (no database call), or null. */
export const getSession = cache(async () => {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
});

/** The signed-in user loaded fresh from the database, or null. */
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session?.sub) return null;
  await ready();
  const user = await User.findById(session.sub).select('-passwordHash').lean();
  if (!user || !user.active) return null;
  return { ...user, _id: String(user._id) };
});

export async function startSession(user) {
  const token = await signSession(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function endSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
