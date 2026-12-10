'use server'

import { verifyTurnstile } from '../security/turnstile';
import { consumeRateLimit } from '../security/rate-limit';

import { format } from 'date-fns';
import { randomUUID } from 'crypto';
import { servicesQuoteSchema, type ServicesQuoteFormData } from '../schemas/services-quote';
import { mutateStore, type Quote, type Message } from '../portal/store';
import { findServiceMonsterRouteForSlot, submitServiceMonsterWebLead } from '../service-monster';

function estimateDurationHours(data: ServicesQuoteFormData) {
  let hours = 2;

  switch (data.squareFootage) {
    case "1500 - 2000sqf": hours = 2.25; break;
    case "2000 - 2500sqf": hours = 2.5; break;
    case "2500 - 3000sqf": hours = 3; break;
    case "3000 - 4000sqf": hours = 3.5; break;
  }

  if (data.furnaces === "2") hours += 0.5;
  if (data.furnaces === "3") hours += 1;
  if (data.dryerVentCleaning) hours += 0.25;
  if (data.centralAirConditioning === "Yes") hours += 0.25;
  if (data.hrv === "Yes") hours += 0.25;
  if (data.centralVac === "Yes") hours += 0.25;
  if (data.systemSanitizer === "Yes") hours += 0.25;

  return Math.min(4, Math.round(hours * 4) / 4);
}

function parseSelectedServiceMonsterTime(value: string) {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  if (!match) return null;
  return { dateKey: match[1], startTime: match[2] };
}

const calculatePrice = (data: ServicesQuoteFormData) => {
  let basePrice = 0;

  switch (data.squareFootage) {
    case "800 - 1500sqf": basePrice = 320; break;
    case "1500 - 2000sqf": basePrice = 380; break;
    case "2000 - 2500sqf": basePrice = 420; break;
    case "2500 - 3000sqf": basePrice = 500; break;
    case "3000 - 4000sqf": basePrice = 600; break;
  }

  if (data.furnaces === "2") basePrice += 150;
  if (data.furnaces === "3") basePrice += 150;

  if (data.dryerVentCleaning && data.dryerVentLocation) {
    switch (data.dryerVentLocation) {
      case "Main Floor": basePrice += 45; break;
      case "Side of the Building up to 10FT / 3m": basePrice += 45; break;
      case "above 10FT / 3m up to 30FT / 10m": basePrice += 85; break;
      case "Roof Access": basePrice += 125; break;
    }
  }

  if (data.centralAirConditioning === "Yes") basePrice += 50;
  if (data.hrv === "Yes") basePrice += 85;
  if (data.centralVac === "Yes") basePrice += 85;
  if (data.systemSanitizer === "Yes") basePrice += 45;

  const gst = basePrice * 0.05;
  const totalPrice = basePrice + gst;

  return { basePrice, gst, totalPrice };
};

export async function submitServicesQuote(formData: FormData) {
  try {
    const rateLimit = await consumeRateLimit({ action: "residential-quote", windowSeconds: 60 * 60, max: 8 });
    if (!rateLimit.allowed) {
      return { success: false, error: "Too many quote submissions. Please try again later." };
    }

    if (!(await verifyTurnstile(formData.get("cf-turnstile-response")))) {
      return { success: false, error: "Security verification failed. Please try again." };
    }

    const formEntries = Object.fromEntries(formData.entries());

    let addressData;
    if (formEntries['address.street']) {
      addressData = {
        street: formEntries['address.street'] as string,
        street2: (formEntries['address.street2'] as string) || undefined,
        city: formEntries['address.city'] as string,
        province: formEntries['address.province'] as string,
        postalCode: formEntries['address.postalCode'] as string,
        country: (formEntries['address.country'] as string) || 'Canada',
      };
    } else if (typeof formEntries.address === 'string' && formEntries.address.startsWith('{')) {
      try {
        addressData = JSON.parse(formEntries.address as string);
      } catch (e) {
        console.error('Failed to parse address JSON:', e);
        addressData = {};
      }
    } else {
      addressData = {
        street: formEntries.street as string,
        street2: (formEntries.street2 as string) || undefined,
        city: formEntries.city as string,
        province: formEntries.province as string,
        postalCode: formEntries.postalCode as string,
        country: (formEntries.country as string) || 'Canada',
      };
    }

    const validatedData = servicesQuoteSchema.parse({
      ...formEntries,
      preferredDate1: new Date(formEntries.preferredDate1 as string),
      preferredDate2: formEntries.preferredDate2 ? new Date(formEntries.preferredDate2 as string) : undefined,
      preferredDate3: formEntries.preferredDate3 ? new Date(formEntries.preferredDate3 as string) : undefined,
      dryerVentCleaning: formEntries.dryerVentCleaning === "true",
      address: addressData,
    });

    const pricing = calculatePrice(validatedData);
    const estimatedDurationHours = estimateDurationHours(validatedData);
    const selectedTimeValue = typeof formEntries.selectedTime === 'string' ? formEntries.selectedTime : undefined;
    let selectedRouteID: string | undefined;

    if (selectedTimeValue) {
      const selectedSlot = parseSelectedServiceMonsterTime(selectedTimeValue);
      if (!selectedSlot) {
        return { success: false, error: 'Selected appointment time is invalid. Please choose an available time again.' };
      }

      const routeID = await findServiceMonsterRouteForSlot(
        selectedSlot.dateKey,
        selectedSlot.startTime,
        estimatedDurationHours,
      );

      if (!routeID) {
        return { success: false, error: 'That appointment time is no longer available. Please choose another available time.' };
      }

      selectedRouteID = routeID;
    }

    let serviceType = "Air Duct Cleaning";
    if (validatedData.dryerVentCleaning) {
      serviceType += " + Dryer Vent Cleaning";
    }
    if (validatedData.systemSanitizer === "Yes") {
      serviceType += " + System Sanitizing";
    }

    const property = `${validatedData.address.street}${validatedData.address.street2 ? `, ${validatedData.address.street2}` : ''}, ${validatedData.address.city}, ${validatedData.address.province}`;

    const quote: Quote = {
      id: `Q-${randomUUID().slice(0, 6).toUpperCase()}`,
      service: serviceType,
      property,
      amount: pricing.totalPrice,
      status: 'pending',
      details: {
        quoteType: 'residential',
        furnaces: validatedData.furnaces,
        buildingType: validatedData.buildingType,
        squareFootage: validatedData.squareFootage,
        dryerVentCleaning: validatedData.dryerVentCleaning,
        dryerVentLocation: validatedData.dryerVentLocation,
        centralAirConditioning: validatedData.centralAirConditioning,
        hrv: validatedData.hrv,
        centralVac: validatedData.centralVac,
        systemSanitizer: validatedData.systemSanitizer,
        additionalNotes: validatedData.additionalNotes,
        preferredDate: validatedData.preferredDate1
          ? format(validatedData.preferredDate1, 'PPP')
          : undefined,
      },
      breakdown: {
        base: pricing.basePrice,
        gst: pricing.gst,
        total: pricing.totalPrice,
      },
    };

    const message: Message = {
      id: `MSG-${randomUUID().slice(0, 6).toUpperCase()}`,
      from: `${validatedData.firstName} ${validatedData.lastName}`,
      subject: `Quote Request - ${serviceType}`,
      text: `New quote request from ${validatedData.firstName} ${validatedData.lastName} (${validatedData.email}, ${validatedData.phone}). Preferred date: ${validatedData.preferredDate1 ? format(validatedData.preferredDate1, 'PPP') : 'Not selected'}. Total: $${pricing.totalPrice.toFixed(2)}. Notes: ${validatedData.additionalNotes || 'None'}`,
      time: new Date().toISOString(),
      status: 'unread',
    };

    const email = validatedData.email.toLowerCase();
    await mutateStore((store) => {
      const record = store[email] ?? {
        user: { name: `${validatedData.firstName} ${validatedData.lastName}`, company: validatedData.companyName || '', address: undefined },
        jobs: [],
        quotes: [],
        invoices: [],
        messages: [],
      };
      record.user.name = `${validatedData.firstName} ${validatedData.lastName}`;
      record.user.company = validatedData.companyName || record.user.company || '';
      record.user.type = validatedData.companyName ? 'company' : 'individual';
      record.user.address = validatedData.address;
      record.quotes.push(quote);
      record.messages.push(message);
      store[email] = record;
    });

    const leadNote = typeof formEntries.note === 'string'
      ? formEntries.note
      : [
          `Service: ${serviceType}`,
          `Building Type: ${validatedData.buildingType}`,
          `Square Footage: ${validatedData.squareFootage || 'Not specified'}`,
          `Furnaces: ${validatedData.furnaces}`,
          `Preferred Date: ${validatedData.preferredDate1 ? format(validatedData.preferredDate1, 'PPP') : 'Not selected'}`,
          `Estimated Total: $${pricing.totalPrice.toFixed(2)}`,
          `Estimated Duration: ${estimatedDurationHours} hours`,
          `Notes: ${validatedData.additionalNotes || 'None'}`,
        ].join('\n');

    let serviceMonsterWarning: string | undefined;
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
        note: leadNote,
        source: 'Residential Website Quote Form',
        leadSourceName: 'Website - Residential Quote',
        services: serviceType,
        preferredTime: typeof formEntries.preferredTime === 'string' ? formEntries.preferredTime : undefined,
        selectedTime: selectedTimeValue,
        duration: estimatedDurationHours,
        routeID: selectedRouteID,
        notifyClient: false,
      });
    } catch (error) {
      console.error('ServiceMonster residential lead sync failed:', error);
      serviceMonsterWarning = 'Your request was saved, but the CRM sync needs attention.';
    }

    return { success: true, pricing, quoteId: quote.id, warning: serviceMonsterWarning };
  } catch (error) {
    console.error('Error submitting services quote:', error);
    return {
      success: false,
      error: 'Failed to submit quote request. Please try again later.',
    };
  }
}
