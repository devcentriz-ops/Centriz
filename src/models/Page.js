import mongoose from 'mongoose';
import { SeoSchema } from './seo-fields.js';

const PageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    // "home" is the front page. Slugs may contain slashes for nested URLs.
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 200 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    // Each block: { id, type, hidden, data }. See src/blocks/registry.js
    blocks: { type: [mongoose.Schema.Types.Mixed], default: [] },
    seo: { type: SeoSchema, default: () => ({}) },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.models.Page || mongoose.model('Page', PageSchema);
