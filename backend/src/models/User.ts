import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  uid: string;
  dob: Date;
  phone: string;
  email: string;
  passwordHash: string;
  zkpPublicCommitment?: string;
  registrationIp?: string;
  registrationLocation?: string;
  registrationTimestamp: Date;
  otp?: string;
  otpExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    fullName: { type: String, required: true },
    uid: { type: String, required: true, unique: true },
    dob: { type: Date, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    zkpPublicCommitment: { type: String },
    registrationIp: { type: String },
    registrationLocation: { type: String },
    registrationTimestamp: { type: Date, default: Date.now },
    otp: { type: String },
    otpExpiry: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);
