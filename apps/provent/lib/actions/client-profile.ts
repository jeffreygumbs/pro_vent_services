'use server'

import { z } from 'zod';
import { mutateStore } from '../portal/store';
import { getServerSession, sessionUser } from '../auth/server-session';

const addressSchema = z.object({
  street: z.string().trim().min(3).max(120),
  street2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2).max(80),
  province: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(5).max(16),
  country: z.string().trim().max(80).optional(),
});

const profileSchema = z.object({
  email: z.string().trim().email().max(254),
  name: z.string().trim().min(2).max(100),
  company: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(32).optional(),
  address: addressSchema,
});

export type AddressInput = z.infer<typeof addressSchema>;

export async function saveClientProfile(input: z.infer<typeof profileSchema>) {
  try {
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: 'Invalid profile details' };
    }

    const session = await getServerSession();
    const user = sessionUser(session);
    if (!user?.email || user.email.toLowerCase() !== parsed.data.email.toLowerCase()) {
      return { success: false, error: 'Unauthorized' };
    }

    const email = parsed.data.email.toLowerCase();
    await mutateStore((store) => {
      const record = store[email] ?? {
        user: { name: parsed.data.name, company: parsed.data.company || '', address: undefined },
        jobs: [],
        quotes: [],
        invoices: [],
        messages: [],
      };
      record.user.name = parsed.data.name;
      record.user.company = parsed.data.company || record.user.company || '';
      record.user.phone = parsed.data.phone || record.user.phone;
      record.user.type = parsed.data.company ? 'company' : 'individual';
      record.user.address = parsed.data.address;
      store[email] = record;
    });

    return { success: true };
  } catch (error) {
    console.error('Error saving client profile:', error);
    return { success: false, error: 'Failed to save profile' };
  }
}
