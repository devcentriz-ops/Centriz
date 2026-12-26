import Media from '@/models/Media';
import { handler, ApiError } from '@/lib/api';

// Serves an uploaded image. URLs never change, so browsers may cache them for a year.
export const GET = handler(
  async ({ params }) => {
    const media = await Media.findById(params.id).select('+data').lean();
    if (!media) throw new ApiError(404, 'Image not found.');

    // With .lean() the binary field arrives as a BSON Binary; unwrap it.
    const raw = media.data?.buffer ?? media.data;
    const body = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);

    return new Response(body, {
      headers: {
        'Content-Type': media.mime,
        'Content-Length': String(body.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': `inline; filename="${encodeURIComponent(media.filename)}"`,
        // SVGs can carry scripts; this stops them running if the file is opened directly.
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        'X-Content-Type-Options': 'nosniff',
      },
    });
  },
  { auth: false }
);
