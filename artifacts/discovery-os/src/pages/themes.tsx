import React from 'react';
import { useListThemes } from '@workspace/api-client-react';
import { Hash, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function ThemesPage() {
  const { data: themes, isLoading } = useListThemes();

  return (
    <div className="space-y-8 h-full flex flex-col pb-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Hash className="w-8 h-8 text-indigo-500" />
          Theme Clusters
        </h1>
        <p className="text-muted-foreground">AI-generated topics automatically grouped from raw insights.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))
        ) : themes?.length === 0 ? (
          <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl bg-card text-muted-foreground">
            No themes clustered yet. Run analysis on research items to generate themes.
          </div>
        ) : (
          themes?.map(theme => (
            <Card key={theme.id} className="glass-card shadow-sm hover:-translate-y-1 transition-transform border-border/60">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded" 
                      style={{ backgroundColor: theme.color || 'hsl(var(--primary))' }} 
                    />
                    <h3 className="font-bold text-lg">{theme.name}</h3>
                  </div>
                  <Badge variant="outline" className={getImpactStyle(theme.businessImpact || 'low')}>
                    {theme.businessImpact}
                  </Badge>
                </div>
                
                <p className="text-sm text-muted-foreground mb-6 line-clamp-2 min-h-[40px]">
                  {theme.description || 'No description available.'}
                </p>
                
                <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border/50 text-center">
                  <div>
                    <div className="text-xl font-bold">{theme.insightCount}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Insights</div>
                  </div>
                  <div className="border-x border-border/50">
                    <div className="text-xl font-bold">{theme.painPointCount}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Pain Points</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-primary flex items-center justify-center gap-1">
                      {theme.priorityScore} <TrendingUp className="w-3 h-3" />
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Score</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function getImpactStyle(impact: string) {
  switch (impact) {
    case 'critical': return 'border-red-500/50 text-red-500 bg-red-500/10';
    case 'high': return 'border-orange-500/50 text-orange-500 bg-orange-500/10';
    case 'medium': return 'border-yellow-500/50 text-yellow-600 dark:text-yellow-400 bg-yellow-500/10';
    default: return 'border-gray-500/50 text-gray-500 bg-gray-500/10';
  }
}
