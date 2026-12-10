import { z } from 'zod';

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.string().min(1),
  database: z.literal('connected'),
  timestamp: z.iso.datetime(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const appConfigSchema = z.object({
  apiBaseUrl: z.url(),
  environment: z.enum(['development', 'test', 'staging', 'production']),
  features: z.record(z.string(), z.boolean()).default({}),
});

export type AppConfig = z.infer<typeof appConfigSchema>;

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    requestId: z.string().optional(),
    details: z.unknown().optional(),
  }),
});

export type ApiError = z.infer<typeof apiErrorSchema>;

export const jlptLevelSchema = z.enum(['N5', 'N4', 'N3', 'N2', 'N1']);
export type JlptLevel = z.infer<typeof jlptLevelSchema>;

export const learnerProfileSchema = z.object({
  id: z.string().min(1),
  email: z.email(),
  displayName: z.string().trim().min(1).max(80),
  targetLevel: jlptLevelSchema,
  dailyGoalMinutes: z.number().int().min(5).max(180),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type LearnerProfile = z.infer<typeof learnerProfileSchema>;

export const registerRequestSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(8).max(72),
  displayName: z.string().trim().min(1).max(80),
});

export type RegisterRequest = z.infer<typeof registerRequestSchema>;

export const loginRequestSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(72),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const updateLearnerProfileRequestSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  targetLevel: jlptLevelSchema,
  dailyGoalMinutes: z.number().int().min(5).max(180),
});

export type UpdateLearnerProfileRequest = z.infer<typeof updateLearnerProfileRequestSchema>;

export const authSessionResponseSchema = z.object({
  learner: learnerProfileSchema,
});

export type AuthSessionResponse = z.infer<typeof authSessionResponseSchema>;

export const vocabularyItemSchema = z.object({
  id: z.string().min(1),
  sourceId: z.string().min(1),
  level: jlptLevelSchema,
  kana: z.string().min(1),
  kanji: z.string().min(1).nullable(),
  meaning: z.string().min(1),
});

export type VocabularyItem = z.infer<typeof vocabularyItemSchema>;

export const vocabularyListResponseSchema = z.object({
  items: z.array(vocabularyItemSchema),
  total: z.number().int().nonnegative(),
  attribution: z.object({
    name: z.string().min(1),
    url: z.url(),
    licence: z.literal('CC BY-SA 4.0'),
    labelBasis: z.literal('waller-unofficial'),
  }),
});

export type VocabularyListResponse = z.infer<typeof vocabularyListResponseSchema>;

export const vocabularyQuerySchema = z.object({
  level: z.literal('N5').default('N5'),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export type VocabularyQuery = z.infer<typeof vocabularyQuerySchema>;

export function parseAppConfig(value: unknown): AppConfig {
  return appConfigSchema.parse(value);
}

export function parseHealthResponse(value: unknown): HealthResponse {
  return healthResponseSchema.parse(value);
}
