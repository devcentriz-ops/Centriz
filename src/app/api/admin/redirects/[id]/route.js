import Redirect from '@/models/Redirect';
import { handler, ok, readJson, ApiError } from '@/lib/api';
import { clearRedirectCache, parseRedirect } from '@/lib/redirects';

export const PUT = handler(async ({ request, params }) => {
  const item = await Redirect.findByIdAndUpdate(params.id, { $set: parseRedirect(await readJson(request)) }, { returnDocument: 'after' }).lean();
  if (!item) throw new ApiError(404, 'Redirect not found.');
  clearRedirectCache();
  return ok({ item });
});

export const DELETE = handler(async ({ params }) => {
  const item = await Redirect.findByIdAndDelete(params.id);
  if (!item) throw new ApiError(404, 'Redirect not found.');
  clearRedirectCache();
  return ok();
});