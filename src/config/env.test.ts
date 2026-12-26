import { describe, expect, it } from 'vitest';
import { z } from 'zod';

const mobileEnvSchema = z.object({
  EXPO_PUBLIC_API_BASE_URL: z.url().default('http://localhost:3000'),
});

describe('mobile environment', () => {
  it('defaults the API base URL for local development', () => {
    expect(mobileEnvSchema.parse({}).EXPO_PUBLIC_API_BASE_URL).toBe('http://localhost:3000');
  });
});
