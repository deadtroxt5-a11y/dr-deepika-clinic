import { appendEmailLog } from "./store";
import { formatISTTitle } from "./slots";
import type { Appointment } from "./store";

/**
 * Email sending via Resend when RESEND_API_KEY is set.
 * Without a key (local demo), emails are saved to data/email-log.json
 * and shown in the admin dashboard under "Email log" — nothing is lost.
 */
export interface OutgoingEmail { to: string; subject: string; text: string }

export async function sendEmail(mail: OutgoingEmail): Promise<{ via: "resend" | "local-log" | "failed"; detail?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    appendEmailLog({ id: crypto.randomUUID(), to: mail.to, subject: mail.subject, body: mail.text, at: new Date().toISOString(), via: "local-log" });
    console.info(`[email:local-log] To: ${mail.to} | ${mail.subject}`);
    return { via: "local-log" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "Dr Deepika Chandra Clinic <onboarding@resend.dev>",
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
      }),
    });
    if (!res.ok) return { via: "failed", detail: `Resend responded ${res.status}` };
    appendEmailLog({ id: crypto.randomUUID(), to: mail.to, subject: mail.subject, body: mail.text, at: new Date().toISOString(), via: "resend" });
    return { via: "resend" };
  } catch (e) {
    return { via: "failed", detail: e instanceof Error ? e.message : "network error" };
  }
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function manageUrl(token: string): string {
  return `${siteUrl()}/manage/${token}`;
}

const modeLabel = (m: Appointment["mode"]) => (m === "online" ? "Online" : "In-person");

export function bookingConfirmation(a: Appointment): OutgoingEmail {
  return {
    to: a.email,
    subject: `Your session is booked — ${formatISTTitle(a.startAt)}`,
    text: [
      `Dear ${a.name},`,
      ``,
      `Your ${a.serviceName} session (${modeLabel(a.mode)}, ${a.durationMin} minutes) is booked for:`,
      `  ${formatISTTitle(a.startAt)} (IST)`,
      ``,
      `Need to make a change? Cancel or reschedule here (private link):`,
      `  ${manageUrl(a.manageToken)}`,
      ``,
      `If this is an online session, you will receive the meeting details by email/message before we begin.`,
      `Please arrive a few minutes early and find a quiet, private space.`,
      ``,
      `Warm regards,`,
      `Dr Deepika Chandra Clinic`,
      siteUrl(),
    ].join("\n"),
  };
}

export function doctorAlert(a: Appointment): OutgoingEmail {
  const to = process.env.DOCTOR_EMAIL || process.env.ADMIN_EMAIL || "hello@drdeepikachandra.in";
  return {
    to,
    subject: `New booking: ${a.serviceName} — ${formatISTTitle(a.startAt)}`,
    text: [
      `New appointment booked on the website.`,
      ``,
      `Service : ${a.serviceName} (${a.durationMin} min, ${modeLabel(a.mode)})`,
      `When    : ${formatISTTitle(a.startAt)} (IST)`,
      `Name    : ${a.name}`,
      `Email   : ${a.email}`,
      `Phone   : ${a.phone}`,
      a.note ? `Note    : ${a.note}` : `Note    : —`,
      ``,
      `Manage in admin dashboard: ${siteUrl()}/admin`,
      `Patient cancel/reschedule link: ${manageUrl(a.manageToken)}`,
    ].join("\n"),
  };
}

export function reminderEmail(a: Appointment): OutgoingEmail {
  return {
    to: a.email,
    subject: `Reminder: your session tomorrow — ${formatISTTitle(a.startAt)}`,
    text: [
      `Dear ${a.name},`,
      ``,
      `A gentle reminder that your ${a.serviceName} session (${modeLabel(a.mode)}) is coming up:`,
      `  ${formatISTTitle(a.startAt)} (IST)`,
      ``,
      `Need to reschedule? Use your private link: ${manageUrl(a.manageToken)}`,
      ``,
      `Looking forward to speaking with you.`,
      `Dr Deepika Chandra Clinic`,
    ].join("\n"),
  };
}

export function cancellationEmail(a: Appointment): OutgoingEmail {
  return {
    to: a.email,
    subject: `Your session on ${formatISTTitle(a.startAt)} has been cancelled`,
    text: [
      `Dear ${a.name},`,
      ``,
      `Your ${a.serviceName} session scheduled for ${formatISTTitle(a.startAt)} (IST) has been cancelled.`,
      `You are welcome to book a new time whenever you are ready: ${siteUrl()}/book`,
      ``,
      `Take care,`,
      `Dr Deepika Chandra Clinic`,
    ].join("\n"),
  };
}
