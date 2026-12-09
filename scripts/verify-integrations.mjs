import fs from 'node:fs';
import path from 'node:path';

function loadDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const env = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const index = trimmed.indexOf('=');
    env[trimmed.slice(0, index)] = trimmed.slice(index + 1).replace(/^['"]|['"]$/g, '');
  }
  return env;
}

const env = { ...loadDotEnv(path.join(process.cwd(), '.env')), ...process.env };
const username = env.API_SERVICEMONSTER_USERNAME || env.SERVICEMONSTER_API_USERNAME;
const password = env.API_SERVICEMONSTER_PASSWORD || env.SERVICEMONSTER_API_PASSWORD;
const baseUrl = (env.SERVICEMONSTER_API_URL || env.API_SERVICEMONSTER_URL || 'https://api.servicemonster.net')
  .replace(/\/$/, '')
  .replace(/\/v1$/i, '')
  .replace('api.servicemonster.com', 'api.servicemonster.net')
  .replace('api.service-monster.com', 'api.servicemonster.net');

let failures = 0;

console.log('Integration verification');

if (!username || !password) {
  failures += 1;
  console.error('✗ ServiceMonster: credentials missing');
} else {
  try {
    const token = Buffer.from(`${username}:${password}`).toString('base64');
    const response = await fetch(`${baseUrl}/v1/accounts?$top=1`, {
      headers: { Accept: 'application/json', Authorization: `Basic ${token}` },
      signal: AbortSignal.timeout(15000),
    });
    if (response.ok) {
      console.log(`✓ ServiceMonster: authenticated account read succeeded (${response.status}) at ${baseUrl}`);

      const routesResponse = await fetch(`${baseUrl}/v1/routes?$top=50`, {
        headers: { Accept: 'application/json', Authorization: `Basic ${token}` },
        signal: AbortSignal.timeout(15000),
      });
      if (routesResponse.ok) {
        const routesPayload = await routesResponse.json().catch(() => ({}));
        const activeRoutes = (routesPayload.items || []).filter((route) => route.active).length;
        console.log(`✓ ServiceMonster: route read succeeded; ${activeRoutes} active route(s) available for booking calculations`);
      } else {
        failures += 1;
        console.error(`✗ ServiceMonster: route read failed (${routesResponse.status})`);
      }

      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const schedulingResponse = await fetch(`${baseUrl}/v1/scheduling?startDate=${tomorrow}&endDate=${tomorrow}`, {
        headers: { Accept: 'application/json', Authorization: `Basic ${token}` },
        signal: AbortSignal.timeout(15000),
      });
      if (schedulingResponse.ok) {
        console.log('✓ ServiceMonster: scheduling read succeeded');
      } else {
        failures += 1;
        console.error(`✗ ServiceMonster: scheduling read failed (${schedulingResponse.status})`);
      }
    } else {
      failures += 1;
      console.error(`✗ ServiceMonster: authenticated account read failed (${response.status})`);
    }
  } catch (error) {
    failures += 1;
    console.error(`✗ ServiceMonster: ${error instanceof Error ? error.message : 'connection failed'}`);
  }
}

if (!env.RESEND_API_KEY) {
  console.warn('⚠ Resend: RESEND_API_KEY missing; commercial/contact notification emails will fail until configured');
} else {
  console.log('✓ Resend: API key present');
}

if (!env.RESEND_FROM_EMAIL || env.RESEND_FROM_EMAIL === 'onboarding@resend.dev') {
  console.warn('⚠ Resend: RESEND_FROM_EMAIL is missing or still uses the Resend onboarding sender; configure a verified production sender');
} else {
  console.log('✓ Resend: production sender configured');
}

if (env.SERVICEMONSTER_DRY_RUN === 'true') {
  console.warn('⚠ ServiceMonster: dry-run mode enabled; website leads will not be created in ServiceMonster');
}

if (failures > 0) process.exit(1);
console.log('Integration verification completed');
