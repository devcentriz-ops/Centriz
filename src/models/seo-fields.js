import mongoose from 'mongoose';

// SEO settings stored on every page and blog post.
export const SeoSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' }, // SEO title
    description: { type: String, default: '' }, // meta description
    image: { type: String, default: '' }, // sharing image (Open Graph / Twitter)
    noindex: { type: Boolean, default: false },
    nofollow: { type: Boolean, default: false },
    focusKeyword: { type: String, default: '' },
    keywords: { type: String, default: '' }, // secondary keywords, comma separated
    canonical: { type: String, default: '' }, // empty = the page's own address
    ogTitle: { type: String, default: '' },
    ogDescription: { type: String, default: '' },
    twitterCard: { type: String, default: 'summary_large_image' },
    schemaType: { type: String, default: '' }, // empty = automatic
  },
  { _id: false }
);