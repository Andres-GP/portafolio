import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please add your name.").max(80),
  email: z.string().trim().email("That email doesn’t look right.").max(160),
  message: z.string().trim().min(10, "A little more detail, please (10+ characters).").max(4000),
  /** Honeypot: humans never see or fill this field. */
  company: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
