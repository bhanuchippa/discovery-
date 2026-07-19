import React, { useState } from 'react';
import { useRoute, Link } from 'wouter';
import { useGetResearch, useListInsights, useAnalyzeResearch } from '@workspace/api-client-react';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  BrainCircuit, 
  FileText, 
  Lightbulb, 
  AlertOctagon, 
  Target, 
  Loader2,
  Clock,
  Play,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function ResearchDetailPage() {
  const [, params] = useRoute('/research/:id');
  const id = parseInt(params?.id || '0');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: research, isLoading: isResearchLoading } = useGetResearch(id, { 
    query: { enabled: !!id, queryKey: ['/api/research', id] } 
  });
  
  const { data: insights, isLoading: isInsightsLoading } = useListInsights({ researchId: id }, {
    query: { enabled: !!id, queryKey: ['/api/insights', { researchId: id }] }
  });

  const analyzeMutation = useAnalyzeResearch({
    mutation: {
      onSuccess: () => {
        toast({ title: "Analysis started", description: "We are processing this document." });
        queryClient.invalidateQueries({ queryKey: ['/api/research', id] });
      }
    }
  });

  if (isResearchLoading) {
    return <div className="p-8 space-y-6">
      <Skeleton className="h-8 w-24 mb-6" />
      <Skeleton className="h-12 w-2/3" />
      <div className="flex gap-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-6 w-32" />
      </div>
      <div className="grid grid-cols-3 gap-6 mt-8">
        <Skeleton className="h-[400px] col-span-2" />
        <Skeleton className="h-[400px] col-span-1" />
      </div>
    </div>;
  }

  if (!research) {
    return <div className="p-8 text-center">Research item not found.</div>;
  }

  return (
    <div className="space-y-6 h-full flex flex-col pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="shrink-0 rounded-full">
            <Link href="/research"><ArrowLeft className="w-5 h-5" /></Link>
          </Button>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="capitalize">{research.type.replace('_', ' ')}</Badge>
            {research.status === 'processing' ? (
              <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> Analyzing
              </Badge>
            ) : research.status === 'completed' ? (
              <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">Analysis Complete</Badge>
            ) : (
              <Badge variant="secondary">Pending Analysis</Badge>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Share2 className="w-4 h-4 mr-2" /> Share
          </Button>
          {(research.status === 'pending' || research.status === 'failed') && (
            <Button 
              size="sm" 
              onClick={() => analyzeMutation.mutate({ id })}
              disabled={analyzeMutation.isPending}
            >
              {analyzeMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
              Run Analysis
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{research.title}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {format(new Date(research.createdAt), 'MMMM d, yyyy')}</span>
          {research.wordCount && <span>• {research.wordCount.toLocaleString()} words</span>}
          {research.sentiment && (
            <span className="capitalize flex items-center gap-1">
              • Sentiment: <span className={getSentimentColor(research.sentiment)}>{research.sentiment}</span>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 items-start">
        <div className="xl:col-span-2 space-y-6">
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="w-full justify-start bg-transparent border-b rounded-none h-auto p-0 space-x-6">
              <TabsTrigger value="content" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-3 pt-2 px-1">
                Transcript & Content
              </TabsTrigger>
              <TabsTrigger value="summary" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-3 pt-2 px-1">
                AI Summary
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="content" className="mt-6">
              <Card className="glass-card shadow-sm border-border/50">
                <CardContent className="p-6">
                  {research.textContent ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-p:text-muted-foreground whitespace-pre-wrap font-sans">
                      {research.textContent}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
                      <FileText className="w-12 h-12 mb-4 opacity-20" />
                      <p>No text content available.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="summary" className="mt-6">
               <Card className="glass-card shadow-sm border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg text-primary">
                    <BrainCircuit className="w-5 h-5" /> Executive Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground leading-relaxed">
                    {research.description || "The AI hasn't generated a summary for this document yet. Run analysis to extract key takeaways."}
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="xl:col-span-1 space-y-6">
          <div className="sticky top-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" /> Extracted Insights
              </h3>
              <Badge variant="outline" className="bg-card">{insights?.length || 0}</Badge>
            </div>
            
            {research.status === 'processing' ? (
              <div className="p-8 text-center border rounded-xl glass-card flex flex-col items-center justify-center min-h-[300px]">
                <BrainCircuit className="w-10 h-10 text-primary mb-4 animate-pulse" />
                <h4 className="font-medium mb-2">AI is analyzing</h4>
                <p className="text-sm text-muted-foreground">Extracting pain points, feature requests, and themes...</p>
              </div>
            ) : isInsightsLoading ? (
               <div className="space-y-3">
                 {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
               </div>
            ) : insights?.length === 0 ? (
              <div className="p-6 text-center border border-dashed rounded-xl bg-card/50 text-muted-foreground">
                <p>No insights extracted yet.</p>
                {research.status !== 'completed' && (
                  <Button variant="link" onClick={() => analyzeMutation.mutate({ id })} className="mt-2 text-primary">
                    Run Analysis Now
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto pr-2 pb-12">
                {insights?.map(insight => (
                  <Card key={insight.id} className="hover:border-primary/50 transition-colors shadow-sm cursor-pointer group">
                    <CardContent className="p-4 flex flex-col gap-2">
                      <div className="flex justify-between items-start gap-2">
                        <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">{insight.type.replace('_', ' ')}</Badge>
                        <Badge 
                          variant="outline" 
                          className={`text-[10px] border-0 bg-opacity-10 ${getPriorityStyle(insight.priority)}`}
                        >
                          {insight.priority}
                        </Badge>
                      </div>
                      <h4 className="font-medium text-sm group-hover:text-primary transition-colors">{insight.title}</h4>
                      {insight.quote && (
                        <blockquote className="border-l-2 border-primary/30 pl-3 mt-1 text-xs text-muted-foreground italic line-clamp-2">
                          "{insight.quote}"
                        </blockquote>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getPriorityStyle(priority: string) {
  switch (priority) {
    case 'critical': return 'bg-red-500 text-red-500 dark:text-red-400';
    case 'high': return 'bg-orange-500 text-orange-600 dark:text-orange-400';
    case 'medium': return 'bg-yellow-500 text-yellow-600 dark:text-yellow-400';
    case 'low': return 'bg-gray-500 text-gray-600 dark:text-gray-400';
    default: return 'bg-gray-500 text-gray-600 dark:text-gray-400';
  }
}

function getSentimentColor(sentiment: string) {
  switch (sentiment) {
    case 'positive': return 'text-emerald-500';
    case 'negative': return 'text-red-500';
    case 'mixed': return 'text-yellow-500';
    case 'neutral': return 'text-gray-500';
    default: return 'text-gray-500';
  }
}
