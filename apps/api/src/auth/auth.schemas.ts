import { type Model, type Types } from 'mongoose';
import { Schema } from 'mongoose';

export const LEARNER_MODEL = 'Learner';
export const SESSION_MODEL = 'Session';

export interface LearnerDocument {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  displayName: string;
  targetLevel: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  dailyGoalMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionDocument {
  _id: Types.ObjectId;
  learnerId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type LearnerModel = Model<LearnerDocument>;
export type SessionModel = Model<SessionDocument>;

export const LearnerSchema = new Schema<LearnerDocument>(
  {
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, required: true },
    targetLevel: {
      type: String,
      enum: ['N5', 'N4', 'N3', 'N2', 'N1'],
      default: 'N5',
      required: true,
    },
    dailyGoalMinutes: { type: Number, min: 5, max: 180, default: 20, required: true },
  },
  { timestamps: true },
);

export const SessionSchema = new Schema<SessionDocument>(
  {
    learnerId: { type: Schema.Types.ObjectId, ref: LEARNER_MODEL, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true, expires: 0, index: true },
  },
  { timestamps: true },
);
