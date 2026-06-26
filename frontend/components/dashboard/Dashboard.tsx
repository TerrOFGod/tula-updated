'use client';

import { useEffect, useState } from 'react';
import { authenticatedFetch } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Loader2, Plus, Trash2 } from 'lucide-react';

interface GraphMeta {
  id: string;
  title: string;
  description: string;
  updatedAt: string;
}

interface DashboardProps {
  onSelectGraph: (id: string) => void;
}

export function Dashboard({ onSelectGraph }: DashboardProps) {
  const [graphs, setGraphs] = useState<GraphMeta[]>([]);
  const [loading, setLoading] = useState(true);

  const loadGraphs = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/graphs');
      if (res.ok) {
        setGraphs(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadGraphs();
    
    const handleAuth = () => loadGraphs();
    window.addEventListener('authenticated', handleAuth);
    return () => window.removeEventListener('authenticated', handleAuth);
  }, []);

  const handleCreate = async () => {
    try {
      const res = await authenticatedFetch('/api/graphs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Simulation Graph' }),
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
    if (!confirm('Are you sure you want to delete this graph?')) return;
    try {
      const res = await authenticatedFetch(`/api/graphs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setGraphs(prev => prev.filter(g => g.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="container mx-auto p-8 max-w-5xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">My Simulations</h1>
        <Button onClick={handleCreate}><Plus className="w-4 h-4 mr-2" /> New Graph</Button>
      </div>

      {graphs.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-500 mb-4">You don't have any simulation graphs yet.</p>
          <Button onClick={handleCreate} variant="outline">Create your first graph</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {graphs.map(graph => (
            <Card key={graph.id} className="cursor-pointer hover:shadow-md transition-shadow group" onClick={() => onSelectGraph(graph.id)}>
              <CardHeader>
                <CardTitle className="flex justify-between items-start">
                  <span className="truncate pr-2">{graph.title}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500" onClick={(e) => handleDelete(e, graph.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  Last updated: {new Date(graph.updatedAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {graph.description || 'No description provided.'}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
