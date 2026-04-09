import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { z } from 'zod';
import { JobApplicationModel, type ApplicationStatus, type JobApplicationDocument } from '../models/application.model';

const statusValues = ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'] as const;

const salarySchema = z
  .object({
    min: z.number().int().nonnegative().optional(),
    max: z.number().int().nonnegative().optional(),
    currency: z.string().trim().min(1).optional(),
  })
  .partial();

const createApplicationSchema = z.object({
  company: z.string().trim().min(1),
  role: z.string().trim().min(1),
  jdLink: z.string().trim().optional(),
  jdText: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  dateApplied: z.string().optional(),
  status: z.enum(statusValues).optional(),
  salaryRange: salarySchema.optional(),
  location: z.string().trim().optional(),
  seniority: z.string().trim().optional(),
  requiredSkills: z.array(z.string().trim()).default([]),
  niceToHaveSkills: z.array(z.string().trim()).default([]),
  resumeSuggestions: z.array(z.string().trim()).default([]),
});

const updateApplicationSchema = createApplicationSchema.partial();

function parseId(id: string): Types.ObjectId | null {
  return Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : null;
}

function toApplicationResponse(application: JobApplicationDocument) {
  return {
    id: String(application._id),
    company: application.company,
    role: application.role,
    jdLink: application.jdLink,
    jdText: application.jdText,
    notes: application.notes,
    dateApplied: application.dateApplied,
    status: application.status,
    salaryRange: application.salaryRange,
    location: application.location,
    seniority: application.seniority,
    requiredSkills: application.requiredSkills,
    niceToHaveSkills: application.niceToHaveSkills,
    resumeSuggestions: application.resumeSuggestions,
    createdAt: application.createdAt,
    updatedAt: application.updatedAt,
  };
}

export async function listApplications(req: Request, res: Response): Promise<void> {
  const applications = await JobApplicationModel.find({ user: req.authUser?.userId }).sort({ dateApplied: -1, updatedAt: -1 });
  res.status(200).json({ applications: applications.map((application) => toApplicationResponse(application.toObject() as JobApplicationDocument)) });
}

export async function getApplication(req: Request, res: Response): Promise<void> {
  const id = parseId(String(req.params.id));

  if (!id) {
    res.status(400).json({ message: 'Invalid application id' });
    return;
  }

  const application = await JobApplicationModel.findOne({ _id: id, user: req.authUser?.userId });

  if (!application) {
    res.status(404).json({ message: 'Application not found' });
    return;
  }

  res.status(200).json({ application: toApplicationResponse(application.toObject() as JobApplicationDocument) });
}

export async function createApplication(req: Request, res: Response): Promise<void> {
  const parsed = createApplicationSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: 'Invalid application payload' });
    return;
  }

  const application = await JobApplicationModel.create({
    user: req.authUser?.userId,
    company: parsed.data.company,
    role: parsed.data.role,
    jdLink: parsed.data.jdLink || undefined,
    jdText: parsed.data.jdText,
    notes: parsed.data.notes,
    dateApplied: parsed.data.dateApplied ? new Date(parsed.data.dateApplied) : new Date(),
    status: parsed.data.status || 'Applied',
    salaryRange: parsed.data.salaryRange ?? null,
    location: parsed.data.location,
    seniority: parsed.data.seniority,
    requiredSkills: parsed.data.requiredSkills,
    niceToHaveSkills: parsed.data.niceToHaveSkills,
    resumeSuggestions: parsed.data.resumeSuggestions,
  });

  res.status(201).json({ application: toApplicationResponse(application.toObject() as JobApplicationDocument) });
}

export async function updateApplication(req: Request, res: Response): Promise<void> {
  const id = parseId(String(req.params.id));

  if (!id) {
    res.status(400).json({ message: 'Invalid application id' });
    return;
  }

  const parsed = updateApplicationSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: 'Invalid application payload' });
    return;
  }

  const application = await JobApplicationModel.findOneAndUpdate(
    { _id: id, user: req.authUser?.userId },
    {
      ...parsed.data,
      ...(parsed.data.dateApplied ? { dateApplied: new Date(parsed.data.dateApplied) } : {}),
      ...(parsed.data.jdLink === '' ? { jdLink: undefined } : {}),
    },
    { new: true }
  );

  if (!application) {
    res.status(404).json({ message: 'Application not found' });
    return;
  }

  res.status(200).json({ application: toApplicationResponse(application.toObject() as JobApplicationDocument) });
}

export async function updateApplicationStatus(req: Request, res: Response): Promise<void> {
  const id = parseId(String(req.params.id));

  if (!id) {
    res.status(400).json({ message: 'Invalid application id' });
    return;
  }

  const statusSchema = z.object({ status: z.enum(statusValues) });
  const parsed = statusSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: 'Invalid status' });
    return;
  }

  const application = await JobApplicationModel.findOneAndUpdate(
    { _id: id, user: req.authUser?.userId },
    { status: parsed.data.status },
    { new: true }
  );

  if (!application) {
    res.status(404).json({ message: 'Application not found' });
    return;
  }

  res.status(200).json({ application: toApplicationResponse(application.toObject() as JobApplicationDocument) });
}

export async function deleteApplication(req: Request, res: Response): Promise<void> {
  const id = parseId(String(req.params.id));

  if (!id) {
    res.status(400).json({ message: 'Invalid application id' });
    return;
  }

  const application = await JobApplicationModel.findOneAndDelete({ _id: id, user: req.authUser?.userId });

  if (!application) {
    res.status(404).json({ message: 'Application not found' });
    return;
  }

  res.status(200).json({ message: 'Application deleted' });
}

export async function getApplicationStats(req: Request, res: Response): Promise<void> {
  const applications = await JobApplicationModel.find({ user: req.authUser?.userId });
  const stats = statusValues.reduce<Record<ApplicationStatus, number>>((accumulator, status) => {
    accumulator[status] = applications.filter((application) => application.status === status).length;
    return accumulator;
  }, {
    Applied: 0,
    'Phone Screen': 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  });

  res.status(200).json({ stats });
}
