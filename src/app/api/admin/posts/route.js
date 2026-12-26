import Post from '@/models/Post';
import { handler, ok, readJson } from '@/lib/api';
import { postSchema, resolveSlug } from '@/lib/validators';
import { postFields } from '@/lib/admin-helpers';

export const GET = handler(async () => {
  const posts = await Post.find()
    .select('title slug status category publishedAt updatedAt')
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();
  return ok({ items: posts });
});

export const POST = handler(async ({ request, user }) => {
  const data = postSchema.parse(await readJson(request));
  const slug = await resolveSlug({ wanted: data.slug, title: data.title, kind: 'post' });
  const post = await Post.create({ ...postFields(data, user), slug });
  return ok({ item: post }, { status: 201 });
});
