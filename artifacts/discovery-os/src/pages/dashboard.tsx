import React from 'react';
import { useGetDashboardStats, useGetTrends, useListRoadmapItems } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  ArrowUpRight, 
  Files, 
  Lightbulb, 
  AlertOctagon, 
  Users,
  Target,
  Map as MapIcon
} from 'lucide-react';
import { Link } from 'wouter';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: trends, isLoading: trendsLoading } = useGetTrends({ weeks: 8 });
  const { data: roadmapItems, isLoading: roadmapLoading } = useListRoadmapItems({ horizon: 'now' });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your product discovery pipeline.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard 
          title="Total Research" 
          value={stats?.totalResearch} 
          trend={stats?.weeklyResearch} 
          trendLabel="this week"
          icon={Files} 
          loading={statsLoading} 
          delay={0}
        />
        <KpiCard 
          title="Insights Extracted" 
          value={stats?.totalInsights} 
          trend={12} 
          trendLabel="vs last month"
          icon={Lightbulb} 
          loading={statsLoading} 
          delay={0.1}
        />
        <KpiCard 
          title="Pain Points" 
          value={stats?.totalPainPoints} 
          trend={stats?.highPriorityOpportunities} 
          trendLabel="high priority"
          icon={AlertOctagon} 
          loading={statsLoading} 
          delay={0.2}
          valueColor="text-orange-500"
        />
        <KpiCard 
          title="Segments Tracked" 
          value={stats?.totalSegments} 
          icon={Users} 
          loading={statsLoading} 
          delay={0.3}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        {/* Main Chart */}
        <Card className="md:col-span-4 lg:col-span-5 glass-card overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Discovery Velocity
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2">
            {trendsLoading ? (
              <div className="h-[300px] w-full flex items-center justify-center">
                <Skeleton className="h-[250px] w-[95%]" />
              </div>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trends || []} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorInsights" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorPainPoints" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area type="monotone" dataKey="insights" name="Insights" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorInsights)" />
                    <Area type="monotone" dataKey="painPoints" name="Pain Points" stroke="hsl(var(--destructive))" strokeWidth={2} fillOpacity={1} fill="url(#colorPainPoints)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Roadmap Snapshot */}
        <Card className="md:col-span-3 lg:col-span-2 glass-card flex flex-col">
          <CardHeader>
            <CardTitle>Now Building</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            {roadmapLoading ? (
              Array(4).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-lg" />
              ))
            ) : roadmapItems?.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4 border border-dashed rounded-lg bg-muted/20">
                <MapIcon className="w-8 h-8 text-muted-foreground mb-2 opacity-50" />
                <p className="text-sm text-muted-foreground">Nothing scheduled for 'Now'</p>
                <Link href="/roadmap" className="text-xs text-primary hover:underline mt-2">Go to Roadmap</Link>
              </div>
            ) : (
              roadmapItems?.slice(0, 4).map((item) => (
                <Link key={item.id} href={`/roadmap`} className="group flex items-start gap-3 p-3 rounded-lg border bg-card/50 hover:bg-accent/50 hover:border-primary/30 transition-colors cursor-pointer">
                  <div className="w-2 h-2 mt-1.5 rounded-full shrink-0" style={{ backgroundColor: getPriorityColor(item.priority) }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{item.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-[10px] h-4 px-1">{item.status.replace('_', ' ')}</Badge>
                      {item.opportunityScore && (
                        <span className="text-[10px] text-muted-foreground font-mono bg-muted px-1 rounded">Score: {item.opportunityScore}</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            )}
            
            {roadmapItems && roadmapItems.length > 4 && (
              <Link href="/roadmap" className="text-xs text-center text-muted-foreground hover:text-primary mt-2">
                View {roadmapItems.length - 4} more
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ title, value, trend, trendLabel, icon: Icon, loading, delay, valueColor = "text-foreground" }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="glass-card h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className="p-2 bg-primary/10 rounded-lg">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-8 w-20 mb-2" />
          ) : (
            <div className={`text-3xl font-bold tracking-tight ${valueColor}`}>
              {value !== undefined ? value.toLocaleString() : '-'}
            </div>
          )}
          
          {trend !== undefined && (
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              <span className="text-emerald-500 font-medium flex items-center bg-emerald-500/10 px-1 py-0.5 rounded">
                <ArrowUpRight className="h-3 w-3 mr-0.5" />
                {trend}
              </span>
              {' '}
              {trendLabel}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case 'critical': return 'hsl(var(--destructive))';
    case 'high': return '#f97316'; // orange-500
    case 'medium': return '#eab308'; // yellow-500
    case 'low': return 'hsl(var(--muted-foreground))';
    default: return 'hsl(var(--muted-foreground))';
  }
}
