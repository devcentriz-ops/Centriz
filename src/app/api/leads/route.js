import Lead from '@/models/Lead';
import { handler, ok, readJson, ApiError } from '@/lib/api';
import { leadSchema } from '@/lib/validators';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { getSettings } from '@/lib/content';
import { notifyNewLead } from '@/lib/mailer';

// Public endpoint used by every form on the website.
export const POST = handler(
  async ({ request }) => {
    if (Number(request.headers.get('content-length') || 0) > 50_000) throw new ApiError(413, 'That message is too long.');
    const data = leadSchema.parse(await readJson(request));

    // Bots fill in the hidden "website" field. Pretend it worked and store nothing.
    if (data.website) return ok();

    if (!data.phone && !data.email) throw new ApiError(400, 'Add a phone number or an email address so we can reply.');

    const limit = rateLimit(`lead:${clientIp(request)}`, { limit: 6, windowMs: 10 * 60 * 1000 });
    if (!limit.ok) throw new ApiError(429, 'You have sent several enquiries in a short time. Please try again in a few minutes.');

    const { website, ...fields } = data;
    const lead = await Lead.create(fields);

    // Email is best-effort: the enquiry is already saved in the dashboard.
    const settings = await getSettings();
    await notifyNewLead(lead.toObject(), settings);

    return ok({ ok: true }, { status: 201 });
  },
  { auth: false }
);
