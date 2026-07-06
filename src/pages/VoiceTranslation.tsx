import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Mic,
  MicOff,
  Loader2,
  ArrowRightLeft
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

import Header from "@/components/Header";
import LanguageSelector from "@/components/LanguageSelector";
import TTSPlayer from "@/components/TTSPlayer";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/* ================= TYPES ================= */

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface ISpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;

  start(): void;
  stop(): void;
  abort(): void;

  onresult:
    | ((event: SpeechRecognitionEventLike) => void)
    | null;

  onerror:
    | ((event: SpeechRecognitionErrorEvent) => void)
    | null;

  onend:
    | (() => void)
    | null;
}

interface ISpeechRecognitionConstructor {
  new (): ISpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition?: ISpeechRecognitionConstructor;
    webkitSpeechRecognition?: ISpeechRecognitionConstructor;
  }
}

const SpeechRecognitionConstructor =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

/* ================= LANGUAGE MAP ================= */

const speechLangMap: Record<string, string> = {
  auto: "en-US",

  en: "en-US",

  te: "te-IN",
  ta: "ta-IN",
  hi: "hi-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  mr: "mr-IN",
  bn: "bn-IN",
  gu: "gu-IN",
  pa: "pa-IN",

  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  ja: "ja-JP",
  ko: "ko-KR",
  zh: "zh-CN",
  ar: "ar-SA",
  ru: "ru-RU"
};

export default function VoiceTranslation() {

  const [isRecording, setIsRecording] =
    useState(false);

  const [transcribedText, setTranscribedText] =
    useState("");

  const [translatedText, setTranslatedText] =
    useState("");

  const [transliteratedText, setTransliteratedText] =
    useState("");

  const [sourceLang, setSourceLang] =
    useState("auto");

  // Hindi default
  const [targetLang, setTargetLang] =
    useState("hi");

  const [loading, setLoading] =
    useState(false);

  const [detectedLang, setDetectedLang] =
    useState("");

  const recognitionRef =
    useRef<ISpeechRecognition | null>(null);

  const finalTranscriptRef =
    useRef("");

  const { toast } = useToast();
  const { user } = useAuth();

  /* ================= TRANSLITERATION ================= */

  const transliterateText = async (
    text: string,
    lang: string
  ) => {

    if (!text.trim()) return "";

    if (lang.startsWith("en")) {
      return text;
    }

    try {

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/translate`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",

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
              `Convert this into ONLY English phonetic pronunciation.\n\n${text}`,

            sourceLang: "auto",

            targetLang: "en"
          })
        }
      );

      const data = await response.json();

      return (
        data.translatedText || ""
      )
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    } catch (error: unknown) {

      console.error(error);

      return "";
    }
  };

  /* ================= INIT ================= */

  useEffect(() => {

    if (!SpeechRecognitionConstructor) {

      toast({
        variant: "destructive",

        title: "Unsupported Browser",

        description:
          "Speech recognition not supported."
      });

      return;
    }

    const recognition =
      new SpeechRecognitionConstructor();

    recognition.lang =
      speechLangMap[sourceLang] || "en-US";

    recognition.continuous = true;

    recognition.interimResults = true;

    recognition.maxAlternatives = 1;

    /* ================= RESULTS ================= */

    recognition.onresult = (
      event: SpeechRecognitionEventLike
    ) => {

      let finalTranscript = "";

      let interimTranscript = "";

      for (
        let i = 0;
        i < event.results.length;
        i++
      ) {

        const transcript =
          event.results[i][0].transcript;

        if (event.results[i].isFinal) {

          finalTranscript +=
            transcript + " ";

        } else {

          interimTranscript += transcript;
        }
      }

      finalTranscriptRef.current =
        finalTranscript;

      setTranscribedText(
        finalTranscript +
          interimTranscript
      );

      setDetectedLang(
        sourceLang === "auto"
          ? "auto"
          : sourceLang
      );
    };

    /* ================= ERROR ================= */

    recognition.onerror = (
      event: SpeechRecognitionErrorEvent
    ) => {

      console.error(event);

      toast({
        variant: "destructive",

        title: "Voice Recognition Error",

        description:
          event.error || "Speech error"
      });

      setIsRecording(false);
    };

    /* ================= END ================= */

    recognition.onend = () => {

      setIsRecording(false);
    };

    recognitionRef.current = recognition;

    return () => {

      recognition.stop();
    };

  }, [sourceLang, toast]);

  /* ================= START ================= */

  const startRecording = async () => {

    try {

      await navigator.mediaDevices.getUserMedia({
        audio: true
      });

      finalTranscriptRef.current = "";

      setTranscribedText("");

      setTranslatedText("");

      setTransliteratedText("");

      recognitionRef.current?.start();

      setIsRecording(true);

      toast({
        title: "Recording Started"
      });

    } catch (error: unknown) {

      console.error(error);

      toast({
        variant: "destructive",

        title: "Microphone Error",

        description:
          "Please allow microphone access."
      });
    }
  };

  /* ================= STOP ================= */

  const stopRecording = () => {

    recognitionRef.current?.stop();

    setIsRecording(false);

    toast({
      title: "Recording Stopped"
    });
  };

  /* ================= TRANSLATE ================= */

  const handleTranslate = async () => {

    if (!transcribedText.trim()) return;

    setLoading(true);

    try {

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/translate`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",

            apikey:
              import.meta.env
                .VITE_SUPABASE_PUBLISHABLE_KEY,

            Authorization: `Bearer ${
              import.meta.env
                .VITE_SUPABASE_PUBLISHABLE_KEY
            }`
          },

          body: JSON.stringify({
            text: transcribedText,

            sourceLang:
              detectedLang || sourceLang,

            targetLang
          })
        }
      );

      const data = await response.json();

      const translated =
        data.translatedText || "";

      setTranslatedText(translated);

      const transliterated =
        await transliterateText(
          translated,
          targetLang
        );

      setTransliteratedText(
        transliterated
      );

      if (user) {

        await supabase
          .from("translation_history")
          .insert({
            user_id: user.id,

            type: "voice",

            source_language:
              detectedLang || sourceLang,

            target_language:
              targetLang,

            source_text:
              transcribedText,

            translated_text:
              translated
          });
      }

      toast({
        title: "Translation Complete"
      });

    } catch (error: unknown) {

      console.error(error);

      toast({
        variant: "destructive",

        title: "Translation Failed"
      });

    } finally {

      setLoading(false);
    }
  };

  /* ================= WAVES ================= */

  const WaveBars = () => (
    <div className="flex items-end gap-1 h-10">

      {[...Array(8)].map((_, i) => (

        <motion.div
          key={i}

          animate={{
            height: [
              10,
              35,
              18,
              40,
              12
            ]
          }}

          transition={{
            repeat: Infinity,
            duration: 0.8,
            delay: i * 0.1
          }}

          className="w-1.5 rounded-full bg-red-500"
        />
      ))}
    </div>
  );

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-background">

      <Header />

      <main className="pt-24 max-w-5xl mx-auto px-4 space-y-6">

        <motion.div
          initial={{
            opacity: 0,
            y: 15
          }}

          animate={{
            opacity: 1,
            y: 0
          }}
        >

          <h1 className="text-4xl font-bold">
            Voice Translation
          </h1>

          <p className="text-muted-foreground mt-2">
            Speak naturally in any language
          </p>
        </motion.div>

        {/* LANGUAGES */}

        <div className="grid md:grid-cols-2 gap-4">

          <LanguageSelector
            value={sourceLang}
            onChange={setSourceLang}
            label="Source Language"
          />

          <LanguageSelector
            value={targetLang}
            onChange={setTargetLang}
            label="Target Language"
          />
        </div>

        {/* RECORDING */}

        <div className="flex items-center gap-5">

          <Button
            onClick={
              isRecording
                ? stopRecording
                : startRecording
            }

            disabled={loading}

            className={`rounded-full w-16 h-16 ${
              isRecording
                ? "bg-red-500 hover:bg-red-600"
                : "gradient-primary"
            }`}
          >

            {isRecording ? (
              <MicOff className="w-6 h-6" />
            ) : (
              <Mic className="w-6 h-6" />
            )}
          </Button>

          {isRecording && (
            <div className="space-y-2">

              <WaveBars />

              <p className="text-sm text-red-500 font-medium">
                Listening...
              </p>
            </div>
          )}

          {loading && (
            <Loader2 className="animate-spin" />
          )}
        </div>

        {/* TEXT AREAS */}

        <div className="grid md:grid-cols-2 gap-6">

          {/* INPUT */}

          <div className="space-y-2">

            <p className="font-medium">
              Speech Input
            </p>

            <Textarea
              value={transcribedText}
              readOnly
              className="h-[220px] resize-none"
            />
          </div>

          {/* OUTPUT */}

          <div className="space-y-3">

            <div>

              <p className="font-medium mb-2">
                Translation
              </p>

              <Textarea
                value={translatedText}
                readOnly
                className="h-[220px] resize-none"
              />
            </div>

            {/* PRONUNCIATION */}

            {transliteratedText && (

              <div className="p-4 rounded-xl bg-muted">

                <p className="font-medium mb-2">
                  🔤 Pronunciation
                </p>

                <p className="text-muted-foreground whitespace-pre-wrap">
                  {transliteratedText}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* BUTTON */}

        <Button
          onClick={handleTranslate}

          disabled={
            loading ||
            !transcribedText.trim()
          }

          size="lg"
        >

          <ArrowRightLeft className="w-4 h-4 mr-2" />

          Translate Voice
        </Button>

        {/* TTS */}

        {translatedText && (
          <TTSPlayer
            text={translatedText}
            language={targetLang}
          />
        )}

      </main>
    </div>
  );
}