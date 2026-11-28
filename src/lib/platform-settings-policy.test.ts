import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const migration = readFileSync(
  resolve(process.cwd(), 'drizzle/migrations/0007_restrict_public_platform_settings.sql'),
  'utf8',
);

describe('platform settings access', () => {
  it('limits public reads to the single published settings record', () => {
    expect(migration).toContain('ALTER POLICY settings_read ON public.platform_settings USING (id = true);');
    expect(migration).not.toMatch(/USING\s*\(\s*true\s*\)/i);
  });
});
