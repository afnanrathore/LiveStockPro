import { z } from 'zod';

const mobileEnvSchema = z.object({
  EXPO_PUBLIC_API_BASE_URL: z.url().default('http://localhost:3000'),
});

export const mobileEnv = mobileEnvSchema.parse({
  EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000',
});
