import { NextResponse } from 'next/server';
import { getServiceMonsterResidentialAvailability } from '@/lib/service-monster';
import { consumeRateLimit } from '@/lib/security/rate-limit';

type CacheEntry = { expires: number; value: unknown };
const availabilityCache = new Map<string, CacheEntry>();

export async function GET(request: Request) {
  const rateLimit = await consumeRateLimit({
    action: "public-availability",
    windowSeconds: 60,
    max: 60,
    requestHeaders: request.headers,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many availability requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || '';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'date must use YYYY-MM-DD format' }, { status: 400 });
  }

  const requestedDate = new Date(`${date}T12:00:00Z`);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const maxDate = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000);
  if (Number.isNaN(requestedDate.getTime()) || requestedDate < today || requestedDate > maxDate) {
    return NextResponse.json({ error: 'date must be within the next 60 days' }, { status: 400 });
  }

  const now = Date.now();
  const cached = availabilityCache.get(date);
  if (cached && cached.expires > now) {
    return NextResponse.json(cached.value, { status: 200, headers: { "Cache-Control": "private, max-age=30" } });
  }

  try {
    const timeSlots = await getServiceMonsterResidentialAvailability(date, 3);
    const value = { timeSlots };
    availabilityCache.set(date, { expires: now + 60_000, value });
    return NextResponse.json(value, { status: 200, headers: { "Cache-Control": "private, max-age=30" } });
  } catch (error) {
    console.error('Availability API error:', error);
    return NextResponse.json(
      { error: 'Failed to check availability' },
      { status: 502 },
    );
  }
}
