'use client';

import { useEffect, useState, useRef } from 'react';
import { authenticatedFetch } from '@/infrastructure/api/api-client';
import { Button } from '@/shared/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/shared/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import Link from 'next/link';
import { Loader2, Plus, Trash2, Edit2, Image as ImageIcon, Settings, Cpu } from 'lucide-react';
import { cn } from '@/shared/utils';

interface GraphMeta {
  id: string;
  title: string;
  description: string;
  icon?: string;
  createdAt: string;
  updatedAt: string;
}

interface DashboardProps {
  onSelectGraph: (id: string) => void;
}

export function Dashboard({ onSelectGraph }: DashboardProps) {
  const [graphs, setGraphs] = useState<GraphMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [editGraph, setEditGraph] = useState<GraphMeta | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadAbortRef = useRef<AbortController | null>(null);

  const loadGraphs = async () => {
    if (loadAbortRef.current) {
      loadAbortRef.current.abort();
    }
    const controller = new AbortController();
    loadAbortRef.current = controller;
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/graphs', { signal: controller.signal });
      if (controller.signal.aborted) return;
      if (res.ok) {
        setGraphs(await res.json());
      }
    } catch (e: unknown) {
      if ((e as { name?: string })?.name !== 'AbortError') {
        console.error(e);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('tula_jwt_token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.username) {
          setUserEmail(payload.username);
        }
      } catch (e) {}
    }

    loadGraphs();
    
    const handleAuth = () => loadGraphs();
    window.addEventListener('authenticated', handleAuth);
    return () => {
      window.removeEventListener('authenticated', handleAuth);
      loadAbortRef.current?.abort();
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('tula_jwt_token');
    window.dispatchEvent(new Event('unauthorized'));
  };

  const handleCreate = async () => {
    try {
      const res = await authenticatedFetch('/api/graphs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Simulation Graph', description: 'Describe your graph here.' }),
      });
      if (res.ok) {
        const newGraph = await res.json();
        onSelectGraph(newGraph.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this graph? This action cannot be undone.')) return;
    try {
      const res = await authenticatedFetch(`/api/graphs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setGraphs(prev => prev.filter(g => g.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (e: React.MouseEvent, graph: GraphMeta) => {
    e.stopPropagation();
    setEditGraph(graph);
    setEditTitle(graph.title);
    setEditDesc(graph.description || '');
    setEditIcon(graph.icon || '');
  };

  const saveEdit = async () => {
    if (!editGraph) return;
    setIsSaving(true);
    try {
      const res = await authenticatedFetch(`/api/graphs/${editGraph.id}/meta`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle, description: editDesc, icon: editIcon })
      });
      if (res.ok) {
        const updated = await res.json();
        setGraphs(prev => prev.map(g => g.id === updated.id ? updated : g));
        setEditGraph(null);
      }
    } catch (e) {
      console.error(e);
    }
    setIsSaving(false);
  };

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Check file size (max 1MB to avoid huge database blobs)
    if (file.size > 1024 * 1024) {
      alert('Image is too large. Please select an image under 1MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setEditIcon(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full min-h-screen bg-slate-50"><Loader2 className="w-12 h-12 text-indigo-500 animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 relative">
      {/* Premium background effects */}
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-indigo-100/60 to-transparent pointer-events-none" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-300/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-32 -left-24 w-72 h-72 bg-blue-300/30 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto p-8 max-w-6xl relative z-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 bg-white/70 backdrop-blur-md p-6 rounded-2xl border border-white/50 shadow-sm">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-blue-600">My Simulations</h1>
            <p className="text-slate-500 mt-2 font-medium">Manage and run your system graphs</p>
          </div>
          
          <div className="flex items-center gap-4">
            {userEmail && (
              <div className="flex items-center gap-3 text-sm text-slate-600 bg-white/80 px-4 py-2 rounded-xl border shadow-sm backdrop-blur-md">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-700">{userEmail}</span>
                <div className="h-4 w-px bg-slate-300 mx-1" />
                <button onClick={handleLogout} className="text-rose-500 hover:text-rose-600 font-bold transition-colors">Logout</button>
              </div>
            )}
            <Link
              href="/drone-stack"
              className="inline-flex items-center rounded-xl px-5 py-3 font-bold text-indigo-700 bg-white/90 hover:bg-white border border-indigo-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
            >
              <Cpu className="w-5 h-5 mr-2" /> DroneStack
            </Link>
            <Button onClick={handleCreate} className="rounded-xl px-6 py-6 font-bold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 transition-all bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-0.5">
              <Plus className="w-5 h-5 mr-2" /> New Graph
            </Button>
          </div>
        </header>

        {graphs.length === 0 ? (
          <div className="text-center py-24 px-12 bg-white/60 backdrop-blur-sm rounded-3xl border-2 border-dashed border-indigo-200 shadow-sm">
            <div className="bg-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Plus className="w-10 h-10 text-indigo-500" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">No Graphs Yet</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto text-lg">Create your first simulation graph to start modeling your systems.</p>
            <Button onClick={handleCreate} size="lg" className="rounded-xl font-bold px-8 shadow-lg shadow-indigo-200">Create Graph</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {graphs.map(graph => (
              <div 
                key={graph.id} 
                onClick={() => onSelectGraph(graph.id)}
                className="group relative bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-3xl p-6 cursor-pointer hover:bg-white hover:shadow-xl hover:shadow-indigo-100/50 transition-all duration-300 hover:-translate-y-1 flex flex-col h-[280px]"
              >
                {/* Icon & Actions Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100/50 shadow-inner overflow-hidden shrink-0">
                    {graph.icon ? (
                      <img src={graph.icon} alt="Icon" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">📄</span>
                    )}
                  </div>
                  
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-9 w-9 bg-white shadow-sm hover:bg-indigo-50 hover:text-indigo-600 rounded-full border border-slate-100" onClick={(e) => openEdit(e, graph)}>
                      <Settings className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 bg-white shadow-sm hover:bg-rose-50 hover:text-rose-600 rounded-full border border-slate-100" onClick={(e) => handleDelete(e, graph.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-grow">
                  <h3 className="text-xl font-bold text-slate-800 mb-2 line-clamp-1 group-hover:text-indigo-700 transition-colors">{graph.title}</h3>
                  <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed">
                    {graph.description || 'No description provided.'}
                  </p>
                </div>

                {/* Footer / Dates */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-1 text-xs font-medium text-slate-400">
                  <div className="flex justify-between">
                    <span>Created</span>
                    <span className="text-slate-600">{new Date(graph.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Updated</span>
                    <span className="text-slate-600">{new Date(graph.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Edit Metadata Dialog */}
        <Dialog open={!!editGraph} onOpenChange={(val) => !val && setEditGraph(null)}>
          <DialogContent className="sm:max-w-[500px] rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
            <div className="bg-slate-50/50 p-8">
              <DialogHeader className="mb-6">
                <DialogTitle className="text-2xl font-bold">Edit Graph Details</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-24 h-24 rounded-3xl bg-white border-2 border-dashed border-indigo-200 flex flex-col items-center justify-center shadow-sm overflow-hidden hover:border-indigo-400 transition-colors">
                      {editIcon ? (
                        <img src={editIcon} alt="Preview" className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-indigo-300 mb-1" />
                      )}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Edit2 className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleIconUpload} />
                    <p className="text-center text-xs text-indigo-500 font-medium mt-3">Click to upload icon</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title" className="font-semibold text-slate-700">Graph Title</Label>
                  <Input id="title" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="h-12 rounded-xl bg-white focus-visible:ring-indigo-500" placeholder="e.g. Core Banking System" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="desc" className="font-semibold text-slate-700">Description</Label>
                  <Textarea id="desc" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="min-h-[100px] rounded-xl bg-white focus-visible:ring-indigo-500 resize-none" placeholder="What is this simulation about?" />
                </div>
              </div>

              <DialogFooter className="mt-8 gap-3 sm:gap-0">
                <Button variant="ghost" onClick={() => setEditGraph(null)} className="rounded-xl font-semibold hover:bg-slate-200">Cancel</Button>
                <Button onClick={saveEdit} disabled={isSaving} className="rounded-xl font-bold px-6 bg-indigo-600 hover:bg-indigo-700 shadow-md">
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
