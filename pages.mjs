import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const base = new URL(process.argv[2]);
if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
  throw new Error('Use a plain HTTP(S) base URL.');
}
if (!base.pathname.endsWith('/')) base.pathname += '/';
execFileSync(process.execPath, ['build.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, GUIDE_URL: base.href, SCHOOL_URL: new URL('school/', base).href, HELP_URL: new URL('help/', base).href },
});
rmSync('_site', { recursive: true, force: true });
cpSync('dist/guide', '_site', { recursive: true });
cpSync('dist/school', '_site/school', { recursive: true });
cpSync('dist/help', '_site/help', { recursive: true });
writeFileSync('_site/.nojekyll', '');
