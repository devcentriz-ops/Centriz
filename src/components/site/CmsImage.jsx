import { mediaMetaFor } from '@/lib/media-meta';

/**
 * An <img> for a picture from the media library. Its ALT text and title are
 * filled in from the library (Admin → SEO → Image SEO); `alt` is the fallback.
 */
export async function CmsImage({ src, alt = '', ...props }) {
  if (!src) return null;
  const meta = await mediaMetaFor(src);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={meta?.alt || alt} title={meta?.title || undefined} {...props} />;
}