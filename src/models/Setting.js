import mongoose from 'mongoose';

// A single document (key: "site") holds every site-wide setting.
// Its shape is defined by src/lib/settings-defaults.js
const SettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.models.Setting || mongoose.model('Setting', SettingSchema);
