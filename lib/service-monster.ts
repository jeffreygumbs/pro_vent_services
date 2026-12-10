type ServiceMonsterWebLeadInput = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address1?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
  note?: string;
  source: string;
  leadSourceName?: string;
  services?: string;
  preferredTime?: string;
  selectedTime?: string;
  duration?: number;
  routeID?: string;
  notifyClient?: boolean;
};

type ServiceMonsterRoute = {
  routeID: string;
  active?: boolean;
  defaultJobDuration?: number;
};

type ServiceMonsterSchedulingItem = {
  routeID?: string;
  startDateTime?: string;
  endDateTime?: string;
  status?: string;
  itemType?: string;
};

export type ServiceMonsterTimeSlot = {
  startTime: string;
  endTime: string;
  available: boolean;
};

const DEFAULT_BOOKING_START_TIMES = ['09:30', '12:30'];
const DEFAULT_WORK_END_MINUTES = 17 * 60;
const DEFAULT_LEAD_TIME_MINUTES = 120;

function getServiceMonsterConfig() {
  const username = process.env.API_SERVICEMONSTER_USERNAME || process.env.SERVICEMONSTER_API_USERNAME;
  const password = process.env.API_SERVICEMONSTER_PASSWORD || process.env.SERVICEMONSTER_API_PASSWORD;
  const configuredUrl = process.env.SERVICEMONSTER_API_URL || process.env.API_SERVICEMONSTER_URL;
  const baseUrl = (configuredUrl || 'https://api.servicemonster.net')
    .replace(/\/$/, '')
    .replace(/\/v1$/i, '')
    .replace('api.servicemonster.com', 'api.servicemonster.net')
    .replace('api.service-monster.com', 'api.servicemonster.net');

  const dryRun = process.env.SERVICEMONSTER_DRY_RUN === 'true';
  if (process.env.NODE_ENV === 'production' && dryRun) {
    throw new Error('SERVICEMONSTER_DRY_RUN must not be enabled in production');
  }

  return {
    username,
    password,
    baseUrl,
    timeoutMs: Number.parseInt(process.env.SERVICEMONSTER_TIMEOUT_MS || '15000', 10) || 15000,
    dryRun,
  };
}

function getAuthorizationHeader(username: string, password: string) {
  return `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
}

async function serviceMonsterGet<T>(path: string): Promise<T> {
  const { username, password, baseUrl, timeoutMs } = getServiceMonsterConfig();

  if (!username || !password) {
    throw new Error('ServiceMonster API credentials are not configured');
  }

  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      Accept: 'application/json',
      Authorization: getAuthorizationHeader(username, password),
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new Error(`ServiceMonster request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

function getItems<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object' && Array.isArray((payload as { items?: unknown[] }).items)) {
    return (payload as { items: T[] }).items;
  }
  return [];
}

function parseTimeToMinutes(time: string) {
  const match = time.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function formatMinutes(minutes: number) {
  return `${Math.floor(minutes / 60).toString().padStart(2, '0')}:${(minutes % 60).toString().padStart(2, '0')}`;
}

function parseServiceMonsterDateTime(value?: string) {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return null;
  return {
    dateKey: `${match[1]}-${match[2]}-${match[3]}`,
    minutes: Number(match[4]) * 60 + Number(match[5]),
  };
}

function isBlockingScheduleItem(item: ServiceMonsterSchedulingItem) {
  const status = (item.status || '').toLowerCase();
  return !status.includes('cancel') && !status.includes('declin') && !status.includes('delet');
}

function getConfiguredStartTimes() {
  const configured = process.env.SERVICEMONSTER_BOOKING_START_TIMES;
  const values = (configured || DEFAULT_BOOKING_START_TIMES.join(','))
    .split(',')
    .map((value) => value.trim())
    .filter((value) => parseTimeToMinutes(value) !== null);

  return values.length > 0 ? values : DEFAULT_BOOKING_START_TIMES;
}

function getEdmontonNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Edmonton',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const hour = Number(values.hour) % 24;
  return {
    dateKey: `${values.year}-${values.month}-${values.day}`,
    minutes: hour * 60 + Number(values.minute),
  };
}

async function getActiveRoutes() {
  const payload = await serviceMonsterGet<unknown>('/v1/routes?$top=50');
  return getItems<ServiceMonsterRoute>(payload).filter((route) => route.active && route.routeID);
}

async function getSchedulingItems(dateKey: string) {
  const params = new URLSearchParams({ startDate: dateKey, endDate: dateKey });
  const payload = await serviceMonsterGet<unknown>(`/v1/scheduling?${params.toString()}`);
  return getItems<ServiceMonsterSchedulingItem>(payload).filter(isBlockingScheduleItem);
}

function routeIsFreeForWindow(
  routeID: string,
  items: ServiceMonsterSchedulingItem[],
  dateKey: string,
  startMinutes: number,
  endMinutes: number,
) {
  return !items.some((item) => {
    if (item.routeID !== routeID) return false;
    const start = parseServiceMonsterDateTime(item.startDateTime);
    const end = parseServiceMonsterDateTime(item.endDateTime);
    if (!start || !end) return false;

    // Jobs can cross midnight. Treat them as blocking the selected date if either endpoint is on that date.
    const itemStart = start.dateKey === dateKey ? start.minutes : 0;
    const itemEnd = end.dateKey === dateKey ? end.minutes : 24 * 60;
    return startMinutes < itemEnd && endMinutes > itemStart;
  });
}

export async function getServiceMonsterResidentialAvailability(
  dateKey: string,
  durationHours = 3,
): Promise<ServiceMonsterTimeSlot[]> {
  const [routes, items] = await Promise.all([
    getActiveRoutes(),
    getSchedulingItems(dateKey),
  ]);

  if (routes.length === 0) {
    throw new Error('No active ServiceMonster routes are configured');
  }

  const now = getEdmontonNow();
  const leadTimeMinutes = Number.parseInt(process.env.SERVICEMONSTER_BOOKING_LEAD_TIME_MINUTES || `${DEFAULT_LEAD_TIME_MINUTES}`, 10) || DEFAULT_LEAD_TIME_MINUTES;
  const workEndMinutes = Number.parseInt(process.env.SERVICEMONSTER_BOOKING_WORK_END_MINUTES || `${DEFAULT_WORK_END_MINUTES}`, 10) || DEFAULT_WORK_END_MINUTES;
  const durationMinutes = Math.max(60, Math.round(durationHours * 60));

  return getConfiguredStartTimes().flatMap((startTime) => {
    const startMinutes = parseTimeToMinutes(startTime);
    if (startMinutes === null) return [];

    const endMinutes = startMinutes + durationMinutes;
    if (endMinutes > workEndMinutes) return [];
    if (dateKey === now.dateKey && startMinutes < now.minutes + leadTimeMinutes) return [];

    const hasFreeRoute = routes.some((route) =>
      routeIsFreeForWindow(route.routeID, items, dateKey, startMinutes, endMinutes),
    );

    return hasFreeRoute
      ? [{
          startTime,
          endTime: formatMinutes(endMinutes),
          available: true,
        }]
      : [];
  });
}

export async function findServiceMonsterRouteForSlot(
  dateKey: string,
  startTime: string,
  durationHours: number,
) {
  const startMinutes = parseTimeToMinutes(startTime);
  if (startMinutes === null || !getConfiguredStartTimes().includes(startTime)) return null;

  const workEndMinutes = Number.parseInt(process.env.SERVICEMONSTER_BOOKING_WORK_END_MINUTES || `${DEFAULT_WORK_END_MINUTES}`, 10) || DEFAULT_WORK_END_MINUTES;
  const endMinutes = startMinutes + Math.max(60, Math.round(durationHours * 60));
  if (endMinutes > workEndMinutes) return null;

  const [routes, items] = await Promise.all([
    getActiveRoutes(),
    getSchedulingItems(dateKey),
  ]);

  const route = routes.find((candidate) =>
    routeIsFreeForWindow(candidate.routeID, items, dateKey, startMinutes, endMinutes),
  );

  return route?.routeID ?? null;
}

export async function submitServiceMonsterWebLead(input: ServiceMonsterWebLeadInput) {
  const { username, password, baseUrl, timeoutMs, dryRun } = getServiceMonsterConfig();

  if (!username || !password) {
    throw new Error('ServiceMonster API credentials are not configured');
  }

  const payload: Record<string, string | boolean | number> = {
    customerFirstName: input.firstName.slice(0, 64),
    customerLastName: input.lastName.slice(0, 64),
    phone: input.phone.slice(0, 32),
    email: input.email.slice(0, 128),
    note: (input.note || '').slice(0, 4000),
    source: input.source.slice(0, 64),
    notifyClient: input.notifyClient ?? false,
  };

  if (input.address1) payload.address1 = input.address1.slice(0, 64);
  if (input.city) payload.city = input.city.slice(0, 64);
  if (input.province) payload.state = input.province.slice(0, 64);
  if (input.postalCode) payload.zip = input.postalCode.slice(0, 32);
  if (input.country) payload.country = input.country.slice(0, 64);
  if (input.leadSourceName) payload.leadSourceName = input.leadSourceName.slice(0, 64);
  if (input.services) payload.services = input.services.slice(0, 256);
  if (input.preferredTime) payload.preferredTime = input.preferredTime.slice(0, 64);
  if (input.selectedTime) payload.selectedTime = input.selectedTime;
  if (input.duration) payload.duration = Math.round(input.duration * 100) / 100;
  if (input.routeID) payload.routeID = input.routeID;

  if (dryRun) {
    console.info('ServiceMonster dry-run web lead validated', {
      source: payload.source,
      services: payload.services,
      hasSelectedTime: Boolean(payload.selectedTime),
      hasRoute: Boolean(payload.routeID),
    });
    return { dryRun: true };
  }

  const response = await fetch(`${baseUrl}/v1/webleads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: getAuthorizationHeader(username, password),
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    const responseText = await response.text().catch(() => '');
    throw new Error(`ServiceMonster lead submission failed (${response.status})${responseText ? `: ${responseText.slice(0, 180)}` : ''}`);
  }

  return response.json().catch(() => null);
}

export async function verifyServiceMonsterConnection() {
  const { username, password, baseUrl, timeoutMs } = getServiceMonsterConfig();

  if (!username || !password) {
    return { ok: false, status: 0, error: 'ServiceMonster API credentials are not configured' };
  }

  try {
    const response = await fetch(`${baseUrl}/v1/accounts?$top=1`, {
      headers: {
        Accept: 'application/json',
        Authorization: getAuthorizationHeader(username, password),
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });

    return { ok: response.ok, status: response.status };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      error: error instanceof Error ? error.message : 'ServiceMonster connection failed',
    };
  }
}
