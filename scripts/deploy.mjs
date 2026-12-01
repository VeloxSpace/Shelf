// Generate a deploy config from environment variables, then deploy.
// Reads DEPLOY_D1_DATABASE_ID and DEPLOY_KV_NAMESPACE_ID, fills them into
// wrangler.toml placeholders, writes wrangler.deploy.toml (gitignored),
// runs the D1 migration and deploys with that config.
// Set DRY_RUN=1 to only generate the config and run a dry-run deploy.
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const d1Id = process.env.DEPLOY_D1_DATABASE_ID;
const kvId = process.env.DEPLOY_KV_NAMESPACE_ID;
if (!d1Id || !kvId) {
  console.error('Missing DEPLOY_D1_DATABASE_ID or DEPLOY_KV_NAMESPACE_ID');
  process.exit(1);
}

let toml = readFileSync('wrangler.toml', 'utf8');
toml = toml.replace('__DEPLOY_D1_DATABASE_ID__', d1Id);
toml = toml.replace('__DEPLOY_KV_NAMESPACE_ID__', kvId);
writeFileSync('wrangler.deploy.toml', toml);
console.log('Wrote wrangler.deploy.toml');

const dry = process.env.DRY_RUN === '1';
if (!dry) {
  execSync('npx wrangler d1 migrations apply DB --remote --config wrangler.deploy.toml', { stdio: 'inherit' });
}
execSync(`npx wrangler deploy --config wrangler.deploy.toml${dry ? ' --dry-run' : ''}`, { stdio: 'inherit' });
// Test push: verify Workers Builds auto-deploy with build variables set.
