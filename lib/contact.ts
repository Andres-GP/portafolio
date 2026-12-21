import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "What should I call you?").max(80),
  email: z.string().trim().email("Hmm, that email looks off.").max(160),
  message: z.string().trim().min(10, "Tell me a bit more (10+ characters).").max(4000),
  /** Honeypot: humans never see or fill this field. */
  company: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
