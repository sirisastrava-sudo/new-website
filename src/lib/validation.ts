import { z } from "zod";

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(""));

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: optionalText(30),
  organization: optionalText(120),
  designation: optionalText(100),
  location: optionalText(120),
  consent: z.literal(true, { error: "Consent is required before completing your profile." }),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  phone: optionalText(30),
  organization: optionalText(120),
  serviceOfInterest: optionalText(120),
  description: z.string().trim().min(10).max(5000),
  preferredContact: z.enum(["email", "phone"]).default("email"),
  consent: z.literal(true, { error: "Consent is required before submitting." }),
});

export const interestSchema = z.object({
  serviceId: z.string().min(1).max(64),
  consent: z.literal(true, { error: "Consent is required before sharing your interest." }),
});

const stringList = z.array(z.string().trim().min(1).max(240)).min(1).max(30);
export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().trim().min(10).max(240),
  description: z.string().trim().min(20).max(5000),
  offerings: stringList,
  problems: stringList,
  process: stringList,
  tools: stringList,
  faqs: z
    .array(z.object({ question: z.string().trim().min(3).max(200), answer: z.string().trim().min(3).max(800) }))
    .max(30),
  icon: z.string().trim().min(1).max(40).default("layers"),
  imageUrl: z
    .union([z.url({ protocol: /^https?$/ }), z.string().regex(/^\/(?!\/)[^\\\s]*$/), z.literal("")])
    .optional(),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const leadUpdateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL_SENT", "CONVERTED", "LOST"]).optional(),
  assignedToId: z.string().min(1).max(64).nullable().optional(),
  notes: z.string().trim().min(2).max(2000).optional(),
});

export const pageQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
