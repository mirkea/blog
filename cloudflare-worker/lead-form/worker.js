/**
 * Cloudflare Worker - free-call form on /servicii and /en/services, idea form on /fondatori
 *
 * Deploy via wrangler (from cloudflare-worker/lead-form/):
 *   npx wrangler deploy
 *
 * Add these secrets after deploying (same Resend account as the Cusdis webhook):
 *   npx wrangler secret put RESEND_API_KEY
 *   npx wrangler secret put NOTIFY_EMAIL   (the address you want leads sent to)
 *   npx wrangler secret put FROM_EMAIL     (e.g. leads@mirkea.com or onboarding@resend.dev for testing)
 *
 * Then set PUBLIC_LEADS_WORKER_URL=https://<your-worker>.workers.dev/ as a repo secret
 * and pass it to the build step in .github/workflows/deploy.yml.
 *
 * AI follow-up (/servicii): before a free-call request is sent, Claude reads it and, when the need is
 * unclear, asks the visitor one short question (two at most). Run `npm install` here once, then:
 *   npx wrangler secret put ANTHROPIC_API_KEY
 * Optional: FOLLOWUP_MODEL (default claude-haiku-5-5). Without a key, requests are sent as before.
 */

import Anthropic from "@anthropic-ai/sdk";

const ALLOWED_ORIGINS = ["https://mirkea.com", "http://localhost:4321"];

const FIELDS = [
  ["name", "Name"],
  ["company", "Company"],
  ["phone", "Phone"],
  ["email", "Email"],
  ["interest", "Interested in"],
  ["message", "Wants to solve"],
  ["followup_1", "AI follow-up 1"],
  ["followup_2", "AI follow-up 2"],
  ["hours_per_week", "Repetitive hours / week"],
  ["hourly_cost", "Cost per hour"],
  ["yearly_savings", "Calculator: savings / year"],
  ["idea", "Idea"],
  ["asking", "Who is asking for it"],
  ["stage", "What exists today"],
  ["link", "Link"],
  ["reply_by", "Prefers"],
  ["lang", "Page language"],
  ["page", "Page"],
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const MAX_FOLLOWUPS = 2;
// A message this long already says what they need: no model call (Pulse's advice: decide in code first).
const CLEAR_WORDS = 12;
// When the model can't help, only near-empty messages get the fixed question.
const FIXED_BELOW_WORDS = 4;
const FIXED = {
  ro: {
    question: "Ce anume vreti sa rezolvati, intr-o propozitie?",
    options: ["O problema in firma", "Automatizez munca repetitiva", "O aplicatie web sau mobila", "Explorez o idee"],
  },
  en: {
    question: "What exactly do you want to solve, in one sentence?",
    options: ["A problem in the business", "Automating repetitive work", "A web or mobile app", "Exploring an idea"],
  },
};

// Pulse's guardrails, kept light: one short question, no advice or praise.
function cleanQuestion(text) {
  const question = String(text || "").split("\n")[0].trim();
  if (question.length < 8 || question.length > 220 || !question.endsWith("?")) return null;
  if ((question.match(/\?/g) || []).length > 1) return null;
  if (/^(great|thanks|super|perfect|multumesc|excelent)/i.test(question)) return null;
  if (/(you should|have you tried|ar trebui sa|ati incercat)/i.test(question)) return null;
  return question;
}

const FOLLOWUP_SCHEMA = {
  type: "object",
  properties: {
    status: { type: "string", enum: ["clear", "ask"] },
    question: { type: "string" },
    options: { type: "array", items: { type: "string" } },
    summary: { type: "string" },
  },
  required: ["status", "question", "options", "summary"],
  additionalProperties: false,
};

// Kept generic on purpose: this repo is public.
const FOLLOWUP_PROMPT = `You screen free-call requests on the services page of Mircea Braescu, who builds custom web and mobile apps and AI automations for small and mid-sized businesses. Before he calls anyone back, he wants to know what they need: a problem they face, a process they want to automate, an app they want built or fixed, or a business opportunity they are exploring.

You get the request and any follow-up answers so far. Decide:
- "clear" when you could tell Mircea in one sentence what the person wants solved and roughly in what area of their business. It does not need to be detailed. A deliberate refusal to explain, or answers that stay empty after a follow-up, also count as "clear" (do not push).
- "ask" otherwise: write ONE short question (at most 25 words) that gets the missing piece. If they said nothing about their need, ask what brings them here and offer 3 or 4 short options in "options" (for example: a problem in the business, automating repetitive work, a web or mobile app, exploring an idea or opportunity). If they named a need but vaguely, quote a few of their own words and ask for one concrete example from their work, with "options" empty.

Rules: one question only, no preamble, no praise, no selling, no prices, never ask for data you already have (name, phone, company). Write in the page language: Romanian without diacritics, using the formal "dumneavoastra" register (verbs like "aveti", "vreti"), or English. "summary": one sentence in English for Mircea saying what they need so far, or "Unclear" if nothing is known.

Examples (Romanian page):
- Picked "AI in firma", message "vreau AI" -> ask: "La ce anume in firma v-ar ajuta AI-ul, ce faceti azi de mana?" options ["Oferte si facturi", "Programari", "Raspunsuri la clienti", "Rapoarte"]
- "o aplicatie" -> ask: "Pentru ce ar folosi firma aplicatia, ce faceti azi de mana?" options []
- "automatizare facturi" -> ask: "Cum arata azi facturarea la voi si cat timp va ia pe saptamana?" options []
- After one answer "O problema in firma", nothing else -> ask: "Ce problema anume, intr-o propozitie?" options []
- "Pierdem ore cu ofertele pe email, vreau sa le scot din Excel" -> clear
- "Nu vreau sa spun aici, prefer la telefon" -> clear`;

function leadText(lead, followups) {
  const field = (key) => String(lead[key] || "").slice(0, 1500);
  const answers = followups
    .map((item, index) => `<followup_${index + 1}>\nQuestion: ${String(item.q || "").slice(0, 300)}\nAnswer: ${String(item.a || "").slice(0, 1500)}\n</followup_${index + 1}>`)
    .join("\n");
  return `<page_language>${lead.lang === "en" ? "English" : "Romanian"}</page_language>
<company>${field("company")}</company>
<interested_in>${field("interest")}</interested_in>
<wants_to_solve>${field("message") || "(empty)"}</wants_to_solve>
<calculator>${lead.hours_per_week && lead.hours_per_week !== "default" ? `${field("hours_per_week")} hours a week at ${field("hourly_cost")}` : "(not used)"}</calculator>
${answers}
Rounds of follow-up left: ${MAX_FOLLOWUPS - followups.length}`;
}

// Returns { status, question, options, summary } or null when the check is off or fails: the lead is never lost over it.
async function checkLead(lead, followups, env) {
  if (!env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, timeout: 12000, maxRetries: 1 });
  try {
    const response = await client.messages.create({
      model: env.FOLLOWUP_MODEL || "claude-haiku-5-5",
      max_tokens: 2000,
      system: FOLLOWUP_PROMPT,
      output_config: { effort: "low", format: { type: "json_schema", schema: FOLLOWUP_SCHEMA } },
      messages: [{ role: "user", content: leadText(lead, followups) }],
    });
    if (response.stop_reason !== "end_turn") return null;
    const text = response.content.find((block) => block.type === "text")?.text;
    const result = JSON.parse(text || "");
    if (result.status !== "clear" && result.status !== "ask") return null;
    result.options = (result.options || []).map((o) => String(o).slice(0, 60)).slice(0, 4);
    return result;
  } catch (error) {
    console.error("Follow-up check failed:", error?.status || "", error?.message || error);
    return null;
  }
}

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers });
    }

    let lead;
    try {
      lead = await request.json();
    } catch {
      return new Response("Invalid JSON", { status: 400, headers });
    }

    // Honeypot filled in: a bot. Answer OK so it doesn't retry.
    if (lead.website) {
      return new Response("OK", { status: 200, headers });
    }
    // Founders write first and may leave no phone; the free-call form needs one.
    const founder = lead.offer === "founder";
    // Resend refuses a reply-to like "a@b", which would lose the lead: only pass a plausible address.
    const validEmail = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(String(lead.email || "").trim());
    if (founder && lead.email && !validEmail) {
      return new Response("Invalid email", { status: 400, headers });
    }
    if (!lead.name || !(founder ? lead.email : lead.phone)) {
      return new Response(founder ? "Name and email are required" : "Name and phone are required", { status: 400, headers });
    }

    const followups = Array.isArray(lead.followups) ? lead.followups.slice(0, MAX_FOLLOWUPS) : [];
    followups.forEach((item, index) => {
      lead[`followup_${index + 1}`] = `${String(item.q || "").slice(0, 300)} -> ${String(item.a || "").trim().slice(0, 1500) || "(skipped)"}`;
    });
    const name = `${String(lead.name).slice(0, 80)}${lead.company ? ` (${String(lead.company).slice(0, 80)})` : ""}`;
    const json = (body) => new Response(JSON.stringify(body), { status: 200, headers: { ...headers, "Content-Type": "application/json" } });
    const send = async (subject, note) => {
      const ok = await sendEmail(env, lead, validEmail, subject, note);
      return ok ? json({ sent: true }) : new Response("Failed to send email", { status: 500, headers });
    };

    if (founder) {
      return send(`New founder idea: ${name}`, "Reply in writing within one working day.");
    }

    // Free-call requests (/servicii). A detailed message goes straight out; otherwise Claude may ask
    // one short question, two at most, before he calls back.
    const words = String(lead.message || "").trim().split(/\s+/).filter(Boolean).length;
    // No empty requests: a pick and a few words about the problem (the page checks this too).
    // Checked on the first send only: by a follow-up the request is already in his inbox, and a
    // page-leave beacon must still deliver the answer even if the problem text was shortened.
    if (followups.length === 0 && (!lead.interest || words < 3)) {
      return new Response("Interest and a few words about the problem are required", { status: 400, headers });
    }
    // "Just exploring" with a few words is enough: no questions.
    const exploring = /^(doar explorez|just exploring)$/i.test(String(lead.interest).trim());
    if (lead.skip_check || exploring || followups.length >= MAX_FOLLOWUPS || (followups.length === 0 && words >= CLEAR_WORDS)) {
      // The answers email still gets a fresh one-line summary of the need.
      const final = followups.length ? await checkLead(lead, followups, env) : null;
      const label = followups.length ? "Follow-up answered" : "New free-call request";
      return send(`${label}: ${name}`, `Call back within one working day. ${final?.summary ? `Need (AI summary): ${final.summary.slice(0, 400)}` : ""}`);
    }

    const check = await checkLead(lead, followups, env);
    let question = check?.status === "ask" ? cleanQuestion(check.question) : null;
    let options = check?.options || [];
    // No key, a failed call or a question that breaks the rules: the first round falls back to a fixed
    // question when the message says little; later rounds just send.
    if (!check || (check.status === "ask" && !question)) {
      question = followups.length === 0 && words < FIXED_BELOW_WORDS ? FIXED[lead.lang === "en" ? "en" : "ro"].question : null;
      options = question ? FIXED[lead.lang === "en" ? "en" : "ro"].options : [];
    }
    const need = check?.summary ? `Need (AI summary): ${check.summary.slice(0, 400)}` : "";

    if (!question) {
      const label = followups.length ? "Follow-up answered" : "New free-call request";
      return send(`${label}: ${name}`, `Call back within one working day. ${need}`);
    }
    // First question: the lead is saved (emailed) before asking, so nobody is lost if they leave.
    if (followups.length === 0) {
      const ok = await sendEmail(env, lead, validEmail, `New free-call request, waiting on a follow-up: ${name}`, `Call back within one working day. A follow-up email comes if they answer. ${need}`);
      if (!ok) return new Response("Failed to send email", { status: 500, headers });
    }
    return json({ question, options });
  },
};

async function sendEmail(env, lead, validEmail, subject, note) {
  const rows = FIELDS.filter(([key]) => lead[key])
    .map(
      ([key, label]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#666">${label}</td><td style="padding:4px 0">${escapeHtml(String(lead[key]).slice(0, 2000))}</td></tr>`,
    )
    .join("");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.RESEND_API_KEY}` },
    body: JSON.stringify({
      from: env.FROM_EMAIL,
      to: env.NOTIFY_EMAIL,
      reply_to: validEmail ? String(lead.email).trim() : undefined,
      subject,
      html: `<p>${escapeHtml(note)}</p><table>${rows}</table>`,
    }),
  });
  if (!response.ok) console.error("Resend error:", await response.text());
  return response.ok;
}
