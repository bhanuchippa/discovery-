import React, { useState } from 'react';
import { useAiSearch } from '@workspace/api-client-react';
import { Search as SearchIcon, BrainCircuit, ArrowRight, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'wouter';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const searchMutation = useAiSearch();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setHasSearched(true);
    searchMutation.mutate({ query });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 h-full flex flex-col pt-8">
      <div className="text-center space-y-4 mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight">Ask DiscoveryOS</h1>
        <p className="text-xl text-muted-foreground">Search your entire qualitative knowledge base using natural language.</p>
      </div>

      <form onSubmit={handleSearch} className="relative group">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
        <div className="relative flex items-center">
          <SearchIcon className="absolute left-6 h-6 w-6 text-primary" />
          <Input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. What are enterprise users saying about the new dashboard?" 
            className="w-full pl-16 pr-32 h-20 text-lg rounded-full border-2 border-primary/20 bg-card shadow-lg focus-visible:ring-primary"
          />
          <Button 
            type="submit" 
            size="lg" 
            className="absolute right-3 h-14 rounded-full px-8 bg-primary hover:bg-primary/90"
            disabled={searchMutation.isPending || !query.trim()}
          >
            {searchMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Ask AI'}
          </Button>
        </div>
      </form>

      {hasSearched && (
        <div className="mt-12 space-y-8 animate-in fade-in duration-500">
          {searchMutation.isPending ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <BrainCircuit className="h-12 w-12 text-primary mb-6 animate-pulse" />
              <p className="text-lg">Synthesizing millions of data points...</p>
            </div>
          ) : searchMutation.data ? (
            <>
              <Card className="glass-card border-primary/30 shadow-xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 to-indigo-500" />
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 mb-6 pb-6 border-b">
                    <BrainCircuit className="h-6 w-6 text-primary" />
                    <h2 className="text-xl font-semibold">AI Synthesis</h2>
                  </div>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-base leading-relaxed">
                    {searchMutation.data.answer}
                  </div>
                </CardContent>
              </Card>

              {searchMutation.data.sources?.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground ml-2">Supporting Evidence</h3>
                  <div className="grid gap-3">
                    {searchMutation.data.sources.map((source, i) => (
                      <Link key={i} href={`/${source.type.replace('_', '-')}s/${source.id}`} className="group">
                        <Card className="hover:border-primary/50 transition-colors bg-card/50 hover:bg-card shadow-sm cursor-pointer">
                          <CardContent className="p-4 flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="secondary" className="text-[10px] uppercase">{source.type.replace('_', ' ')}</Badge>
                                <span className="font-semibold text-sm group-hover:text-primary transition-colors">{source.title}</span>
                              </div>
                              {source.excerpt && <p className="text-xs text-muted-foreground line-clamp-1 italic">"...{source.excerpt}..."</p>}
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all translate-x-2 group-hover:translate-x-0" />
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : searchMutation.isError ? (
            <div className="text-center text-destructive py-10">
              Failed to generate answer. Please try again.
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
