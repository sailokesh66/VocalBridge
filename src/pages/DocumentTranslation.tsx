import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, Loader2, ArrowRightLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import LanguageSelector from '@/components/LanguageSelector';
import TTSPlayer from '@/components/TTSPlayer';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export default function DocumentTranslation() {
  const [originalText, setOriginalText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [targetLang, setTargetLang] = useState('es');
  const [fileName, setFileName] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setIsExtracting(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/extract-document`,
        {
          method: 'POST',
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: formData,
        }
      );
      if (!response.ok) throw new Error('Extraction failed');
      const data = await response.json();
      setOriginalText(data.text || '');
    } catch {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to extract document text.' });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleTranslate = async () => {
    if (!originalText.trim()) return;
    setIsTranslating(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/translate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text: originalText, sourceLang: 'auto', targetLang }),
        }
      );
      if (!response.ok) throw new Error('Translation failed');
      const data = await response.json();
      setTranslatedText(data.translatedText);

      if (user) {
        await supabase.from('translation_history').insert({
          user_id: user.id,
          type: 'document',
          source_language: data.detectedLanguage || 'auto',
          target_language: targetLang,
          source_text: originalText.substring(0, 2000),
          translated_text: data.translatedText.substring(0, 2000),
        });
      }
    } catch {
      toast({ variant: 'destructive', title: 'Translation Error', description: 'Failed to translate document.' });
    } finally {
      setIsTranslating(false);
    }
  };

  const downloadTranslation = () => {
    const blob = new Blob([translatedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translated_${fileName || 'document'}.txt`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">Document Translation</h1>
          <p className="text-muted-foreground mb-8">Upload PDF, DOCX, or TXT files for full document translation</p>

          {/* Upload */}
          <div className="mb-6">
            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt,.doc" onChange={handleFileUpload} className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-8 rounded-2xl border-2 border-dashed border-border hover:border-primary/50 transition-colors flex flex-col items-center gap-3 glass"
              disabled={isExtracting}
            >
              {isExtracting ? (
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              ) : (
                <Upload className="w-8 h-8 text-muted-foreground" />
              )}
              <div className="text-center">
                <p className="font-medium">{fileName || 'Click to upload a document'}</p>
                <p className="text-sm text-muted-foreground">Supports PDF, DOCX, TXT</p>
              </div>
            </button>
          </div>

          {originalText && (
            <>
              <div className="flex items-center gap-4 mb-4">
                <LanguageSelector value={targetLang} onChange={setTargetLang} label="Translate to" excludeAuto />
                <Button onClick={handleTranslate} disabled={isTranslating} className="gradient-primary text-primary-foreground mt-6">
                  {isTranslating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <ArrowRightLeft className="w-4 h-4 mr-2" />}
                  Translate
                </Button>
              </div>

              {/* Side by side */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                    <h3 className="font-semibold">Original</h3>
                  </div>
                  <div className="p-4 rounded-xl glass max-h-[500px] overflow-y-auto">
                    <pre className="whitespace-pre-wrap text-sm">{originalText}</pre>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <h3 className="font-semibold">Translated</h3>
                    </div>
                    {translatedText && (
                      <Button size="sm" variant="ghost" onClick={downloadTranslation}>
                        <Download className="w-4 h-4 mr-1" /> TXT
                      </Button>
                    )}
                  </div>
                  <div className="p-4 rounded-xl glass max-h-[500px] overflow-y-auto">
                    {translatedText ? (
                      <pre className="whitespace-pre-wrap text-sm">{translatedText}</pre>
                    ) : (
                      <p className="text-muted-foreground text-sm">Click translate to see results</p>
                    )}
                  </div>
                </div>
              </div>

              {translatedText && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
                  <TTSPlayer text={translatedText.substring(0, 3000)} language={targetLang} />
                </motion.div>
              )}
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}
