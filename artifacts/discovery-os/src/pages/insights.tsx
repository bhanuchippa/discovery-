import React, { useState } from 'react';
import { useListInsights } from '@workspace/api-client-react';
import { 
  Lightbulb, 
  Search,
  Filter,
  ArrowRight
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link } from 'wouter';

export default function InsightsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const { data: insights, isLoading } = useListInsights({
    type: typeFilter !== 'all' ? typeFilter as any : undefined,
    priority: priorityFilter !== 'all' ? priorityFilter as any : undefined,
  });

  const filteredInsights = insights?.filter(i => 
    i.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (i.quote && i.quote.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Insights Hub</h1>
        <p className="text-muted-foreground">All signals extracted from your research, categorized and prioritized.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search insights, quotes..." 
            className="pl-9 bg-card"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[160px] bg-card">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="feature_request">Feature Request</SelectItem>
              <SelectItem value="pain_point">Pain Point</SelectItem>
              <SelectItem value="goal">User Goal</SelectItem>
              <SelectItem value="positive_feedback">Positive Feedback</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[140px] bg-card">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-48 border rounded-xl bg-card p-5 space-y-4">
              <div className="flex justify-between">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-16" />
              </div>
              <Skeleton className="h-5 w-[90%]" />
              <Skeleton className="h-16 w-full" />
            </div>
          ))
        ) : filteredInsights?.length === 0 ? (
          <div className="col-span-full h-[400px] flex flex-col items-center justify-center border border-dashed rounded-xl text-center">
            <Lightbulb className="w-10 h-10 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-1">No insights found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or upload more research.</p>
          </div>
        ) : (
          filteredInsights?.map(insight => (
            <div key={insight.id} className="group relative flex flex-col h-full bg-card rounded-xl border p-5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-300">
              <div className="flex justify-between items-start mb-4">
                <Badge variant="secondary" className="capitalize">
                  {insight.type.replace('_', ' ')}
                </Badge>
                <Badge variant="outline" className={`border-0 bg-opacity-10 capitalize ${getPriorityStyle(insight.priority)}`}>
                  {insight.priority}
                </Badge>
              </div>
              
              <h3 className="font-semibold text-lg mb-3 leading-snug group-hover:text-primary transition-colors">
                {insight.title}
              </h3>
              
              {insight.quote && (
                <div className="flex-1 mb-4">
                  <blockquote className="border-l-2 border-primary/40 pl-4 py-1 text-sm text-muted-foreground italic">
                    "{insight.quote}"
                  </blockquote>
                </div>
              )}
              
              <div className="mt-auto pt-4 border-t flex justify-between items-center text-xs text-muted-foreground">
                <span className="flex items-center gap-1 font-mono bg-muted px-2 py-1 rounded">
                  Score: {insight.opportunityScore || '-'}
                </span>
                {insight.researchId && (
                  <Link href={`/research/${insight.researchId}`} className="flex items-center gap-1 hover:text-primary transition-colors">
                    Source <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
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
