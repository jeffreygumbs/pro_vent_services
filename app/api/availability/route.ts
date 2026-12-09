import { NextResponse } from 'next/server';
import { getServiceMonsterResidentialAvailability } from '@/lib/service-monster';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || '';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'date must use YYYY-MM-DD format' }, { status: 400 });
  }

  try {
    const timeSlots = await getServiceMonsterResidentialAvailability(date, 3);
    return NextResponse.json({ timeSlots }, { status: 200 });
  } catch (error) {
    console.error('Availability API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to check availability' },
      { status: 502 },
    );
  }
}
