import mongoose from 'mongoose';

// Images are stored inside MongoDB so uploads survive on hosts with a
// read-only or temporary disk (Vercel, Render, Railway…).
const MediaSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, trim: true, maxlength: 200 },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
      alt: { type: String, default: '', maxlength: 300 },
    title: { type: String, default: '', maxlength: 300 },
    data: { type: Buffer, required: true, select: false },
  },
  { timestamps: true }
);

MediaSchema.index({ createdAt: -1 });

export default mongoose.models.Media || mongoose.model('Media', MediaSchema);
