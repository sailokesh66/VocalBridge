import { useState, useEffect, useRef } from "react";
import { Play, Pause, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";

interface TTSPlayerProps {
  text: string;
  language: string;
  disabled?: boolean;
}

/* 🔹 Safe sentence length */
const MAX_SENTENCE_LENGTH = 220;

export default function TTSPlayer({ text, language, disabled }: TTSPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const queueRef = useRef<string[]>([]);
  const indexRef = useRef(0);

  // 🛑 NEW: stop control flag
  const isStoppedRef = useRef(false);

  const { toast } = useToast();

  /* ================= LOAD VOICES ================= */
  useEffect(() => {
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      // 🛑 cleanup on unmount
      isStoppedRef.current = true;
      window.speechSynthesis.cancel();
    };
  }, []);

  /* ================= CLEAN + SPLIT DOCUMENT ================= */
  const prepareText = (input: string): string[] => {
    const cleaned = input
      .replace(/[•●▪■–—]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const rawSentences = cleaned.split(/(?<=[.!?।])/g);

    const finalQueue: string[] = [];

    rawSentences.forEach(sentence => {
      if (sentence.length <= MAX_SENTENCE_LENGTH) {
        finalQueue.push(sentence.trim());
      } else {
        for (let i = 0; i < sentence.length; i += MAX_SENTENCE_LENGTH) {
          finalQueue.push(sentence.slice(i, i + MAX_SENTENCE_LENGTH).trim());
        }
      }
    });

    return finalQueue.filter(Boolean);
  };

  /* ================= SELECT BEST VOICE ================= */
  const selectVoice = (): SpeechSynthesisVoice | null => {
    const voices = voicesRef.current;
    if (!voices.length) return null;

    return (
      voices.find(v => v.lang.startsWith(language)) ||
      voices.find(v => v.lang === "en-IN") ||
      voices.find(v => v.lang.startsWith("en")) ||
      voices[0]
    );
  };

  /* ================= PLAY QUEUE ================= */
  const playNext = () => {
    // 🛑 STOP CHECK
    if (isStoppedRef.current) return;

    if (indexRef.current >= queueRef.current.length) {
      setIsPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(
      queueRef.current[indexRef.current]
    );

    utterance.rate = speed;

    const voice = selectVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    utterance.onend = () => {
      // 🛑 prevent restart after stop
      if (isStoppedRef.current) return;

      indexRef.current += 1;
      playNext();
    };

    utterance.onerror = () => {
      if (isStoppedRef.current) return;

      indexRef.current += 1;
      playNext();
    };

    window.speechSynthesis.speak(utterance);
  };

  /* ================= TOGGLE PLAY / STOP ================= */
  const togglePlay = () => {
    if (!text.trim()) return;

    if (isPlaying) {
      // 🛑 STOP AUDIO
      isStoppedRef.current = true;
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    // ▶ START AUDIO
    window.speechSynthesis.cancel();

    isStoppedRef.current = false; // reset stop flag

    queueRef.current = prepareText(text);
    indexRef.current = 0;

    if (!queueRef.current.length) {
      toast({
        title: "No readable text",
        description: "Document contains unsupported content."
      });
      return;
    }

    setIsPlaying(true);
    playNext();
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl glass">
      <Button
        size="icon"
        variant="ghost"
        onClick={togglePlay}
        disabled={disabled || !text.trim()}
        className="rounded-full"
      >
        {isPlaying ? (
          <Pause className="w-4 h-4" />
        ) : (
          <Play className="w-4 h-4" />
        )}
      </Button>

      <Volume2 className="w-4 h-4 text-muted-foreground" />

      <div className="w-24">
        <Slider
          value={[speed]}
          onValueChange={([v]) => setSpeed(v)}
          min={0.5}
          max={2}
          step={0.1}
        />
      </div>

      <span className="text-xs text-muted-foreground w-8">
        {speed.toFixed(1)}x
      </span>
    </div>
  );
}