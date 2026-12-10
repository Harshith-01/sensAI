import { z } from 'zod';

export const apiConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65_535).default(3001),
  CLIENT_ORIGIN: z.url(),
  MONGODB_URI: z.string().min(1).startsWith('mongodb://'),
  MONGODB_DATABASE: z.string().min(1),
});

export type ApiConfig = z.infer<typeof apiConfigSchema>;

export function validateApiConfig(configuration: Record<string, unknown>): ApiConfig {
  const parsed = apiConfigSchema.safeParse(configuration);

  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Invalid API configuration. Check: ${fields}`);
  }

  return parsed.data;
}
