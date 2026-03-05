'use client';

import { useSearchParams } from 'next/navigation';
import { useState, useEffect, useTransition, Suspense } from 'react';
import { handleGlobalSearch } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Search, Globe, LayoutDashboard, ArrowRight, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils'; // Hakikisha cn imeingizwa kuzuia hitilafu

function SearchResults() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { toast } = useToast();

  const [query, setQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const performSearch = (q: string) => {
    if (!q.trim()) return;
    
    startTransition(async () => {
      const response = await handleGlobalSearch(q);
      if (response.error) {
        toast({
          variant: 'destructive',
          title: 'Search Error',
          description: response.error,
        });
      } else {
        setResults(response.data);
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto py-4">
      <div className="flex flex-col gap-4 text-center md:text-left">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">AI Search</h1>
        <p className="text-muted-foreground font-bold text-sm">Tafuta vipaji vya WSendy na maarifa ya dunia kwa kutumia AI ya Gemini.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 bg-white p-2 rounded-[2rem] shadow-xl border-4 border-primary/5">
        <Input 
          className="flex-1 border-none bg-transparent h-14 px-6 text-lg font-black focus-visible:ring-0" 
          placeholder="Tafuta chochote hapa..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button size="lg" className="rounded-2xl px-8 h-14 bg-primary font-black shadow-lg" disabled={isPending}>
          {isPending ? <Loader2 className="h-6 w-6 animate-spin" /> : <><Search className="mr-2 h-5 w-5" /> TAFUTA</>}
        </Button>
      </form>

      {isPending && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="font-black text-slate-400 italic animate-pulse">AI inakagua database na mtandao wa dunia...</p>
        </div>
      )}

      {results && !isPending && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-gradient-to-br from-primary/5 to-white overflow-hidden">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="flex items-center gap-2 text-xl font-black italic text-primary">
                <Sparkles className="h-6 w-6" /> Muhtasari wa AI (Vipaji & Maarifa)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
              <p className="text-lg leading-relaxed font-medium text-slate-800 italic">
                {results.summary}
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 ml-4">Matokeo ya Utafutaji</h3>
            {results.results.map((item: any, idx: number) => (
              <Card key={idx} className="rounded-[2rem] border-none shadow-lg hover:shadow-2xl transition-all group bg-white overflow-hidden border-l-8 border-primary/20">
                <CardContent className="p-6 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={cn(
                      "p-3 rounded-2xl shrink-0",
                      item.type === 'internal' ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"
                    )}>
                      {item.type === 'internal' ? <LayoutDashboard className="h-6 w-6" /> : <Globe className="h-6 w-6" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-black text-slate-900 group-hover:text-primary transition-colors">{item.title}</h4>
                        <span className="text-[9px] font-black uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-full text-slate-500">
                          {item.type === 'internal' ? 'NDANI' : 'NJE'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 font-medium leading-snug">{item.description}</p>
                    </div>
                  </div>
                  {item.url ? (
                    <Button asChild variant="ghost" size="icon" className="rounded-full text-primary hover:bg-primary/5">
                      <a href={item.url} target="_blank" rel="noopener noreferrer"><ArrowRight className="h-5 w-5" /></a>
                    </Button>
                  ) : (
                    <Button variant="ghost" size="icon" className="rounded-full text-slate-300">
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {!results && !isPending && !initialQuery && (
        <div className="text-center py-20 opacity-20">
          <Search className="h-24 w-24 mx-auto mb-4" />
          <p className="font-black italic text-xl">Andika chochote unachotaka kutafuta hapo juu kuanza...</p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>}>
      <SearchResults />
    </Suspense>
  );
}
