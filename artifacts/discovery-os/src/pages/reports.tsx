import React from 'react';
import { useListReports, useCreateReport } from '@workspace/api-client-react';
import { FileText, Plus, Download, Clock, BrainCircuit, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export default function ReportsPage() {
  const { data: reports, isLoading } = useListReports();

  return (
    <div className="space-y-8 h-full flex flex-col">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary" />
            Executive Reports
          </h1>
          <p className="text-muted-foreground">AI-generated summaries of your discovery data for stakeholders.</p>
        </div>
        <GenerateReportDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))
        ) : reports?.length === 0 ? (
          <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl bg-card text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="mb-4">No reports generated yet.</p>
            <GenerateReportDialog />
          </div>
        ) : (
          reports?.map(report => (
            <Card key={report.id} className="flex flex-col glass-card border-border/50 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="bg-card capitalize">{report.type.replace('_', ' ')}</Badge>
                  {report.status === 'generating' ? (
                    <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 flex gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Generating</Badge>
                  ) : report.status === 'ready' ? (
                    <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600">Ready</Badge>
                  ) : (
                    <Badge variant="destructive">Failed</Badge>
                  )}
                </div>
                <CardTitle className="text-xl leading-tight">{report.title}</CardTitle>
                <CardDescription className="flex items-center gap-1.5 mt-2">
                  <Clock className="w-3.5 h-3.5" />
                  {format(new Date(report.createdAt), 'MMM d, yyyy')}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col mt-auto pt-4 border-t">
                {report.summary && (
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                    {report.summary}
                  </p>
                )}
                <div className="flex gap-3 w-full">
                  <Button variant="outline" className="flex-1" disabled={report.status !== 'ready'}>
                    View
                  </Button>
                  <Button variant="default" className="flex-1" disabled={report.status !== 'ready'}>
                    <Download className="w-4 h-4 mr-2" /> PDF
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function GenerateReportDialog() {
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [type, setType] = React.useState('executive_summary');
  const createMutation = useCreateReport();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleGenerate = () => {
    if (!title) {
      toast({ title: "Title required", variant: "destructive" });
      return;
    }
    
    createMutation.mutate({
      data: { title, type: type as any }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/reports'] });
        toast({ title: "Report generation started", description: "This usually takes 1-2 minutes." });
        setOpen(false);
        setTitle('');
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90">
          <BrainCircuit className="w-4 h-4 mr-2" /> Generate Report
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Generate AI Report</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Report Title</Label>
            <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="Q3 Product Discovery Summary" />
          </div>
          <div className="grid gap-2">
            <Label>Report Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="executive_summary">Executive Summary</SelectItem>
                <SelectItem value="pain_points">Top Pain Points Analysis</SelectItem>
                <SelectItem value="feature_requests">Feature Requests Map</SelectItem>
                <SelectItem value="roadmap">Roadmap Justification</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-md mt-2 flex gap-2">
            <BrainCircuit className="w-4 h-4 shrink-0 text-primary" />
            <p>Our AI will synthesize all completed research items into a structured document. This consumes processing credits.</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleGenerate} disabled={createMutation.isPending}>
            {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
