import mongoose from 'mongoose';
import { SeoSchema } from './seo-fields.js';

const PostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 200 },
    excerpt: { type: String, default: '', maxlength: 400 },
    cover: { type: String, default: '' },
    content: { type: String, default: '' }, // sanitised HTML from the editor
    author: { type: String, default: '' },
    category: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    publishedAt: { type: Date, default: null },
    seo: { type: SeoSchema, default: () => ({}) },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.models.Post || mongoose.model('Post', PostSchema);
