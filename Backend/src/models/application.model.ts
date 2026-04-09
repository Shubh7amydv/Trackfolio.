import { Schema, model, type Types } from 'mongoose';

export type ApplicationStatus = 'Applied' | 'Phone Screen' | 'Interview' | 'Offer' | 'Rejected';

export interface SalaryRange {
  min?: number;
  max?: number;
  currency?: string;
}

export interface JobApplicationDocument {
  _id: Types.ObjectId | string;
  user: Types.ObjectId;
  company: string;
  role: string;
  jdLink?: string;
  jdText?: string;
  notes?: string;
  dateApplied: Date;
  status: ApplicationStatus;
  salaryRange?: SalaryRange | null;
  location?: string;
  seniority?: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  resumeSuggestions: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const salaryRangeSchema = new Schema<SalaryRange>(
  {
    min: Number,
    max: Number,
    currency: String,
  },
  { _id: false }
);

const jobApplicationSchema = new Schema<JobApplicationDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    jdLink: {
      type: String,
      trim: true,
    },
    jdText: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    dateApplied: {
      type: Date,
      required: true,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    salaryRange: {
      type: salaryRangeSchema,
      default: null,
    },
    location: {
      type: String,
      trim: true,
    },
    seniority: {
      type: String,
      trim: true,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    niceToHaveSkills: {
      type: [String],
      default: [],
    },
    resumeSuggestions: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export const JobApplicationModel = model<JobApplicationDocument>('JobApplication', jobApplicationSchema);
