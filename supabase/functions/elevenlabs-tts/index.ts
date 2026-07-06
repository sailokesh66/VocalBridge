import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders: HeadersInit = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};

const VOICE_MAP: Record<string, string> = {
  en: "JBFqnCBsd6RMkjVDRZzb",
  es: "EXAVITQu4vr4xnSDxMaL",
  fr: "FGY2WhTYpPnrIDTdsKH5",
  de: "IKne3meq5aSn9XLyUdCD",
  it: "AZnzlk1XvdvUeBnXmlld",
  pt: "ThT5KcBeYPX3keUQqHPh",
  ja: "TxGEqnHWrfWFTfGW9XjX",
  ko: "CYw3kZ02Hs0563khs1Fj",
  "zh-CN": "XB0fDUnXU5powFXDhCwa",
};

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const text: string = body.text;
    const language: string = body.language;

    if (!text || !language) {
      return new Response(
        JSON.stringify({ error: "Missing text or language" }),
        { status: 400, headers: corsHeaders }
      );
    }

    const apiKey = Deno.env.get("ELEVENLABS_API_KEY");
    if (!apiKey) throw new Error("Missing ELEVENLABS_API_KEY");

    const voiceId = VOICE_MAP[language];
    if (!voiceId) {
      return new Response(
        JSON.stringify({ error: "Language not supported" }),
        { status: 400, headers: corsHeaders }
      );
    }

    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
        }),
      }
    );

    if (!res.ok) throw new Error(await res.text());

    const audio = await res.arrayBuffer();

    return new Response(audio, {
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
      },
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "TTS failed" }),
      { status: 500, headers: corsHeaders }
    );
  }
});