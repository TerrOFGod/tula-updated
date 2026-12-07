"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/state/store/store";
import { useLocale } from '@/shared/i18n/locale-context';
import { authenticatedFetch } from '@/infrastructure/api/api-client';
import { toast } from "sonner";
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/ui/card';
import { GitCommit, GitBranch, RotateCcw, Clock, AlertTriangle } from "lucide-react";

interface CommitHistory {
  id: string;
  message: string;
  createdAt: string;
  payload: any;
}

const commitsCache = new Map<string, CommitHistory[]>();

export const VcsSidebar = ({ graphId }: { graphId?: string | null }) => {
  const { t } = useLocale();
  const setNodes = useStore((state) => state.setNodes);
  const setEdges = useStore((state) => state.setEdges);
  const [commits, setCommits] = useState<CommitHistory[]>(() =>
    graphId ? commitsCache.get(graphId) ?? [] : []
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [revertingId, setRevertingId] = useState<string | null>(null);

  const fetchCommits = async (signal?: AbortSignal, bypassCache = false) => {
    if (!graphId) return;
    if (!bypassCache) {
      const cached = commitsCache.get(graphId);
      if (cached) {
        setCommits(cached);
        return;
      }
    }
    try {
      const res = await authenticatedFetch(`/api/graphs/${graphId}/commits`, { signal });
      if (signal?.aborted) return;
      if (res.ok) {
        const data = await res.json();
        commitsCache.set(graphId, data);
        setCommits(data);
      }
    } catch (e: unknown) {
      if ((e as { name?: string })?.name === "AbortError") return;
      console.error(e);
      toast.error("Failed to load history");
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchCommits(controller.signal);
    return () => controller.abort();
  }, [graphId]);

  const handleCommit = async () => {
    if (!graphId) return;
    if (!message.trim()) {
      toast.error("Please enter a commit message");
      return;
    }
    setLoading(true);
    try {
      const { nodes, edges } = useStore.getState();
      const res = await authenticatedFetch(`/api/graphs/${graphId}/commits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, nodes, edges }),
      });
      if (res.ok) {
        toast.success("Graph version committed successfully!");
        setMessage("");
        commitsCache.delete(graphId);
        fetchCommits(undefined, true);
      } else {
        toast.error("Failed to commit graph");
      }
    } catch (e) {
      console.error(e);
      toast.error("Connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleRevert = async (commitId: string) => {
    if (!graphId) return;
    
    // Check if there are unsaved changes. 
    // Actually, warning is requested by user.
    if (!confirm("Внимание! При откате к старой версии текущее состояние графа будет утеряно, если вы его не закоммитили. Продолжить?")) {
      return;
    }

    setRevertingId(commitId);
    try {
      const res = await authenticatedFetch(`/api/graphs/${graphId}/commits/${commitId}/revert`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        // Assume data returns the updated graph structure (nodes/edges).
        // Since graph auto-sync happens in FlowWrapper on load, we could just reload the window or manually set nodes.
        // Let's manually set nodes to avoid refresh
        const revertedNodes = data.nodes?.map((n: any) => ({
          id: n.nodeId,
          type: n.type,
          data: n.data || {},
          position: n.data?.position || { x: 0, y: 0 }
        })) || [];
        
        const revertedEdges = data.edges?.map((e: any) => ({
          id: e.edgeId,
          source: e.sourceNodeId,
          target: e.targetNodeId,
          data: e.data || {},
        })) || [];
        
        setNodes(revertedNodes);
        setEdges(revertedEdges);
        toast.success("Graph reverted successfully!");
        commitsCache.delete(graphId);
        fetchCommits(undefined, true);
      } else {
        toast.error("Failed to revert graph");
      }
    } catch (e) {
      console.error(e);
      toast.error("Connection error");
    } finally {
      setRevertingId(null);
    }
  };

  if (!graphId) {
    return <div className="p-4 text-xs text-neutral-500 text-center">Save graph to enable version control.</div>;
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-neutral-50/20">
      <div className="p-4 border-b flex items-center justify-between bg-white sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-indigo-600" />
          <h2 className="font-semibold text-sm text-neutral-800">Version Control</h2>
        </div>
      </div>

      <div className="p-4 border-b bg-white">
        <div className="space-y-3">
          <Textarea 
            placeholder="Commit message (e.g. Added login flow)..." 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="text-xs resize-none h-20"
          />
          <Button 
            onClick={handleCommit} 
            disabled={loading || !message.trim()} 
            size="sm" 
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm gap-2"
          >
            <GitCommit className="h-4 w-4" />
            {loading ? "Committing..." : "Commit Changes"}
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 py-3">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">
            <Clock className="h-3.5 w-3.5" />
            History Timeline
          </div>
          
          {commits.length === 0 ? (
            <div className="p-4 bg-neutral-50 text-neutral-500 text-xs text-center border rounded-lg border-dashed">
              No commits yet. Make your first commit above!
            </div>
          ) : (
            <div className="relative before:absolute before:inset-0 before:ml-[15px] before:w-0.5 before:bg-indigo-100 before:-z-10">
              {commits.map((commit, index) => (
                <div key={commit.id} className="relative flex items-start gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                  <div className="flex flex-col items-center mt-1.5">
                    <div className="h-2 w-2 rounded-full bg-indigo-600 ring-4 ring-white shadow-sm shrink-0" />
                  </div>
                  
                  <Card className="flex-1 shadow-sm border-neutral-200/60 hover:shadow-md transition-shadow">
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-xs text-neutral-500 font-medium">
                          {new Date(commit.createdAt).toLocaleString()}
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-6 text-[10px] px-2 py-0 border-amber-200 text-amber-700 hover:bg-amber-50 hover:text-amber-800 gap-1.5"
                          onClick={() => handleRevert(commit.id)}
                          disabled={revertingId === commit.id}
                        >
                          <RotateCcw className="h-3 w-3" />
                          Revert
                        </Button>
                      </div>
                      <div className="text-sm text-neutral-800 font-semibold leading-snug break-words">
                        {commit.message}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
