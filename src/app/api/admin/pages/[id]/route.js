import Page from '@/models/Page';
import { handler, ok, readJson, ApiError } from '@/lib/api';
import { pageSchema, resolveSlug } from '@/lib/validators';
import { cleanBlocks } from '@/lib/sanitize';

export const GET = handler(async ({ params }) => {
  const page = await Page.findById(params.id).lean();
  if (!page) throw new ApiError(404, 'Page not found.');
  return ok({ item: page });
});

export const PUT = handler(async ({ request, params }) => {
  const page = await Page.findById(params.id);
  if (!page) throw new ApiError(404, 'Page not found.');

  const data = pageSchema.parse(await readJson(request));

  if (page.slug === 'home') {
    // The front page keeps its address and cannot be unpublished by accident.
    data.slug = 'home';
  } else {
    data.slug = await resolveSlug({ wanted: data.slug, title: data.title, kind: 'page', currentId: page._id });
    if (data.slug === 'home') throw new ApiError(409, 'There is already a front page.');
  }

  page.title = data.title;
  page.slug = data.slug;
  page.status = data.status;
  page.seo = data.seo;
  page.blocks = cleanBlocks(data.blocks);
  page.markModified('blocks');
  await page.save();

  return ok({ item: page });
});

export const DELETE = handler(async ({ params }) => {
  const page = await Page.findById(params.id);
  if (!page) throw new ApiError(404, 'Page not found.');
  if (page.slug === 'home') throw new ApiError(400, 'The front page cannot be deleted. Edit its sections instead.');
  await page.deleteOne();
  return ok();
});
