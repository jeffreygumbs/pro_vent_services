'use server'

import { z } from 'zod';
import { getServiceMonsterResidentialAvailability } from '../service-monster';

const checkAvailabilitySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format'),
});

export type TimeSlot = {
  startTime: string;
  endTime: string;
  available: boolean;
};

export async function checkAvailability(
  date: string
): Promise<{ success: boolean; data?: { timeSlots: TimeSlot[] }; error?: string }> {
  try {
    const { date: dateKey } = checkAvailabilitySchema.parse({ date });
    const timeSlots = await getServiceMonsterResidentialAvailability(dateKey, 3);

    return { success: true, data: { timeSlots } };
  } catch (error) {
    console.error('Error checking ServiceMonster availability:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to check availability',
    };
  }
}
