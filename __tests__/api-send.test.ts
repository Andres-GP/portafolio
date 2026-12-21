// @vitest-environment node
import { POST } from "@/app/api/send/route";

const req = (body: unknown, ip = "1.1.1.1") =>
  new Request("http://localhost/api/send", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: typeof body === "string" ? body : JSON.stringify(body) });

describe("POST /api/send", () => {
  const ok = { name: "Ada Lovelace", email: "ada@example.com", message: "Let's build an eval harness together." };

  it("rejects malformed JSON", async () => {
    expect((await POST(req("{nope"))).status).toBe(400);
  });

  it("rejects invalid input with a readable message", async () => {
    const res = await POST(req({ ...ok, email: "bad" }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/email/i);
  });

  it("silently accepts honeypot submissions without sending", async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.EMAIL_TO = "to@example.com";
    process.env.EMAIL_FROM = "from@example.com";
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = await POST(req({ ...ok, company: "x" }, "4.4.4.4"));
    expect(res.status).toBe(200);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("returns 503 when email delivery is not configured", async () => {
    delete process.env.RESEND_API_KEY;
    const res = await POST(req(ok, "2.2.2.2"));
    expect(res.status).toBe(503);
  });

  it("rate-limits bursts from one IP", async () => {
    delete process.env.RESEND_API_KEY;
    const statuses: number[] = [];
    for (let i = 0; i < 7; i += 1) statuses.push((await POST(req(ok, "3.3.3.3"))).status);
    expect(statuses.at(-1)).toBe(429);
  });
});
