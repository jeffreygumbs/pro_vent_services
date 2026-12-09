'use server'

import { randomUUID } from 'crypto';
import { Resend } from 'resend';
import { commercialQuoteSchema, type CommercialQuoteFormData } from '../schemas/commercial-quote';
import { getStore, saveStore, type Quote, type Message } from '../portal/store';
import { submitServiceMonsterWebLead } from '../service-monster';

const PROVENT_EMAIL = 'info@proventservices.ca';
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

function formatCommercialNote(data: CommercialQuoteFormData) {
  return [
    `Company / Property: ${data.companyName}`,
    `Building Type: ${data.buildingType}`,
    `Approximate Square Footage: ${data.squareFootage}`,
    `Requested Scope: ${data.serviceInterests.join(', ')}`,
    `Rooftop Units (RTUs): ${data.rtuCount || 'Not specified'}`,
    `Make-Up Air Units (MUAs): ${data.muaCount || 'Not specified'}`,
    `Fan Coil / Reheat Coils: ${data.fanCoilCount || 'Not specified'}`,
    `Condo Dryer Vents: ${data.dryerVentCount || 'Not specified'}`,
    `Preferred Timing: ${data.preferredTiming}`,
    `Vendor Portal / Compliance Requirements: ${data.vendorPortalRequirements || 'Not specified'}`,
    `Site Access Notes: ${data.siteAccessNotes || 'Not specified'}`,
    '',
    'Project Details:',
    data.projectDetails,
  ].join('\n');
}

async function sendCommercialNotificationEmail(data: CommercialQuoteFormData, note: string, quoteId: string) {
  if (!process.env.RESEND_API_KEY) {
    return { attempted: false, success: false, error: 'Resend API key is not configured' };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const result = await resend.emails.send({
    from: FROM_EMAIL,
    to: PROVENT_EMAIL,
    subject: `Commercial Bid Request ${quoteId} - ${data.companyName}`,
    text: `${note}\n\nContact: ${data.firstName} ${data.lastName}\nEmail: ${data.email}\nPhone: ${data.phone}\nAddress: ${data.address.street}${data.address.street2 ? `, ${data.address.street2}` : ''}, ${data.address.city}, ${data.address.province} ${data.address.postalCode}`,
  });

  if (result.error) {
    throw new Error(result.error.message || 'Failed to send commercial quote notification email');
  }

  return { attempted: true, success: true };
}

export async function submitCommercialQuote(formData: FormData) {
  try {
    const formEntries = Object.fromEntries(formData.entries());
    let addressData: unknown = {};

    if (typeof formEntries.address === 'string') {
      addressData = JSON.parse(formEntries.address);
    }

    const validatedData = commercialQuoteSchema.parse({
      ...formEntries,
      serviceInterests: formData.getAll('serviceInterests').map(String),
      address: addressData,
    });

    const note = formatCommercialNote(validatedData);
    const property = `${validatedData.address.street}${validatedData.address.street2 ? `, ${validatedData.address.street2}` : ''}, ${validatedData.address.city}, ${validatedData.address.province}`;
    const quoteId = `CQ-${randomUUID().slice(0, 6).toUpperCase()}`;

    const quote: Quote = {
      id: quoteId,
      service: 'Commercial Site Assessment / Bid',
      property,
      amount: 0,
      status: 'pending',
      details: {
        quoteType: 'commercial',
        companyName: validatedData.companyName,
        buildingType: validatedData.buildingType,
        squareFootage: validatedData.squareFootage,
        serviceInterests: validatedData.serviceInterests,
        dryerVentCleaning: validatedData.serviceInterests.includes('Multi-unit condo dryer vents'),
        systemSanitizer: validatedData.serviceInterests.includes('BioClean system sanitizing') ? 'Yes' : 'No',
        rtuCount: validatedData.rtuCount,
        muaCount: validatedData.muaCount,
        fanCoilCount: validatedData.fanCoilCount,
        dryerVentCount: validatedData.dryerVentCount,
        preferredTiming: validatedData.preferredTiming,
        vendorPortalRequirements: validatedData.vendorPortalRequirements,
        siteAccessNotes: validatedData.siteAccessNotes,
        projectDetails: validatedData.projectDetails,
      },
      breakdown: {
        base: 0,
        gst: 0,
        total: 0,
      },
    };

    const message: Message = {
      id: `MSG-${randomUUID().slice(0, 6).toUpperCase()}`,
      from: `${validatedData.firstName} ${validatedData.lastName}`,
      subject: `Commercial Bid Request - ${validatedData.companyName}`,
      text: `${note}\n\nContact: ${validatedData.email}, ${validatedData.phone}`,
      time: new Date().toISOString(),
      status: 'unread',
    };

    const store = await getStore();
    const email = validatedData.email.toLowerCase();
    const record = store[email] ?? {
      user: { name: `${validatedData.firstName} ${validatedData.lastName}`, company: validatedData.companyName, address: undefined, type: 'company' as const },
      jobs: [],
      quotes: [],
      invoices: [],
      messages: [],
    };
    record.user.name = `${validatedData.firstName} ${validatedData.lastName}`;
    record.user.company = validatedData.companyName;
    record.user.type = 'company';
    record.user.phone = validatedData.phone;
    record.user.address = {
      ...validatedData.address,
      country: validatedData.address.country || 'Canada',
    };
    record.quotes.push(quote);
    record.messages.push(message);
    store[email] = record;
    await saveStore(store);

    const deliveryWarnings: string[] = [];

    try {
      await submitServiceMonsterWebLead({
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        phone: validatedData.phone,
        email: validatedData.email,
        address1: `${validatedData.address.street}${validatedData.address.street2 ? `, ${validatedData.address.street2}` : ''}`,
        city: validatedData.address.city,
        province: validatedData.address.province,
        postalCode: validatedData.address.postalCode,
        country: validatedData.address.country || 'Canada',
        note,
        source: 'Commercial Website Bid Form',
        leadSourceName: 'Website - Commercial Quote',
        services: validatedData.serviceInterests.join(', '),
        preferredTime: validatedData.preferredTiming,
        notifyClient: false,
      });
    } catch (error) {
      deliveryWarnings.push(error instanceof Error ? error.message : 'ServiceMonster lead sync failed');
    }

    try {
      const emailResult = await sendCommercialNotificationEmail(validatedData, note, quoteId);
      if (!emailResult.success) {
        throw new Error(emailResult.error || 'Commercial quote email notification failed');
      }
    } catch (error) {
      console.error('Commercial quote notification delivery failed:', error);
      deliveryWarnings.push(error instanceof Error ? error.message : 'Commercial quote email notification failed');
    }

    return {
      success: true,
      quoteId,
      warning: deliveryWarnings.length > 0 ? deliveryWarnings.join(' | ') : undefined,
    };
  } catch (error) {
    console.error('Error submitting commercial quote:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to submit commercial quote request',
    };
  }
}
