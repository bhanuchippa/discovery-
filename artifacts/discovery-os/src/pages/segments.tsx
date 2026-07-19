import React from 'react';
import { useListSegments } from '@workspace/api-client-react';
import { Users, Briefcase, Code, GraduationCap, Building } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function SegmentsPage() {
  const { data: segments, isLoading } = useListSegments();

  return (
    <div className="space-y-8 h-full flex flex-col pb-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Users className="w-8 h-8 text-fuchsia-500" />
          User Segments
        </h1>
        <p className="text-muted-foreground">How different groups experience your product.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-56 w-full rounded-xl" />
          ))
        ) : segments?.length === 0 ? (
          <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl bg-card text-muted-foreground">
            No segments created yet.
          </div>
        ) : (
          segments?.map(segment => (
            <Card key={segment.id} className="glass-card shadow-sm border-border/60">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-fuchsia-500/10 text-fuchsia-500 rounded-lg">
                      {getSegmentIcon(segment.type)}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg leading-none mb-1">{segment.name}</h3>
                      <p className="text-xs text-muted-foreground capitalize">{segment.type.replace('_', ' ')}</p>
                    </div>
                  </div>
                  {segment.customerValue && (
                    <Badge variant="outline" className={getValueStyle(segment.customerValue)}>
                      {segment.customerValue} Value
                    </Badge>
                  )}
                </div>
                
                {segment.topRequest && (
                  <div className="mb-6 p-3 bg-muted/50 rounded-lg border border-border/50">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Top Request</p>
                    <p className="text-sm font-medium">{segment.topRequest}</p>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4 mt-auto">
                  <div className="bg-card border rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold mb-1">{segment.insightCount}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Total Insights</div>
                  </div>
                  <div className="bg-card border rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-destructive mb-1">{segment.painPointCount}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Pain Points</div>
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

function getSegmentIcon(type: string) {
  switch (type) {
    case 'enterprise': return <Building className="w-5 h-5" />;
    case 'developer': return <Code className="w-5 h-5" />;
    case 'startup': return <Briefcase className="w-5 h-5" />;
    case 'student': return <GraduationCap className="w-5 h-5" />;
    default: return <Users className="w-5 h-5" />;
  }
}

function getValueStyle(value: string) {
  switch (value) {
    case 'high': return 'text-emerald-600 border-emerald-500/30 bg-emerald-500/5';
    case 'medium': return 'text-blue-600 border-blue-500/30 bg-blue-500/5';
    default: return 'text-gray-500 border-gray-500/30 bg-gray-500/5';
  }
}
