import mongoose from 'mongoose';

const queueTokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  patientName: { type: String, required: true },
  currentDepartment: { type: String, required: true },
  status: {
    type: String,
    enum: ['WAITING', 'CALLED', 'HELD', 'COMPLETED'],
    default: 'WAITING'
  },
  history: [{ department: String, action: String, at: { type: Date, default: Date.now } }]
}, { timestamps: true });

export const QueueToken = mongoose.model('QueueToken', queueTokenSchema);
