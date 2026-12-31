// Writes the account emails to supabase/templates/ from src/lib/notify/auth-emails.ts.
// Run: npm run emails. It only writes files; putting them live is a separate step (README).
import { mkdirSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

// Node runs TypeScript by itself, but doesn't know "@/" or imports without an ending.
const src = new URL('../src/', import.meta.url);
registerHooks({
  resolve(name, context, next) {
    if (name.startsWith('@/')) return next(new URL(`${name.slice(2)}.ts`, src).href, context);
    if (name.startsWith('./') && !/\.\w+$/.test(name)) return next(`${name}.ts`, context);
    return next(name, context);
  },
});

const { AUTH_EMAILS } = await import('../src/lib/notify/auth-emails.ts');
const out = new URL('../supabase/templates/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const { file, subject, html } of AUTH_EMAILS) {
  writeFileSync(new URL(`${file}.html`, out), html);
  console.log(`${file}.html | ${subject}`);
}
