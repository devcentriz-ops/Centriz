import mongoose from 'mongoose';

export const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost'];

const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true, maxlength: 120 },
    email: { type: String, default: '', trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    company: { type: String, default: '', trim: true, maxlength: 160 },
    service: { type: String, default: '', trim: true, maxlength: 160 },
    message: { type: String, default: '', maxlength: 4000 },
    // Which form it came from: contact | calculator | callback | package
    source: { type: String, default: 'contact', maxlength: 40 },
    // The page the visitor was on
    page: { type: String, default: '', maxlength: 300 },
    // Extra answers (cost calculator etc.) as label → value
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    status: { type: String, enum: LEAD_STATUSES, default: 'new', index: true },
    notes: { type: String, default: '', maxlength: 4000 },
  },
  { timestamps: true, minimize: false }
);

LeadSchema.index({ createdAt: -1 });

export default mongoose.models.Lead || mongoose.model('Lead', LeadSchema);
