import Redirect from '@/models/Redirect';
import { handler, ok, readJson } from '@/lib/api';
import { clearRedirectCache, parseRedirect } from '@/lib/redirects';

export const GET = handler(async () => {
  const items = await Redirect.find().sort({ createdAt: -1 }).lean();
  return ok({ items });
});

export const POST = handler(async ({ request }) => {
  const item = await Redirect.create(parseRedirect(await readJson(request)));
  clearRedirectCache();
  return ok({ item }, { status: 201 });
});