import "dotenv/config";
import "./lib/error-capture"
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

async function handleAiRemarksApi(request: Request, env: unknown) {
  const url = new URL(request.url);
  if (url.pathname !== "/api/ai/remarks") return null;
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const { name, glucose, haemoglobin, cholesterol } = body as {
    name?: string;
    glucose?: number;
    haemoglobin?: number;
    cholesterol?: number;
  };

  if (
    typeof glucose !== "number" ||
    typeof haemoglobin !== "number" ||
    typeof cholesterol !== "number"
  ) {
    return new Response(JSON.stringify({ error: "Missing biomarker values." }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const envObj = typeof env === "object" && env !== null ? (env as Record<string, string | undefined>) : {};
  const groqKey = envObj.GROQ_API_KEY || process.env.GROQ_API_KEY;

  if (!groqKey) {
    console.error(
      "No Groq API key configured. env.GROQ_API_KEY:",
      envObj.GROQ_API_KEY,
      "process.env.GROQ_API_KEY:",
      process.env.GROQ_API_KEY,
    );
    return new Response(
      JSON.stringify({ error: "No Groq API key configured. Add GROQ_API_KEY to .env." }),
      {
        status: 500,
        headers: { "content-type": "application/json" },
      },
    );
  }

  const prompt = `You are an AI clinical assistant. Based on the patient's biomarker values, provide:
1) A concise clinical remark for the primary diagnosis.
2) Three practical clinical suggestions for lifestyle or next steps.

Patient data:
- Name: ${name || "Unknown"}
- Glucose: ${glucose} mg/dL
- Haemoglobin: ${haemoglobin} g/dL
- Cholesterol: ${cholesterol} mg/dL

Respond ONLY with a valid JSON object with two keys: diagnosis (array of short statements) and suggestions (array of short bullet recommendations). Do not include any explanations, markdown, or text outside the JSON object.`;

  const tryParseJson = (text: string) => {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  const tryParseTextSections = (text: string) => {
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    let section: "diagnosis" | "suggestions" | null = null;
    const parsed = { diagnosis: [] as string[], suggestions: [] as string[] };

    for (const line of lines) {
      const lower = line.toLowerCase();
      if (lower.startsWith("diagnosis")) {
        section = "diagnosis";
        continue;
      }
      if (
        lower.startsWith("suggestion") ||
        lower.startsWith("recommendation") ||
        lower.startsWith("recommendations")
      ) {
        section = "suggestions";
        continue;
      }

      const bullet = line.replace(/^[-*•\d\.\)\s]+/, "").trim();
      if (section && bullet) {
        parsed[section].push(bullet);
      }
    }

    return parsed.diagnosis.length || parsed.suggestions.length ? parsed : null;
  };

  let groqResponse: Response;
  try {
    groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a helpful clinical assistant. Always respond with valid JSON only." },
          { role: "user", content: prompt },
        ],
        max_tokens: 300,
        temperature: 0.3,
      }),
    });
  } catch (err: any) {
    console.error("Groq fetch failed:", err?.message ?? err);
    return new Response(
      JSON.stringify({ error: `Groq fetch failed: ${err?.message ?? String(err)}` }),
      {
        status: 502,
        headers: { "content-type": "application/json" },
      },
    );
  }

  if (!groqResponse.ok) {
    const errText = await groqResponse.text().catch(() => "(no body)");
    console.error("Groq error:", groqResponse.status, errText);
    return new Response(
      JSON.stringify({ error: `Groq request failed (${groqResponse.status}): ${errText}` }),
      {
        status: 502,
        headers: { "content-type": "application/json" },
      },
    );
  }

  const data = await groqResponse.json().catch(() => null);
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content !== "string") {
    return new Response(JSON.stringify({ error: "Groq response invalid." }), {
      status: 502,
      headers: { "content-type": "application/json" },
    });
  }

  const jsonText = content.trim();

  const parsedJson =
    tryParseJson(jsonText) ??
    (() => {
      const start = jsonText.indexOf("{");
      const end = jsonText.lastIndexOf("}");
      if (start !== -1 && end !== -1 && end > start) {
        return tryParseJson(jsonText.slice(start, end + 1));
      }
      return null;
    })();

  if (parsedJson && typeof parsedJson === "object") {
    return new Response(JSON.stringify(parsedJson), {
      status: 200,
      headers: { "content-type": "application/json", "x-llm-provider": "groq" },
    });
  }

  const parsedTextSections = tryParseTextSections(jsonText);
  if (parsedTextSections) {
    return new Response(JSON.stringify(parsedTextSections), {
      status: 200,
      headers: { "content-type": "application/json", "x-llm-provider": "groq" },
    });
  }

  return new Response(
    JSON.stringify({ error: "Unable to parse Groq response.", raw: jsonText.slice(0, 2000) }),
    {
      status: 502,
      headers: { "content-type": "application/json" },
    },
  );
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const apiResponse = await handleAiRemarksApi(request, env);
      if (apiResponse) return apiResponse;

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};