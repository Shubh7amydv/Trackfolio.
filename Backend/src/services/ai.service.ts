import OpenAI from 'openai';
import { z } from 'zod';
import { env } from '../config/env';

export const jobDetailsSchema = z.object({
  companyName: z.string().min(1),
  role: z.string().min(1),
  requiredSkills: z.array(z.string()).min(1),
  niceToHaveSkills: z.array(z.string()).min(1),
  seniority: z.string().min(1),
  location: z.string().min(1),
});

export type ParsedJobDetails = z.infer<typeof jobDetailsSchema>;

const suggestionsSchema = z.object({
  suggestions: z.array(z.string().min(1)).min(3).max(5),
});

const openAiClient = env.openAiApiKey ? new OpenAI({ apiKey: env.openAiApiKey }) : null;

const commonSkills = [
  'TypeScript',
  'JavaScript',
  'React',
  'Node.js',
  'Express',
  'MongoDB',
  'REST APIs',
  'GraphQL',
  'PostgreSQL',
  'Next.js',
  'Tailwind CSS',
  'Docker',
  'AWS',
  'Testing',
  'System Design',
  'CI/CD',
  'OpenAI',
  'AI',
];

function unique(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function summaryFromText(jobDescription: string): string {
  return jobDescription
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(' ')
    .slice(0, 220);
}

function fallbackParse(jobDescription: string): ParsedJobDetails {
  const lowered = jobDescription.toLowerCase();
  const requiredSkills = unique(commonSkills.filter((skill) => lowered.includes(skill.toLowerCase())));
  const roleMatch =
    jobDescription.match(/(?:for|role|position|opening for)\s+(.{3,80}?)(?:\.|\n|at\s)/i) ||
    jobDescription.match(/^(.*?)(?: at |\n)/i);
  const companyMatch = jobDescription.match(/(?:at|with)\s+([A-Z][\w&.-]*(?:\s+[A-Z][\w&.-]*){0,4})/);
  const locationMatch = jobDescription.match(/(remote|hybrid|onsite|[A-Z][a-z]+,\s?[A-Z]{2}|[A-Z][a-z]+,\s?[A-Z][a-z]+)/i);

  const inferredRole = roleMatch?.[1]?.replace(/is hiring|we are hiring|seeking|looking for/i, '').trim();
  const companyName = companyMatch?.[1]?.trim() || 'Unknown Company';

  return {
    companyName,
    role: inferredRole || 'Software Engineer',
    requiredSkills: requiredSkills.length > 0 ? requiredSkills : ['Communication', 'Problem Solving', 'Ownership'],
    niceToHaveSkills: unique(['System Design', 'Testing', 'CI/CD', 'Cloud Deployment', 'Product Thinking'].filter((skill) => !requiredSkills.includes(skill))),
    seniority: /principal|staff|lead/i.test(lowered)
      ? 'Senior / Lead'
      : /junior|entry|associate/i.test(lowered)
        ? 'Junior / Entry'
        : 'Mid-level',
    location: locationMatch?.[1]?.trim() || 'Not specified',
  };
}

function fallbackSuggestions(parsedJob: ParsedJobDetails, jobDescription: string): string[] {
  const topSkills = parsedJob.requiredSkills.slice(0, 3).join(', ');
  const secondarySkills = parsedJob.niceToHaveSkills.slice(0, 2).join(', ');
  const summary = summaryFromText(jobDescription);

  return unique([
    `Led end-to-end delivery of ${parsedJob.role.toLowerCase()} initiatives by shipping production features with ${topSkills || 'the required stack'}.`,
    `Reduced delivery risk by introducing reusable patterns and tighter collaboration across design, product, and engineering for ${parsedJob.companyName}.`,
    `Improved reliability and maintainability through testing, clean architecture, and code review discipline across ${secondarySkills || 'adjacent platform skills'}.`,
    summary ? `Matched the role narrative in ${parsedJob.companyName} by emphasizing outcomes from recent work such as: ${summary}.` : '',
  ]).slice(0, 5);
}

async function requestStructuredJson<T>(prompt: string, schema: z.ZodType<T>): Promise<T> {
  if (!openAiClient) {
    throw new Error('OpenAI API key is missing');
  }

  const response = await openAiClient.chat.completions.create({
    model: env.openAiModel,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: 'You are a strict JSON generator for a job application tracker. Return only valid JSON.',
      },
      { role: 'user', content: prompt },
    ],
  });

  const content = response.choices[0]?.message?.content ?? '{}';
  const parsed = JSON.parse(content) as unknown;
  return schema.parse(parsed);
}

export async function parseJobDescription(jobDescription: string): Promise<ParsedJobDetails> {
  const prompt = [
    'Extract structured job application metadata from this job description.',
    'Return JSON with keys: companyName, role, requiredSkills, niceToHaveSkills, seniority, location.',
    'requiredSkills and niceToHaveSkills should each be arrays of 4 to 8 concise strings.',
    'If a field is unclear, make a best-effort inference from the text.',
    '',
    'Job description:',
    jobDescription,
  ].join('\n');

  try {
    return await requestStructuredJson(prompt, jobDetailsSchema);
  } catch {
    return fallbackParse(jobDescription);
  }
}

export async function generateResumeSuggestions(params: { jobDescription: string; parsedJob: ParsedJobDetails }): Promise<string[]> {
  const prompt = [
    'Write 3 to 5 highly specific resume bullet suggestions for the candidate applying to this role.',
    'Each bullet must be tailored to the job description and mention measurable impact patterns, not generic advice.',
    'Return JSON with a suggestions array containing 3 to 5 strings.',
    '',
    `Role: ${params.parsedJob.role}`,
    `Company: ${params.parsedJob.companyName}`,
    `Seniority: ${params.parsedJob.seniority}`,
    `Required skills: ${params.parsedJob.requiredSkills.join(', ')}`,
    `Nice-to-have skills: ${params.parsedJob.niceToHaveSkills.join(', ')}`,
    '',
    'Job description:',
    params.jobDescription,
  ].join('\n');

  try {
    const response = await requestStructuredJson(prompt, suggestionsSchema);
    return response.suggestions;
  } catch {
    return fallbackSuggestions(params.parsedJob, params.jobDescription);
  }
}
