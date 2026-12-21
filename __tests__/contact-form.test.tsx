import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Contact } from "@/components/sections/contact";

const fill = () => {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ana" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@example.com" } });
  fireEvent.change(screen.getByLabelText("What are you working on?"), { target: { value: "An agent that triages support tickets." } });
};
const submit = () => fireEvent.click(screen.getByRole("button", { name: /send it/i }));

describe("Contact form", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows field errors and does not call the API when invalid", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<Contact />);
    submit();
    expect(screen.getByText(/what should i call you/i)).toBeInTheDocument();
    expect(screen.getByText(/tell me a bit more/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("posts the message and confirms success", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }));
    render(<Contact />);
    fill();
    submit();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/got it, thanks/i));
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/send");
    expect(JSON.parse(String(init.body))).toMatchObject({ name: "Ana", email: "ana@example.com" });
  });

  it("shows the server error with a direct email fallback", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ error: "The form is down for a bit." }), { status: 503 }));
    render(<Contact />);
    fill();
    submit();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("The form is down for a bit."));
    expect(screen.getByRole("link", { name: /email me instead/i })).toHaveAttribute("href", expect.stringMatching(/^mailto:/));
  });

  it("treats a 200 without success:true as a failure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("<html>oops</html>", { status: 200 }));
    render(<Contact />);
    fill();
    submit();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/didn’t go through/i));
  });

  it("always offers a plain mailto link and shows the photo", () => {
    render(<Contact />);
    expect(screen.getByRole("link", { name: /just email me/i })).toHaveAttribute("href", expect.stringMatching(/^mailto:/));
    expect(screen.getByAltText(/smiling, with glasses/i)).toHaveAttribute("src", "/me-240.webp");
  });
});
