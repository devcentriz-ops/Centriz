import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { ready } from '@/lib/bootstrap';
import { getCurrentUser } from '@/lib/auth';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const ok = (data = { ok: true }, init) => NextResponse.json(data, init);

function assertSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return; // non-browser client; the session cookie is still required
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  try {
    if (new URL(origin).host !== host) throw new Error('cross-origin');
  } catch {
    throw new ApiError(403, 'This request came from another site and was blocked.');
  }
}

/**
 * Wrap a route handler:
 *   - connects to the database,
 *   - checks the admin session (unless auth: false) and role,
 *   - turns thrown errors into clean JSON responses.
 */
export function handler(fn, { auth = true, roles } = {}) {
  return async function route(request, context) {
    try {
      await ready();
      let user = null;
      if (auth) {
        user = await getCurrentUser();
        if (!user) throw new ApiError(401, 'Your session has ended. Please sign in again.');
        if (roles && !roles.includes(user.role)) throw new ApiError(403, 'Your account cannot do that.');
        if (request.method !== 'GET') assertSameOrigin(request);
      }
      const params = context?.params ? await context.params : {};
      return await fn({ request, params, user });
    } catch (err) {
      if (err instanceof ApiError) return NextResponse.json({ error: err.message }, { status: err.status });
      if (err instanceof ZodError) {
        const issue = err.issues[0];
        const where = issue?.path?.length ? `${issue.path.join('.')}: ` : '';
        return NextResponse.json({ error: `${where}${issue?.message || 'Invalid input'}` }, { status: 400 });
      }
      if (err?.code === 11000) {
        return NextResponse.json({ error: 'That value is already in use. Choose a different one.' }, { status: 409 });
      }
      if (err?.name === 'CastError') return NextResponse.json({ error: 'Not found.' }, { status: 404 });
      if (err?.name === 'ValidationError') return NextResponse.json({ error: err.message }, { status: 400 });
      console.error('[api]', request.method, new URL(request.url).pathname, err);
      return NextResponse.json({ error: 'Something went wrong on the server. Please try again.' }, { status: 500 });
    }
  };
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, 'The request body was not valid JSON.');
  }
}
