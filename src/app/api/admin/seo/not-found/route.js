import NotFoundLog from '@/models/NotFoundLog';
import { handler, ok } from '@/lib/api';

// The 404 log: addresses visitors asked for that do not exist.
export const GET = handler(async () => {
  const items = await NotFoundLog.find().sort({ hits: -1, lastHitAt: -1 }).limit(200).lean();
  return ok({ items });
});

// DELETE ?id=…  removes one entry;  DELETE with no id clears the log.
export const DELETE = handler(async ({ request }) => {
  const id = new URL(request.url).searchParams.get('id');
  if (id) await NotFoundLog.findByIdAndDelete(id);
  else await NotFoundLog.deleteMany({});
  return ok();
});