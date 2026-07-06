import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders: HeadersInit = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type",
};

serve(async (req: Request): Promise<Response> => {

  /* ================= CORS ================= */

  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
    });
  }

  try {

    /* ================= REQUEST ================= */

    const {
      text,
      sourceLang,
      targetLang
    } = await req.json();

    if (!text || !targetLang) {
      return new Response(
        JSON.stringify({
          error:
            "Missing text or targetLang",
        }),
        {
          status: 400,
          headers: corsHeaders,
        }
      );
    }

    /* ================= API KEY ================= */

    const LOVABLE_API_KEY =
      Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error(
        "LOVABLE_API_KEY not configured"
      );
    }

    /* ================= CLEAN TEXT ================= */

    const cleanedText = text
      .replace(/\s+/g, " ")
      .trim();

    /* ================= SOURCE ================= */

    const sourceInstruction =
      sourceLang === "auto"
        ? "Auto-detect the source language."
        : `The source language is ${sourceLang}.`;

    /* ================= TRANSLITERATION DETECT ================= */

    const isTransliteration =
      cleanedText.includes(
        "ONLY English pronunciation"
      );

    /* ================= SYSTEM PROMPT ================= */

    const systemPrompt = `
You are an expert multilingual AI translator.

${sourceInstruction}

${
  isTransliteration
    ? `
TASK:
Convert the text into ONLY English pronunciation.

RULES:
- DO NOT translate meaning
- Return pronunciation only
- No explanations
- No markdown
`
    : `
TASK:
Translate the user's text accurately into the target language (${targetLang}).

RULES:
- Preserve meaning
- Preserve formatting
- Preserve punctuation
- Keep translation natural
- High accuracy for Indian languages
`
}

STRICT RESPONSE FORMAT:
Return ONLY valid JSON.

{
  "translatedText": "...",
  "detectedLanguage": "ISO-639-1 code"
}
`.trim();

    /* ================= API CALL ================= */

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",

        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          model:
            "google/gemini-2.5-flash",

          temperature: 0.2,

          max_tokens: 4000,

          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: cleanedText,
            },
          ],
        }),
      }
    );

    /* ================= RESPONSE CHECK ================= */

    if (!response.ok) {

      console.error(
        "Gateway Error:",
        response.status
      );

      return new Response(
        JSON.stringify({
          error:
            "Translation service unavailable",
        }),
        {
          status: response.status,
          headers: corsHeaders,
        }
      );
    }

    /* ================= AI RESPONSE ================= */

    const data = await response.json();

    const rawContent =
      data?.choices?.[0]?.message
        ?.content || "";

    /* ================= PARSE ================= */

    let parsed;

    try {

      const cleaned = rawContent
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

      parsed = JSON.parse(cleaned);

    } catch (error) {

      console.error(
        "JSON Parse Error:",
        error
      );

      parsed = {
        translatedText:
          rawContent || "Translation failed",

        detectedLanguage:
          sourceLang === "auto"
            ? "unknown"
            : sourceLang,
      };
    }

    /* ================= FALLBACK ================= */

    if (!parsed.translatedText) {
      parsed.translatedText =
        "Translation unavailable";
    }

    /* ================= RESPONSE ================= */

    return new Response(
      JSON.stringify(parsed),
      {
        headers: {
          ...corsHeaders,
          "Content-Type":
            "application/json",
        },
      }
    );

  } catch (err) {

    console.error(
      "translate error:",
      err
    );

    return new Response(
      JSON.stringify({
        error: "Translation failed",
      }),
      {
        status: 500,
        headers: corsHeaders,
      }
    );
  }
});