"use server";

import { Resend } from "resend";
import { z } from "zod";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import ContactFormEmail from "../../emails/contact-form";
import ConfirmationEmail from "../../emails/confirmation-email";

const PROVENT_EMAIL = "info@proventservices.ca";
const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  lastName: z.string().trim().max(80).optional(),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(32).optional(),
  service: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10).max(3000),
});
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

export async function sendContactEmail(formData: FormData) {
  const rateLimit = await consumeRateLimit({ action: "contact-form", windowSeconds: 10 * 60, max: 5 });
  if (!rateLimit.allowed) {
    return { error: "Too many submissions. Please try again later." };
  }

  if (!(await verifyTurnstile(formData.get("cf-turnstile-response")))) {
      return { success: false, error: "Security verification failed. Please try again." };
    }

const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    lastName: formData.get("lastName") || undefined,
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    service: formData.get("service") || undefined,
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { error: "Please provide valid contact details and a message." };
  }

  const { name: firstName, lastName, email, phone, service, message } = parsed.data;
  const name = lastName ? `${firstName} ${lastName}` : firstName;

  try {
    if (!process.env.RESEND_API_KEY || (process.env.NODE_ENV === "production" && (!process.env.RESEND_FROM_EMAIL || process.env.RESEND_FROM_EMAIL === "onboarding@resend.dev"))) {
      console.error("RESEND_API_KEY is not set in environment variables");
      return {
        error: "Email service configuration error.",
      };
    }

    // Send notification email to Pro-Vent Services
    console.log("Sending notification email to Pro-Vent Services...");
    const resend = new Resend(process.env.RESEND_API_KEY);
    const notificationResult = await resend.emails.send({
      from: FROM_EMAIL,
      to: PROVENT_EMAIL,
      subject: `New Contact Form Submission from ${name}`,
      react: ContactFormEmail({ name, email, phone, service, message }),
    });

    if (notificationResult.error) {
      console.error("Failed to send notification email:", notificationResult.error);
      throw new Error("Failed to send notification email");
    }

    console.log("Notification email sent successfully:", notificationResult);

    // Send confirmation email to the customer
    console.log("Sending confirmation email to customer...");
    const confirmationResult = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Thank you for contacting Pro-Vent Services",
      react: ConfirmationEmail({ name, email }),
    });

    if (confirmationResult.error) {
      console.error("Failed to send confirmation email:", confirmationResult.error);
      throw new Error("Failed to send confirmation email");
    }

    console.log("Confirmation email sent successfully:", confirmationResult);

    return { 
      success: true,
      message: "Your message has been sent successfully. We'll get back to you soon!" 
    };
  } catch (e) {
    console.error("Failed to send email:", e);
    if (e instanceof Error) {
      return {
        error: "Failed to send email. Please try again later.",
      };
    }
    return {
      error: "Failed to send email. Please try again later.",
    };
  }
}
