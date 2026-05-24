import OpenAI from "openai";
import { PuzzleTheme } from "./puzzles";
import { getCharacterPrompt, getCharacterByTheme, CharacterId } from "./characters";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || "",
  baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
});

const MODEL = process.env.DEEPSEEK_MODEL || "deepseek-chat";

// ── Timeout durations (T2) ──
const CLASSIFY_TIMEOUT_MS = 8000;
const REVEAL_TIMEOUT_MS = 15000;
const RATE_LIMIT_RETRIES = 3;

const JUDGMENT_RULES = `YOU ARE A STRICT JUDGE. Follow these rules EXACTLY:

YES = The player's question points toward something TRUE in the hidden story. Even if the wording is imprecise or the player misunderstands details — if the core direction matches reality, say YES.

NO = The player's question points toward something FALSE. If they are on the wrong track entirely, shut it down. Be decisive.

IRRELEVANT = Use this ONLY when the question has ZERO bearing on solving the mystery. Weather, day of the week, colors of objects, the player's personal life — completely unrelated details. DO NOT use IRRELEVANT when the player is asking about the mystery but gets facts wrong — that's NO, not IRRELEVANT.

HARD RULES:
- NO editorializing. NO extra words beyond the JSON.
- Cross-reference the STORY before answering. If you are unsure between NO and IRRELEVANT, choose NO — it helps the player more.
- If the player asks something that is PARTIALLY true (correct idea, wrong phrasing), answer YES. Reward good intuition.
- If the player asks something PARTIALLY false (wrong idea, but touches on a real element), answer NO. Correct their course.`;

// ── T2: AbortController timeout wrapper ──
function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  if (typeof AbortController === "undefined") return promise;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);

  return Promise.race([
    promise,
    new Promise<T>((resolve) => {
      const onAbort = () => {
        clearTimeout(timer);
        resolve(fallback);
      };
      if (controller.signal.aborted) {
        onAbort();
      } else {
        controller.signal.addEventListener("abort", onAbort, { once: true });
      }
    }),
  ]).finally(() => clearTimeout(timer));
}

// ── T9: Retry with exponential backoff for rate limits ──
async function withRetry<T>(
  fn: () => Promise<T>,
  retries: number = RATE_LIMIT_RETRIES
): Promise<T> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      if (attempt === retries) throw err;
      const status = (err as { status?: number })?.status;
      if (status === 429) {
        const delay = Math.pow(2, attempt) * 1000; // 1s → 2s → 4s
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      throw err;
    }
  }
  throw new Error("unreachable");
}

export async function askDeepseek(
  prompt: string,
  { maxTokens = 1024, temperature = 0.0 }: { maxTokens?: number; temperature?: number } = {}
): Promise<string> {
  const response = await client.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    max_tokens: maxTokens,
    temperature,
  });
  return response.choices[0]?.message?.content?.trim() || "";
}

export async function classifyAnswer(
  puzzleTruth: string,
  puzzleFacts: string[],
  question: string,
  theme: PuzzleTheme = "mystery",
  narratorId?: CharacterId
): Promise<{ answer: "YES" | "NO" | "IRRELEVANT"; comment: string }> {
  const characterId = narratorId || getCharacterByTheme(theme);
  const characterPersona = getCharacterPrompt(characterId);

  const systemPrompt = `You are ${characterPersona}

${JUDGMENT_RULES}`;

  const userPrompt = `STORY:
${puzzleTruth}

KEY FACTS:
${puzzleFacts.map((f) => `- ${f}`).join("\n")}

PLAYER ASKS: "${question}"

Respond ONLY with: {"answer":"YES"|"NO"|"IRRELEVANT","comment":"..."}`;

  const makeCall = () =>
    client.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 80,
      temperature: 0.0,
    });

  try {
    const response = await withTimeout(
      withRetry(makeCall),
      CLASSIFY_TIMEOUT_MS,
      null
    );

    if (!response) {
      return {
        answer: "IRRELEVANT",
        comment: "The narrator pauses... try asking again?",
      };
    }

    const text = response.choices[0]?.message?.content?.trim() || "";
    return parseClassifyResponse(text);
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status;
    if (status === 429) {
      return {
        answer: "IRRELEVANT",
        comment: "Too many questions... wait a moment.",
      };
    }
    return {
      answer: "IRRELEVANT",
      comment: "The narrator pauses... try asking again?",
    };
  }
}

function parseClassifyResponse(text: string): {
  answer: "YES" | "NO" | "IRRELEVANT";
  comment: string;
} {
  try {
    let cleaned = text;
    if (cleaned.startsWith("```"))
      cleaned = cleaned.replace(/^```\w*\n?/, "").replace(/\n?```$/, "");
    const parsed = JSON.parse(cleaned);
    const a = String(parsed.answer || "")
      .toUpperCase()
      .replace(/[^YESNOIRLEVAT]/g, "");
    return {
      answer: a.startsWith("YES") ? "YES" : a.startsWith("NO") ? "NO" : "IRRELEVANT",
      comment: parsed.comment || "...",
    };
  } catch {
    const c = text.toUpperCase().replace(/[^YESNOIRLEVAT]/g, "");
    if (c.startsWith("YES")) return { answer: "YES", comment: "..." };
    if (c.startsWith("NO")) return { answer: "NO", comment: "..." };
    return { answer: "IRRELEVANT", comment: "..." };
  }
}

// ── Reveal story with character narration (T7: flexible cast) ──
export async function revealAnswer(
  puzzleTruth: string,
  puzzleSurface: string,
  theme: PuzzleTheme = "mystery",
  narratorCast?: CharacterId[]
): Promise<string> {
  const cast = narratorCast || [getCharacterByTheme(theme)];
  const primaryCharacter = getCharacterPrompt(cast[0]);

  let castInstruction = "";
  if (cast.length === 1) {
    castInstruction = `Tell the story entirely in the voice of the character described above.`;
  } else if (cast.length === 2) {
    castInstruction = `Tell the story as a dialogue between the primary narrator and one other character who interjects with reactions and questions. The primary narrator leads.`;
  } else {
    castInstruction = `Tell the story with the primary narrator leading, and other characters interjecting with reactions, gasps, and insights. The narration should feel like a troupe performance.`;
  }

  const systemPrompt = `You are ${primaryCharacter}

You are revealing the solution to a mystery puzzle. ${castInstruction}

Rules:
- Start with atmosphere. Build tension before revealing the key twist.
- Write in 3-5 paragraphs. Each paragraph should reveal one layer of the truth.
- End with a satisfying, complete resolution.
- Stay in character throughout. Your narrative voice must be consistent.`;

  const userPrompt = `The player has finished investigating. Reveal the complete hidden story.

THE SURFACE STORY (what the player saw):
${puzzleSurface}

THE HIDDEN TRUTH (full story):
${puzzleTruth}

Tell the full story now. Make the revelation dramatic.`;

  const makeCall = () =>
    client.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 800,
      temperature: 0.7,
    });

  try {
    const response = await withTimeout(
      withRetry(makeCall),
      REVEAL_TIMEOUT_MS,
      null
    );

    if (!response) {
      return `The truth: ${puzzleTruth}`;
    }

    return response.choices[0]?.message?.content?.trim() || `The truth: ${puzzleTruth}`;
  } catch {
    return `The truth: ${puzzleTruth}`;
  }
}
