import mongoose from 'mongoose';
import { TV_MODES } from '../config/constants.js';

const settingSchema = new mongoose.Schema({
  tvMode: {
    type: String,
    enum: Object.values(TV_MODES),
    default: TV_MODES.MIRRORED
  },
  tvRouting: {
    tv1: { type: [String], default: ['Doctor', 'Counseling'] },
    tv2: { type: [String], default: ['Lab', 'Pharmacy'] }
  }
}, { timestamps: true });

export const Setting = mongoose.model('Setting', settingSchema);
