import Page from '@/models/Page';
import { handler, ok, readJson, ApiError } from '@/lib/api';
import { pageSchema, resolveSlug } from '@/lib/validators';
import { cleanBlocks } from '@/lib/sanitize';
import { newBlockId } from '@/blocks/registry';

export const GET = handler(async () => {
  const pages = await Page.find().select('title slug status updatedAt').sort({ updatedAt: -1 }).lean();
  return ok({ items: pages });
});

export const POST = handler(async ({ request }) => {
  const body = await readJson(request);

  // Duplicate an existing page as a new draft
  if (body?.duplicateOf) {
    const source = await Page.findById(body.duplicateOf).lean();
    if (!source) throw new ApiError(404, 'The page to copy was not found.');
    let slug = `${source.slug === 'home' ? 'home-copy' : `${source.slug}-copy`}`;
    for (let i = 2; await Page.exists({ slug }); i += 1) slug = `${source.slug}-copy-${i}`;
    const copy = await Page.create({
      title: `${source.title} (copy)`,
      slug: await resolveSlug({ wanted: slug, kind: 'page' }),
      status: 'draft',
      blocks: (source.blocks || []).map((b) => ({ ...b, id: newBlockId() })),
      seo: source.seo,
    });
    return ok({ item: copy }, { status: 201 });
  }

  const data = pageSchema.parse(body);
  const slug = await resolveSlug({ wanted: data.slug, title: data.title, kind: 'page' });
  const page = await Page.create({ ...data, slug, blocks: cleanBlocks(data.blocks) });
  return ok({ item: page }, { status: 201 });
});
