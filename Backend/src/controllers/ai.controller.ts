import type { Request, Response } from 'express';
import { z } from 'zod';
import { generateResumeSuggestions, parseJobDescription } from '../services/ai.service';

const parseSchema = z.object({
  jobDescription: z.string().trim().min(40),
});

const suggestionsSchema = z.object({
  jobDescription: z.string().trim().min(40),
  parsedJob: z.object({
    companyName: z.string().min(1),
    role: z.string().min(1),
    requiredSkills: z.array(z.string()),
    niceToHaveSkills: z.array(z.string()),
    seniority: z.string().min(1),
    location: z.string().min(1),
  }),
});

export async function parseJobDescriptionController(req: Request, res: Response): Promise<void> {
  const parsed = parseSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: 'A job description is required' });
    return;
  }

  const result = await parseJobDescription(parsed.data.jobDescription);
  res.status(200).json({ parsedJob: result });
}

export async function resumeSuggestionsController(req: Request, res: Response): Promise<void> {
  const parsed = suggestionsSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: 'Parsed job data is required' });
    return;
  }

  const suggestions = await generateResumeSuggestions({
    jobDescription: parsed.data.jobDescription,
    parsedJob: parsed.data.parsedJob,
  });

  res.status(200).json({ suggestions });
}
