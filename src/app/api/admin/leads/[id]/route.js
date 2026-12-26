import { z } from 'zod';
import Lead, { LEAD_STATUSES } from '@/models/Lead';
import { handler, ok, readJson, ApiError } from '@/lib/api';

const patchSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  notes: z.string().max(4000).optional(),
});

export const PATCH = handler(async ({ request, params }) => {
  const data = patchSchema.parse(await readJson(request));
  const lead = await Lead.findByIdAndUpdate(params.id, { $set: data }, { returnDocument: 'after' }).lean();
  if (!lead) throw new ApiError(404, 'Enquiry not found.');
  return ok({ item: lead });
});

export const DELETE = handler(async ({ params }) => {
  const lead = await Lead.findByIdAndDelete(params.id);
  if (!lead) throw new ApiError(404, 'Enquiry not found.');
  return ok();
});
