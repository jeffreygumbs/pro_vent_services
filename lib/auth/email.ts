import { Resend } from "resend";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function emailShell(title: string, body: string, actionUrl: string, actionLabel: string) {
  const safeUrl = escapeHtml(actionUrl);
  return `<!doctype html>
<html><body style="font-family:Arial,sans-serif;background:#f8fafc;padding:32px;color:#0f172a">
  <div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px">
    <h1 style="font-size:22px;margin:0 0 16px">${escapeHtml(title)}</h1>
    <p style="font-size:15px;line-height:1.6">${escapeHtml(body)}</p>
    <p style="margin:28px 0"><a href="${safeUrl}" style="background:#0f766e;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:bold">${escapeHtml(actionLabel)}</a></p>
    <p style="font-size:12px;color:#64748b;word-break:break-all">If the button does not work, open this link: ${safeUrl}</p>
    <p style="font-size:12px;color:#64748b">If you did not request this email, you can ignore it.</p>
  </div>
</body></html>`;
}

async function sendAuthEmail(input: {
  to: string;
  subject: string;
  title: string;
  body: string;
  actionUrl: string;
  actionLabel: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from || (process.env.NODE_ENV === "production" && from === "onboarding@resend.dev")) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY and a verified production RESEND_FROM_EMAIL must be configured for authentication email");
    }
    console.info(`Auth email suppressed in development for ${input.to}: ${input.actionUrl}`);
    return;
  }

  const resend = new Resend(apiKey);
  const result = await resend.emails.send({
    from,
    to: input.to,
    subject: input.subject,
    html: emailShell(input.title, input.body, input.actionUrl, input.actionLabel),
    text: `${input.body}\n\n${input.actionUrl}\n\nIf you did not request this email, you can ignore it.`,
  });

  if (result.error) {
    throw new Error("Authentication email delivery failed");
  }
}

export async function sendVerificationEmail(user: { email: string }, url: string) {
  await sendAuthEmail({
    to: user.email,
    subject: "Verify your Pro-Vent portal email",
    title: "Verify your email address",
    body: "Confirm your email address to finish securing your Pro-Vent Services portal account.",
    actionUrl: url,
    actionLabel: "Verify email",
  });
}

export async function sendPasswordResetEmail(user: { email: string }, url: string) {
  await sendAuthEmail({
    to: user.email,
    subject: "Reset your Pro-Vent portal password",
    title: "Reset your password",
    body: "Use the secure link below to reset your Pro-Vent Services portal password. This link expires shortly.",
    actionUrl: url,
    actionLabel: "Reset password",
  });
}
