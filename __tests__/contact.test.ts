import { contactSchema, escapeHtml } from "@/lib/contact";

describe("contact schema", () => {
  const ok = { name: "Ada Lovelace", email: "ada@example.com", message: "Let's build an eval harness together." };

  it("accepts a valid message", () => {
    expect(contactSchema.safeParse(ok).success).toBe(true);
  });

  it("rejects bad emails, short messages and oversized input", () => {
    expect(contactSchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...ok, message: "hi" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...ok, message: "x".repeat(4001) }).success).toBe(false);
  });

  it("parses the honeypot so the route can drop bot submissions quietly", () => {
    const r = contactSchema.safeParse({ ...ok, company: "spam inc" });
    expect(r.success && r.data.company).toBe("spam inc");
  });

  it("escapes HTML so messages cannot inject markup into the email", () => {
    expect(escapeHtml(`<img src=x onerror="alert('1')">&`)).toBe("&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;&amp;");
  });
});
