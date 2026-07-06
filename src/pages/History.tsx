import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Mic, Type, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { getLanguageName, getLanguageFlag } from '@/lib/languages';
import { format } from 'date-fns';

interface HistoryItem {
  id: string;
  type: string;
  source_language: string;
  target_language: string;
  source_text: string;
  translated_text: string;
  created_at: string;
}

const typeIcons: Record<string, typeof Mic> = { voice: Mic, text: Type, document: FileText };

export default function History() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchHistory = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('translation_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to load history.' });
    } else {
      setItems(data || []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchHistory(); }, [user]);

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from('translation_history').delete().eq('id', id);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete.' });
    } else {
      setItems(prev => prev.filter(i => i.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
      toast({ title: 'Deleted', description: 'Translation removed from history.' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-12 px-4 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold mb-2">Translation History</h1>
          <p className="text-muted-foreground mb-8">View and manage your past translations</p>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 glass rounded-2xl">
              <p className="text-muted-foreground">No translations yet. Start translating!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-1 space-y-2 max-h-[600px] overflow-y-auto pr-2">
                {items.map(item => {
                  const Icon = typeIcons[item.type] || Type;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className={`w-full text-left p-3 rounded-xl transition-colors ${selectedItem?.id === item.id ? 'bg-primary/10 border border-primary/30' : 'glass hover:bg-secondary/50'}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <Badge variant="outline" className="text-xs capitalize">{item.type}</Badge>
                      </div>
                      <p className="text-sm truncate">{item.source_text}</p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <span>{getLanguageFlag(item.source_language)} → {getLanguageFlag(item.target_language)}</span>
                        <span className="ml-auto">{format(new Date(item.created_at), 'MMM d, HH:mm')}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-2">
                {selectedItem ? (
                  <div className="glass rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className="capitalize">{selectedItem.type}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {getLanguageName(selectedItem.source_language)} → {getLanguageName(selectedItem.target_language)}
                        </span>
                      </div>
                      <Button size="icon" variant="ghost" onClick={() => deleteItem(selectedItem.id)} className="text-destructive hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Original</h4>
                        <div className="p-3 rounded-lg bg-secondary/50 text-sm max-h-60 overflow-y-auto whitespace-pre-wrap">{selectedItem.source_text}</div>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Translation</h4>
                        <div className="p-3 rounded-lg bg-secondary/50 text-sm max-h-60 overflow-y-auto whitespace-pre-wrap">{selectedItem.translated_text}</div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{format(new Date(selectedItem.created_at), 'MMMM d, yyyy · h:mm a')}</p>
                  </div>
                ) : (
                  <div className="glass rounded-2xl p-12 text-center text-muted-foreground">
                    Select a translation to view details
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
