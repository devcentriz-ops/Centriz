import { z } from 'zod';
import Media from '@/models/Media';
import { handler, ok, readJson, ApiError } from '@/lib/api';

export const PATCH = handler(async ({ request, params }) => {
  const { alt } = z.object({ alt: z.string().max(300) }).parse(await readJson(request));
  const media = await Media.findByIdAndUpdate(params.id, { $set: { alt } }, { returnDocument: 'after' }).lean();
  if (!media) throw new ApiError(404, 'Image not found.');
  return ok({ item: { ...media, url: `/api/media/${media._id}` } });
});

export const DELETE = handler(async ({ params }) => {
  const media = await Media.findByIdAndDelete(params.id);
  if (!media) throw new ApiError(404, 'Image not found.');
  return ok();
});
