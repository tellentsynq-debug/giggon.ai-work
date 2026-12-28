import { validateSignup } from "@/lib/signup";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the form again." }, { status: 400 });
  }

  const { values, errors } = validateSignup(body);
  if (Object.keys(errors).length) {
    return Response.json({ errors }, { status: 422 });
  }

  const webhook = process.env.EARLY_ACCESS_WEBHOOK_URL;
  if (!webhook) {
    return Response.json(
      { error: "Sign-ups aren’t open yet, so nothing was saved. Please check back soon." },
      { status: 503 },
    );
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, submittedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Webhook answered ${res.status}`);
  } catch (error) {
    console.error("early-access:", error.message);
    return Response.json(
      { error: "We couldn’t save your sign-up. Please try again in a minute." },
      { status: 502 },
    );
  }
  return Response.json({ ok: true });
}
