import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";

const TIMEOUT_MS = 30_000;
const MAX_IDEA_LENGTH = 2000;

function withTimeout(promise, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} request timed out`)), TIMEOUT_MS)
    ),
  ]);
}

const ANALYST_SYSTEM_PROMPT =
  "You are a market research analyst. Given a business idea, return ONLY a JSON object with these fields: targetCustomer (string), competitors (array of 3 strings), gtmStrategy (string), confidenceNote (string). No explanation, just JSON.";

const SYNTHESIS_PROMPT_TEMPLATE = (reports) =>
  `You are a senior market strategist reviewing 3 independent AI-generated market research reports.

Report 1 (Claude):
${JSON.stringify(reports.claude, null, 2)}

Report 2 (GPT-4o):
${JSON.stringify(reports.gpt, null, 2)}

Report 3 (Gemini):
${JSON.stringify(reports.gemini, null, 2)}

Identify consensus (where 2+ models agree), flag contradictions, call out any weak analysis, and produce one actionable recommendation. Return ONLY JSON with fields: customerConsensus (string), customerAgreement ('all'|'split'|'none'), competitorNote (string), gtmConsensus (string), gtmAgreement ('all'|'split'|'none'), conflicts (array of strings), recommendation (string). No explanation, just JSON.`;

function parseModelJSON(text) {
  if (text == null) return { data: null, error: "Model returned empty response" };
  try {
    const cleaned = text.trim().replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    return { data: JSON.parse(cleaned), error: null };
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return { data: JSON.parse(match[0]), error: null };
      } catch {
        return { data: null, error: "Failed to parse model response as JSON" };
      }
    }
    return { data: null, error: "No JSON object found in model response" };
  }
}

async function callClaude(idea) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: ANALYST_SYSTEM_PROMPT,
    messages: [{ role: "user", content: idea }],
  });
  return parseModelJSON(msg.content[0].text);
}

async function callGPT(idea) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 1024,
    messages: [
      { role: "system", content: ANALYST_SYSTEM_PROMPT },
      { role: "user", content: idea },
    ],
  });
  return parseModelJSON(completion.choices[0].message.content);
}

async function callGemini(idea) {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: ANALYST_SYSTEM_PROMPT,
  });
  const result = await model.generateContent(idea);
  return parseModelJSON(result.response.text());
}

async function callSynthesis(reports) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const filteredReports = {
    claude: reports.claude.data || { error: reports.claude.error },
    gpt: reports.gpt.data || { error: reports.gpt.error },
    gemini: reports.gemini.data || { error: reports.gemini.error },
  };
  const msg = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [
      { role: "user", content: SYNTHESIS_PROMPT_TEMPLATE(filteredReports) },
    ],
  });
  return parseModelJSON(msg.content[0].text);
}

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON in request body" }, { status: 400 });
    }
    const { idea } = body;
    if (!idea || typeof idea !== "string" || idea.trim().length === 0) {
      return Response.json({ error: "idea is required" }, { status: 400 });
    }
    if (idea.trim().length > MAX_IDEA_LENGTH) {
      return Response.json({ error: `idea must be ${MAX_IDEA_LENGTH} characters or fewer` }, { status: 400 });
    }

    const trimmedIdea = idea.trim();
    const [claudeResult, gptResult, geminiResult] = await Promise.all([
      withTimeout(callClaude(trimmedIdea), "Claude").catch((err) => ({ data: null, error: err.message })),
      withTimeout(callGPT(trimmedIdea), "GPT-4o").catch((err) => ({ data: null, error: err.message })),
      withTimeout(callGemini(trimmedIdea), "Gemini").catch((err) => ({ data: null, error: err.message })),
    ]);

    const reports = { claude: claudeResult, gpt: gptResult, gemini: geminiResult };

    const allFailed = !claudeResult.data && !gptResult.data && !geminiResult.data;
    if (allFailed) {
      return Response.json({
        reports,
        synthesis: { data: null, error: "All model calls failed; synthesis skipped" },
      });
    }

    const synthesis = await withTimeout(callSynthesis(reports), "Synthesis").catch((err) => ({
      data: null,
      error: err.message,
    }));

    return Response.json({ reports, synthesis });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
