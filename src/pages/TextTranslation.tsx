import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowRightLeft,
  Copy,
  Loader2
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import { useToast } from "@/hooks/use-toast";

import Header from "@/components/Header";
import LanguageSelector from "@/components/LanguageSelector";
import TTSPlayer from "@/components/TTSPlayer";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

import { getLanguageName } from "@/lib/languages";

export default function TextTranslation() {

  const [sourceText, setSourceText] =
    useState("");

  const [translatedText, setTranslatedText] =
    useState("");

  const [
    transliteratedText,
    setTransliteratedText
  ] = useState("");

  const [sourceLang, setSourceLang] =
    useState("auto");

  const [targetLang, setTargetLang] =
    useState("hi");

  const [detectedLang, setDetectedLang] =
    useState("");

  const [isTranslating, setIsTranslating] =
    useState(false);

  const { toast } = useToast();
  const { user } = useAuth();

  /* ================= TRANSLITERATION ================= */

  const transliterateText = async (
    text: string,
    lang: string
  ) => {

    if (!text.trim()) return "";

    // Skip English
    if (
      lang.startsWith("en") ||
      lang === "en"
    ) {
      return text;
    }

    try {

      const languageNames: Record<
        string,
        string
      > = {
        te: "Telugu",
        ta: "Tamil",
        hi: "Hindi",
        kn: "Kannada",
        ml: "Malayalam",
        mr: "Marathi",
        bn: "Bengali",
        gu: "Gujarati",
        pa: "Punjabi",
        ur: "Urdu",
        ar: "Arabic",
        ja: "Japanese",
        ko: "Korean",
        zh: "Chinese",
        ru: "Russian"
      };

      const languageName =
        languageNames[lang] ||
        "the given language";

      const transliterationPrompt = `
Convert the following ${languageName} text into English phonetic pronunciation.

IMPORTANT RULES:
- DO NOT translate meaning
- ONLY return pronunciation
- Use natural spoken pronunciation
- Write ONLY in English letters
- No explanations
- No markdown
- Preserve actual spoken sound

Examples:

Hindi:
मेरा नाम लोकेश है
Output:
Mera naam Lokesh hai

Telugu:
నా పేరు లోకేష్
Output:
Naa peru Lokesh

Tamil:
என் பெயர் லோகேஷ்
Output:
En peyar Lokesh

Kannada:
ನನ್ನ ಹೆಸರು ಲೋಕೇಶ್
Output:
Nanna hesaru Lokesh

Malayalam:
എന്റെ പേര് ലോകേഷ്
Output:
Ente peru Lokesh

TEXT:
${text}
`;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/translate`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",

            apikey:
              import.meta.env
                .VITE_SUPABASE_PUBLISHABLE_KEY,

            Authorization: `Bearer ${
              import.meta.env
                .VITE_SUPABASE_PUBLISHABLE_KEY
            }`
          },

          body: JSON.stringify({
            text:
              transliterationPrompt,

            sourceLang: "auto",

            targetLang: "en"
          })
        }
      );

      if (!response.ok) {
        return "";
      }

      const data = await response.json();

      let pronunciation =
        data.translatedText || "";

      pronunciation =
        pronunciation
          .replace(/\n/g, " ")
          .replace(/\s+/g, " ")
          .replace(
            /^pronunciation[:-]?\s*/i,
            ""
          )
          .replace(
            /^output[:-]?\s*/i,
            ""
          )
          .trim();

      return pronunciation;

    } catch (error) {

      console.error(error);

      return "";
    }
  };

  /* ================= AUTO TRANSLATE ================= */

  useEffect(() => {

    if (!sourceText.trim()) {

      setTranslatedText("");

      setTransliteratedText("");

      setDetectedLang("");

      return;
    }

    const controller =
      new AbortController();

    const timer = setTimeout(async () => {

      setIsTranslating(true);

      try {

        const cleanedText =
          sourceText
            .replace(/\s+/g, " ")
            .trim();

        /* ================= CHUNKING ================= */

        const chunkSize = 1200;

        const chunks: string[] = [];

        for (
          let i = 0;
          i < cleanedText.length;
          i += chunkSize
        ) {

          chunks.push(
            cleanedText.slice(
              i,
              i + chunkSize
            )
          );
        }

        let finalTranslation = "";

        let detected = "";

        /* ================= TRANSLATE ================= */

        for (const chunk of chunks) {

          const response = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/translate`,
            {
              method: "POST",

              signal:
                controller.signal,

              headers: {
                "Content-Type":
                  "application/json",

                apikey:
                  import.meta.env
                    .VITE_SUPABASE_PUBLISHABLE_KEY,

                Authorization: `Bearer ${
                  import.meta.env
                    .VITE_SUPABASE_PUBLISHABLE_KEY
                }`
              },

              body: JSON.stringify({
                text: chunk,

                sourceLang,

                targetLang
              })
            }
          );

          if (!response.ok) {
            throw new Error(
              "Translation failed"
            );
          }

          const data =
            await response.json();

          finalTranslation +=
            (data.translatedText || "") +
            " ";

          if (
            data.detectedLanguage &&
            !detected
          ) {
            detected =
              data.detectedLanguage;
          }
        }

        finalTranslation =
          finalTranslation.trim();

        setTranslatedText(
          finalTranslation
        );

        if (detected) {
          setDetectedLang(detected);
        }

        /* ================= PRONUNCIATION ================= */

        if (
          finalTranslation.length <
          1500
        ) {

          const translit =
            await transliterateText(
              finalTranslation,
              targetLang
            );

          setTransliteratedText(
            translit
          );

        } else {

          setTransliteratedText(
            "Pronunciation unavailable for long text."
          );
        }

        /* ================= SAVE HISTORY ================= */

        if (user) {

          await supabase
            .from(
              "translation_history"
            )
            .insert({
              user_id: user.id,

              type: "text",

              source_language:
                detected ||
                sourceLang,

              target_language:
                targetLang,

              source_text:
                cleanedText,

              translated_text:
                finalTranslation
            });
        }

      } catch (error) {

        if (
          error instanceof Error &&
          error.name ===
            "AbortError"
        ) {
          return;
        }

        console.error(error);

        setTranslatedText("");

        toast({
          variant:
            "destructive",

          title:
            "Translation Error",

          description:
            "Failed to translate text."
        });

      } finally {

        setIsTranslating(false);

      }

    }, 900);

    return () => {

      clearTimeout(timer);

      controller.abort();
    };

  }, [
    sourceText,
    targetLang,
    sourceLang,
    toast,
    user
  ]);

  /* ================= COPY ================= */

  const copyToClipboard = () => {

    navigator.clipboard.writeText(
      translatedText
    );

    toast({
      title: "Copied!",

      description:
        "Translation copied to clipboard."
    });
  };

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-background">

      <Header />

      <main className="pt-24 pb-12 px-4 max-w-5xl mx-auto">

        <motion.div
          initial={{
            opacity: 0,
            y: 20
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
        >

          <h1 className="text-3xl font-bold mb-2">
            Text Translation
          </h1>

          <p className="text-muted-foreground mb-8">
            Translate long text, Indian languages,
            and multilingual content with AI precision
          </p>

          <div className="grid md:grid-cols-2 gap-6">

            {/* SOURCE */}

            <div className="space-y-4">

              <div className="flex items-center gap-3">

                <LanguageSelector
                  value={sourceLang}
                  onChange={
                    setSourceLang
                  }
                  label="Source Language"
                />

                {detectedLang &&
                  sourceLang ===
                    "auto" && (
                    <Badge
                      variant="secondary"
                      className="mt-6"
                    >
                      {getLanguageName(
                        detectedLang
                      )}{" "}
                      detected
                    </Badge>
                  )}
              </div>

              <Textarea
                value={sourceText}
                onChange={(e) =>
                  setSourceText(
                    e.target.value
                  )
                }
                placeholder="Enter text to translate..."
                className="min-h-[220px] glass resize-none"
                maxLength={20000}
              />

              <div className="flex justify-between items-center">

                <span className="text-xs text-muted-foreground">
                  {sourceText.length}/20000
                </span>

                {isTranslating && (
                  <span className="text-xs flex items-center gap-1 text-muted-foreground">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Translating...
                  </span>
                )}
              </div>
            </div>

            {/* TARGET */}

            <div className="space-y-4">

              <LanguageSelector
                value={targetLang}
                onChange={setTargetLang}
                label="Target Language"
                excludeAuto
              />

              <Textarea
                value={translatedText}
                readOnly
                placeholder="Translation will appear here..."
                className="min-h-[220px] glass resize-none"
              />

              {/* PRONUNCIATION */}

              {transliteratedText && (
                <div className="p-3 rounded-xl bg-muted text-sm">

                  <p className="font-medium mb-1">
                    🔤 Pronunciation
                  </p>

                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {transliteratedText}
                  </p>
                </div>
              )}

              {/* ACTIONS */}

              <div className="flex items-center gap-2">

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={
                    copyToClipboard
                  }
                  disabled={
                    !translatedText
                  }
                >
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </Button>
              </div>
            </div>
          </div>

          {/* STATUS */}

          <div className="flex justify-center mt-6">

            <Button
              disabled
              className="opacity-60 cursor-not-allowed"
            >
              <ArrowRightLeft className="w-4 h-4 mr-2" />

              Auto Translation Enabled
            </Button>
          </div>

          {/* TTS */}

          {translatedText && (
            <motion.div
              initial={{
                opacity: 0
              }}
              animate={{
                opacity: 1
              }}
              className="mt-6"
            >
              <TTSPlayer
                text={translatedText}
                language={targetLang}
              />
            </motion.div>
          )}

        </motion.div>
      </main>
    </div>
  );
}