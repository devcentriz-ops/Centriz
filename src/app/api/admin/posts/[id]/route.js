import Post from '@/models/Post';
import { handler, ok, readJson, ApiError } from '@/lib/api';
import { postSchema, resolveSlug } from '@/lib/validators';
import { postFields } from '@/lib/admin-helpers';

export const GET = handler(async ({ params }) => {
  const post = await Post.findById(params.id).lean();
  if (!post) throw new ApiError(404, 'Post not found.');
  return ok({ item: post });
});

export const PUT = handler(async ({ request, params, user }) => {
  const post = await Post.findById(params.id);
  if (!post) throw new ApiError(404, 'Post not found.');

  const data = postSchema.parse(await readJson(request));
  const slug = await resolveSlug({ wanted: data.slug, title: data.title, kind: 'post', currentId: post._id });

  Object.assign(post, postFields(data, user), { slug });
  await post.save();
  return ok({ item: post });
});

export const DELETE = handler(async ({ params }) => {
  const post = await Post.findByIdAndDelete(params.id);
  if (!post) throw new ApiError(404, 'Post not found.');
  return ok();
});
