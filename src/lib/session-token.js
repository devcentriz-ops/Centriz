import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'cz_session';
export const SESSION_DAYS = 7;

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 24) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET is missing or too short. Set a long random string in your environment.');
    }
    // Development only — lets the project run before .env.local is filled in.
    return new TextEncoder().encode('centriz-development-secret-do-not-use-live');
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(user) {
  return new SignJWT({ role: user.role, name: user.name, email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user._id))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
}

/** Returns the token payload, or null when the token is missing, expired or forged. */
export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ['HS256'] });
    return payload;
  } catch {
    return null;
  }
}
