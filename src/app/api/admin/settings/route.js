import Setting from '@/models/Setting';
import { handler, ok, readJson } from '@/lib/api';
import { mergeSettings } from '@/lib/settings-defaults';
import { cleanSettings } from '@/lib/validators';

export const GET = handler(async () => {
  const doc = await Setting.findOne({ key: 'site' }).lean();
  return ok({ settings: mergeSettings(doc?.data || {}) });
});

// The admin always sends the complete settings object.
export const PUT = handler(
  async ({ request }) => {
    const settings = cleanSettings(await readJson(request));
    await Setting.findOneAndUpdate({ key: 'site' }, { $set: { data: settings } }, { upsert: true });
    return ok({ settings });
  },
  { roles: ['admin'] }
);
