import React, { useState } from 'react';
import { useListResearch, useCreateResearch } from '@workspace/api-client-react';
import { Link } from 'wouter';
import { format } from 'date-fns';
import { 
  Plus, 
  Search, 
  FileText, 
  Video, 
  MessageSquare, 
  HelpCircle, 
  Inbox,
  Filter,
  MoreVertical,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function ResearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  const { data: research, isLoading } = useListResearch({ 
    status: statusFilter !== 'all' ? statusFilter as any : undefined,
    type: typeFilter !== 'all' ? typeFilter as any : undefined
  });

  const filteredResearch = research?.filter(r => 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (r.description && r.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Research Repository</h1>
          <p className="text-muted-foreground">Upload and manage your qualitative data.</p>
        </div>
        <UploadDialog />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search transcripts, feedback..." 
            className="pl-9 bg-card"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[140px] bg-card">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="interview">Interview</SelectItem>
              <SelectItem value="survey">Survey</SelectItem>
              <SelectItem value="support_ticket">Support Ticket</SelectItem>
              <SelectItem value="feedback">Feedback</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] bg-card">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-xl border bg-card shadow-sm">
        {isLoading ? (
          <div className="divide-y">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="p-4 flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
                <Skeleton className="h-8 w-24 rounded-full" />
              </div>
            ))}
          </div>
        ) : filteredResearch?.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Inbox className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-medium mb-1">No research found</h3>
            <p className="text-muted-foreground mb-4 max-w-sm">
              Upload customer interviews, survey responses, or support tickets to start discovering insights.
            </p>
            <UploadDialog variant="secondary" />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredResearch?.map((item) => (
              <Link key={item.id} href={`/research/${item.id}`} className="flex items-start sm:items-center gap-4 p-4 hover:bg-muted/50 transition-colors group">
                <div className={cn("p-2.5 rounded-xl border shadow-sm shrink-0", getTypeColor(item.type))}>
                  {getTypeIcon(item.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold truncate group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="capitalize">{item.type.replace('_', ' ')}</span>
                    </span>
                    <span className="hidden sm:inline">•</span>
                    <span>{format(new Date(item.createdAt), 'MMM d, yyyy')}</span>
                    {item.wordCount && (
                      <>
                        <span className="hidden sm:inline">•</span>
                        <span>{item.wordCount.toLocaleString()} words</span>
                      </>
                    )}
                    {item.insightCount !== undefined && item.insightCount > 0 && (
                      <>
                        <span className="hidden sm:inline">•</span>
                        <span className="text-primary font-medium">{item.insightCount} insights</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={item.status} />
                  
                  <div className="hidden sm:block opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.preventDefault()}>
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function UploadDialog({ variant = "default" }: { variant?: "default" | "secondary" }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<string>('interview');
  const [content, setContent] = useState('');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createResearch = useCreateResearch();

  const handleUpload = () => {
    if (!title || !content) {
      toast({ title: "Validation Error", description: "Title and content are required.", variant: "destructive" });
      return;
    }

    createResearch.mutate(
      { data: { title, type: type as any, textContent: content, status: 'completed' as any } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['/api/research'] });
          toast({ title: "Research uploaded", description: "AI analysis will begin shortly." });
          setOpen(false);
          setTitle('');
          setContent('');
        },
        onError: () => {
          toast({ title: "Upload failed", description: "Something went wrong. Please try again.", variant: "destructive" });
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} className={variant === 'default' ? "bg-primary hover:bg-primary/90" : ""}>
          <Plus className="w-4 h-4 mr-2" />
          Upload Data
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Upload Research Data</DialogTitle>
          <DialogDescription>
            Paste your interview transcript, survey responses, or user feedback here.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">Title</Label>
            <Input 
              id="title" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              placeholder="E.g. Q3 Enterprise User Interview - Acme Corp" 
              className="col-span-3" 
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="col-span-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="interview">User Interview</SelectItem>
                <SelectItem value="survey">Survey Responses</SelectItem>
                <SelectItem value="support_ticket">Support Ticket</SelectItem>
                <SelectItem value="feedback">General Feedback</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="content" className="text-right pt-2">Content</Label>
            <Textarea 
              id="content" 
              value={content} 
              onChange={e => setContent(e.target.value)} 
              placeholder="Paste raw text content here..." 
              className="col-span-3 h-48 font-mono text-sm" 
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleUpload} disabled={createResearch.isPending}>
            {createResearch.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Upload & Analyze
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case 'completed':
      return <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">Analyzed</Badge>;
    case 'processing':
      return <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Processing</Badge>;
    case 'failed':
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="secondary">Pending</Badge>;
  }
}

function getTypeIcon(type: string) {
  switch (type) {
    case 'interview': return <MessageSquare className="w-5 h-5" />;
    case 'survey': return <FileText className="w-5 h-5" />;
    case 'support_ticket': return <HelpCircle className="w-5 h-5" />;
    case 'transcript': return <Video className="w-5 h-5" />;
    default: return <FileText className="w-5 h-5" />;
  }
}

function getTypeColor(type: string) {
  switch (type) {
    case 'interview': return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20';
    case 'survey': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    case 'support_ticket': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    default: return 'bg-primary/10 text-primary border-primary/20';
  }
}

function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}
