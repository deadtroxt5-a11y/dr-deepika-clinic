import { z } from "zod";

const noAngleBrackets = (v: string) => !/[<>]/.test(v);

export const bookingSchema = z.object({
  serviceId: z.string().min(1, "Please choose a session type"),
  mode: z.enum(["online", "in_person"]),
  startAt: z.string().datetime({ message: "Please pick a time slot" }),
  name: z
    .string().trim().min(2, "Please enter your full name").max(80, "Name is too long")
    .refine(noAngleBrackets, "Please enter a valid name"),
  email: z.string().trim().email("Please enter a valid email address").max(120),
  phone: z
    .string().trim().min(10, "Please enter a valid phone number").max(16, "Phone number is too long")
    .regex(/^[+]?[\d\s()-]+$/, "Please enter a valid phone number"),
  note: z.string().trim().max(500, "Please keep the note under 500 characters").optional().default(""),
  consent: z.literal(true, { errorMap: () => ({ message: "Please tick the consent box" }) }),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80)
    .refine(noAngleBrackets, "Please enter a valid name"),
  email: z.string().trim().email("Please enter a valid email address").max(120),
  phone: z.string().trim().max(16).optional().default(""),
  message: z.string().trim().min(10, "Please write a little more (10+ characters)").max(2000),
  // Honeypot: humans never see/fill this. Bots that fill it are rejected.
  website: z.string().max(0, "Spam detected").optional().default(""),
  turnstileToken: z.string().optional().default(""),
});

export const manualBookingSchema = bookingSchema.omit({ consent: true }).extend({
  consent: z.literal(true).optional(),
});

export const availabilityRuleSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm"),
  slotLengthMin: z.number().int().min(15).max(180),
  enabled: z.boolean(),
});
