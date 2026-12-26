import { z } from 'zod';
import Media from '@/models/Media';
import { handler, ok, readJson, ApiError } from '@/lib/api';

const schema = z.object({
  alt: z.string().max(300).optional(), // ALT text
  title: z.string().max(300).optional(), // image title
});

export const PATCH = handler(async ({ request, params }) => {
  const data = schema.parse(await readJson(request));
  await Media.updateOne({ _id: params.id }, { $set: data });
  const media = await Media.findById(params.id).lean();
  if (!media) throw new ApiError(404, 'Image not found.');
  return ok({ item: { ...media, url: `/api/media/${media._id}` } });
});

export const DELETE = handler(async ({ params }) => {
  const media = await Media.findByIdAndDelete(params.id);
  if (!media) throw new ApiError(404, 'Image not found.');
  return ok();
});