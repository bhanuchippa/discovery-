import React, { useState } from 'react';
import { useListRoadmapItems, useCreateRoadmapItem, useUpdateRoadmapItem } from '@workspace/api-client-react';
import { Map as MapIcon, Plus, GripVertical, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const HORIZONS = [
  { id: 'now', title: 'Now', description: 'In development or up next' },
  { id: 'next', title: 'Next', description: 'Coming in next cycle' },
  { id: 'later', title: 'Later', description: 'Future consideration' }
];

export default function RoadmapPage() {
  const { data: roadmapItems, isLoading } = useListRoadmapItems();
  
  if (isLoading) {
    return (
      <div className="space-y-6 h-full flex flex-col">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
          {[1,2,3].map(i => (
            <div key={i} className="bg-card/50 border rounded-xl p-4">
              <Skeleton className="h-6 w-24 mb-6" />
              <div className="space-y-4">
                {[1,2].map(j => <Skeleton key={j} className="h-32 w-full rounded-lg" />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 h-full flex flex-col pb-4">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <MapIcon className="w-8 h-8 text-primary" />
            Roadmap
          </h1>
          <p className="text-muted-foreground">Evidence-based prioritization. Drag items to reorder.</p>
        </div>
        <AddRoadmapItemDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 min-h-[600px]">
        {HORIZONS.map(horizon => {
          const items = roadmapItems?.filter(i => i.horizon === horizon.id).sort((a, b) => (b.opportunityScore || 0) - (a.opportunityScore || 0)) || [];
          
          return (
            <div key={horizon.id} className="flex flex-col bg-muted/30 rounded-2xl border border-border/50 overflow-hidden">
              <div className="p-4 border-b bg-card/40 backdrop-blur-sm">
                <div className="flex justify-between items-center mb-1">
                  <h2 className="font-bold text-lg capitalize">{horizon.title}</h2>
                  <Badge variant="secondary" className="bg-background">{items.length}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{horizon.description}</p>
              </div>
              
              <div className="flex-1 p-3 space-y-3 overflow-y-auto">
                {items.length === 0 ? (
                  <div className="h-24 flex items-center justify-center border border-dashed rounded-xl border-border/60 text-muted-foreground text-sm">
                    Drop items here
                  </div>
                ) : (
                  items.map(item => (
                    <RoadmapCard key={item.id} item={item} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RoadmapCard({ item }: { item: any }) {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateRoadmapItem();

  return (
    <div className="bg-card rounded-xl border shadow-sm p-4 cursor-grab active:cursor-grabbing hover:border-primary/40 hover:shadow-md transition-all group">
      <div className="flex gap-2">
        <div className="mt-1 opacity-20 group-hover:opacity-100 transition-opacity">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-2 gap-2">
            <Badge variant="outline" className={`text-[10px] border-0 bg-opacity-15 shrink-0 ${getPriorityStyle(item.priority)}`}>
              {item.priority}
            </Badge>
            <Badge variant="secondary" className="text-[10px] font-mono shrink-0">
              Score: {item.opportunityScore || 0}
            </Badge>
          </div>
          
          <h3 className="font-semibold text-sm leading-tight mb-2 group-hover:text-primary transition-colors">
            {item.title}
          </h3>
          
          {item.problem && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
              {item.problem}
            </p>
          )}

          <div className="flex items-center justify-between mt-4">
            <span className={cn(
              "text-[10px] font-medium px-2 py-0.5 rounded uppercase tracking-wider",
              getStatusStyle(item.status)
            )}>
              {item.status?.replace('_', ' ') || 'Planned'}
            </span>
            
            {item.estimatedEffort && (
              <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded uppercase">
                Effort: {item.estimatedEffort}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AddRoadmapItemDialog() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [horizon, setHorizon] = useState('next');
  const [priority, setPriority] = useState('medium');
  const [effort, setEffort] = useState('medium');
  const [problem, setProblem] = useState('');
  
  const createMutation = useCreateRoadmapItem();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSave = () => {
    if (!title) {
      toast({ title: "Title required", variant: "destructive" });
      return;
    }

    createMutation.mutate({
      data: {
        title,
        horizon: horizon as any,
        priority: priority as any,
        estimatedEffort: effort as any,
        problem,
        status: 'planned'
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/roadmap'] });
        toast({ title: "Item added to roadmap" });
        setOpen(false);
        setTitle('');
        setProblem('');
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Add Item
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add to Roadmap</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Feature or Initiative Title</Label>
            <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. SSO Integration" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Horizon</Label>
              <Select value={horizon} onValueChange={setHorizon}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="now">Now</SelectItem>
                  <SelectItem value="next">Next</SelectItem>
                  <SelectItem value="later">Later</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid gap-2">
            <Label>Estimated Effort</Label>
            <Select value={effort} onValueChange={setEffort}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
                <SelectItem value="xl">Extra Large</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label>Problem Description</Label>
            <Textarea 
              value={problem} 
              onChange={e => setProblem(e.target.value)}
              placeholder="What problem does this solve for users?"
              className="h-24 text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={createMutation.isPending}>
            {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save to Roadmap
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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

function getStatusStyle(status: string) {
  switch (status) {
    case 'in_progress': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
    case 'completed': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
    case 'cancelled': return 'bg-gray-500/10 text-gray-500';
    default: return 'bg-muted text-muted-foreground'; // planned
  }
}
