import mongoose from 'mongoose';

// Addresses visitors asked for that do not exist (404). Used to spot broken links.
const NotFoundLogSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, unique: true, maxlength: 300 },
    hits: { type: Number, default: 0 },
    referrer: { type: String, default: '', maxlength: 500 }, // the page that linked here, when known
    lastHitAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.NotFoundLog || mongoose.model('NotFoundLog', NotFoundLogSchema);