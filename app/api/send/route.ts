import { NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema, escapeHtml } from "@/lib/contact";

// Best-effort, per-instance rate limit: 5 messages / 10 min / IP.
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }
  const { name, email, message, company } = parsed.data;
  // Bots fill the honeypot: pretend success, send nothing.
  if (company) return NextResponse.json({ success: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many messages — please try again later." }, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.EMAIL_TO;
  const from = process.env.EMAIL_FROM;
  if (!key || !to || !from) {
    console.error("Contact form is not configured (RESEND_API_KEY / EMAIL_TO / EMAIL_FROM).");
    return NextResponse.json({ error: "The form is temporarily unavailable — please email me directly." }, { status: 503 });
  }

  try {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({
      from,
      to,
      subject: `Portfolio — new message from ${name.slice(0, 60)}`,
      replyTo: email,
      text: `${name} <${email}>\n\n${message}`,
      html: `<div style="font-family:system-ui,sans-serif;line-height:1.6;color:#111">
        <p style="font:12px monospace;letter-spacing:.1em;text-transform:uppercase;color:#777">New message · portfolio</p>
        <p><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(email)}&gt;</p>
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      </div>`,
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Email error:", err);
    return NextResponse.json({ error: "Couldn’t send right now — please email me directly." }, { status: 502 });
  }
}
