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

const env = {
  ...loadDotEnv(path.join(process.cwd(), '..', '..', '.env')),
  ...loadDotEnv(path.join(process.cwd(), '.env')),
  ...process.env,
};
const username = env.API_SERVICEMONSTER_USERNAME || env.SERVICEMONSTER_API_USERNAME;
const password = env.API_SERVICEMONSTER_PASSWORD || env.SERVICEMONSTER_API_PASSWORD;
const baseUrl = (env.SERVICEMONSTER_API_URL || env.API_SERVICEMONSTER_URL || 'https://api.servicemonster.net')
  .replace(/\/$/, '')
  .replace(/\/v1$/i, '')
  .replace('api.servicemonster.com', 'api.servicemonster.net')
  .replace('api.service-monster.com', 'api.servicemonster.net');

let failures = 0;

console.log('Integration verification');


function checkRequired(name, { productionOnly = false } = {}) {
  if (productionOnly && process.env.NODE_ENV !== 'production') return;
  if (!env[name]) {
    failures += 1;
    console.error(`✗ Configuration: ${name} missing`);
  } else {
    console.log(`✓ Configuration: ${name} present`);
  }
}

function checkWarn(name, message) {
  if (!env[name]) console.warn(`⚠ ${message || `${name} missing`}`);
  else console.log(`✓ Configuration: ${name} present`);
}

checkRequired('DATABASE_URL');
checkRequired('BETTER_AUTH_SECRET');
checkRequired('NEXT_PUBLIC_TURNSTILE_SITE_KEY', { productionOnly: true });
checkRequired('TURNSTILE_SECRET_KEY', { productionOnly: true });
checkRequired('RESEND_API_KEY', { productionOnly: true });
checkRequired('RESEND_FROM_EMAIL', { productionOnly: true });
checkWarn('NEXT_PUBLIC_CLIENT_PORTAL_URL', 'Public portal link will be hidden until NEXT_PUBLIC_CLIENT_PORTAL_URL is configured');
checkRequired('RATE_LIMIT_SALT', { productionOnly: true });

if (env.BETTER_AUTH_URL && process.env.NODE_ENV === 'production' && !env.BETTER_AUTH_URL.startsWith('https://')) {
  failures += 1;
  console.error('✗ Configuration: BETTER_AUTH_URL must use HTTPS in production');
}
if (env.NEXT_PUBLIC_SITE_URL && process.env.NODE_ENV === 'production' && !env.NEXT_PUBLIC_SITE_URL.startsWith('https://')) {
  failures += 1;
  console.error('✗ Configuration: NEXT_PUBLIC_SITE_URL must use HTTPS in production');
}
if (env.NEXT_PUBLIC_CLIENT_PORTAL_URL && process.env.NODE_ENV === 'production' && !env.NEXT_PUBLIC_CLIENT_PORTAL_URL.startsWith('https://')) {
  failures += 1;
  console.error('✗ Configuration: NEXT_PUBLIC_CLIENT_PORTAL_URL must use HTTPS in production');
}

if (process.env.NODE_ENV === 'production' && env.BETTER_AUTH_SECRET && env.BETTER_AUTH_SECRET.length < 32) {
  failures += 1;
  console.error('✗ Configuration: BETTER_AUTH_SECRET must be at least 32 characters in production');
}
if (process.env.NODE_ENV === 'production' && env.RESEND_FROM_EMAIL === 'onboarding@resend.dev') {
  failures += 1;
  console.error('✗ Configuration: RESEND_FROM_EMAIL must be a verified production sender, not the Resend onboarding sender');
}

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
  if (process.env.NODE_ENV === 'production') {
    failures += 1;
    console.error('✗ ServiceMonster: dry-run mode must not be enabled in production');
  } else {
    console.warn('⚠ ServiceMonster: dry-run mode enabled; website leads will not be created in ServiceMonster');
  }
}


if (!env.STRIPE_SECRET_KEY) {
  if (process.env.NODE_ENV === 'production') {
    failures += 1;
    console.error('✗ Stripe: STRIPE_SECRET_KEY missing');
  } else {
    console.warn('⚠ Stripe: STRIPE_SECRET_KEY missing; client quote approval cannot create hosted invoices in production');
  }
} else {
  console.log('✓ Stripe: secret key present');
}
if (!env.STRIPE_WEBHOOK_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    failures += 1;
    console.error('✗ Stripe: STRIPE_WEBHOOK_SECRET missing');
  } else {
    console.warn('⚠ Stripe: STRIPE_WEBHOOK_SECRET missing; invoice payment status will not synchronize');
  }
} else {
  console.log('✓ Stripe: webhook secret present');
}

if (failures > 0) process.exit(1);
console.log('Integration verification completed');
