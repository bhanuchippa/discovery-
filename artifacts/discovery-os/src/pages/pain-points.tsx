import React from 'react';
import { useListPainPoints } from '@workspace/api-client-react';
import { AlertOctagon, TrendingUp, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export default function PainPointsPage() {
  const { data: painPoints, isLoading } = useListPainPoints();

  // Group by priority
  const critical = painPoints?.filter(p => p.priority === 'critical') || [];
  const high = painPoints?.filter(p => p.priority === 'high') || [];
  const others = painPoints?.filter(p => p.priority === 'medium' || p.priority === 'low') || [];

  return (
    <div className="space-y-8 h-full flex flex-col">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
          <AlertOctagon className="w-8 h-8 text-destructive" />
          Pain Points
        </h1>
        <p className="text-muted-foreground">The most critical friction points preventing user success, ranked by impact.</p>
      </div>

      {isLoading ? (
        <div className="space-y-8">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        <div className="space-y-10 pb-12">
          {critical.length > 0 && (
            <PainPointSection title="Critical Issues" color="destructive" items={critical} />
          )}
          {high.length > 0 && (
            <PainPointSection title="High Impact" color="orange-500" items={high} />
          )}
          {others.length > 0 && (
            <PainPointSection title="Monitor" color="yellow-500" items={others} />
          )}
          
          {painPoints?.length === 0 && (
            <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-xl bg-card">
              No pain points identified yet. Upload more user research.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PainPointSection({ title, items, color }: { title: string, items: any[], color: string }) {
  const borderColor = color === 'destructive' ? 'border-destructive/30' : 
                      color === 'orange-500' ? 'border-orange-500/30' : 'border-yellow-500/30';
                      
  const bgColor = color === 'destructive' ? 'bg-destructive/5' : 
                  color === 'orange-500' ? 'bg-orange-500/5' : 'bg-yellow-500/5';
                  
  const textColor = color === 'destructive' ? 'text-destructive' : 
                    color === 'orange-500' ? 'text-orange-500 dark:text-orange-400' : 'text-yellow-600 dark:text-yellow-400';

  return (
    <section>
      <h2 className={`text-xl font-bold mb-4 flex items-center gap-2 ${textColor}`}>
        <div className={`w-3 h-3 rounded-full bg-current`} />
        {title}
        <Badge variant="outline" className="ml-2 bg-background font-mono">{items.length}</Badge>
      </h2>
      <div className={`grid gap-4 md:grid-cols-2 rounded-xl p-4 md:p-6 border ${borderColor} ${bgColor}`}>
        {items.map(item => (
          <Card key={item.id} className="bg-card shadow-sm border-white/5 dark:border-white/5 hover:-translate-y-1 transition-transform">
            <CardContent className="p-5">
              <h3 className="font-semibold text-lg mb-2 leading-tight">{item.title}</h3>
              <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                {item.description || "No description provided."}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5 text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                  <TrendingUp className="w-3 h-3" />
                  Frequency: {item.frequency}x
                </div>
                {item.opportunityScore && (
                  <div className="flex items-center gap-1.5 text-primary bg-primary/10 px-2 py-1 rounded-md">
                    Target Score: {item.opportunityScore}
                  </div>
                )}
                {item.affectedUsers && (
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="w-3 h-3" />
                    ~{item.affectedUsers} affected
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
