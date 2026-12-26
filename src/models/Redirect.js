import mongoose from 'mongoose';

// A 301 (permanent) or 302 (temporary) redirect from an old address to a new one.
const RedirectSchema = new mongoose.Schema(
  {
    from: { type: String, required: true, unique: true, trim: true, maxlength: 300 }, // normalised path, e.g. /old-page
    to: { type: String, required: true, trim: true, maxlength: 500 }, // a path or a full URL
    type: { type: Number, enum: [301, 302], default: 301 },
    active: { type: Boolean, default: true },
    note: { type: String, default: '', maxlength: 200 },
    hits: { type: Number, default: 0 },
    lastHitAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Redirect || mongoose.model('Redirect', RedirectSchema);