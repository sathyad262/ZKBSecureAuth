import mongoose, { Schema, Document } from 'mongoose';

export interface ILoginHistory extends Document {
  uid: string;
  ipAddress: string;
  location: string;
  deviceInfo?: string;
  status: string; // e.g., 'SUCCESS', 'FAILED', 'REQUIRES_OTP'
  timestamp: Date;
}

const LoginHistorySchema: Schema = new Schema(
  {
    uid: { type: String, required: true, index: true },
    ipAddress: { type: String, required: true },
    location: { type: String, required: true },
    deviceInfo: { type: String },
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  }
);

export default mongoose.model<ILoginHistory>('LoginHistory', LoginHistorySchema);
