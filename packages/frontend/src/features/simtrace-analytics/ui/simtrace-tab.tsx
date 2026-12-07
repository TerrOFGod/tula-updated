import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '@/state/store/store';
import { useShallow } from 'zustand/react/shallow';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/ui/card';
import { Label } from '@/shared/ui/label';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Activity, Layers, Play } from 'lucide-react';
import { useLocale } from '@/shared/i18n/locale-context';
import { runSimTraceAnalysis } from '@/infrastructure/api/api-client';

const articleAccuracyData = [
  { N: 10, correctRuns: 70 },
  { N: 50, correctRuns: 85 },
  { N: 100, correctRuns: 95 },
  { N: 500, correctRuns: 98 },
  { N: 1000, correctRuns: 99 },
  { N: 5000, correctRuns: 99.5 },
];

const articleScalabilityData = [
  { V: 10, PRISM: 0.5, SimTrace: 0.1 },
  { V: 50, PRISM: 5.2, SimTrace: 0.4 },
  { V: 100, PRISM: 25.4, SimTrace: 0.9 },
  { V: 500, PRISM: 650.0, SimTrace: 4.5 },
  { V: 1000, PRISM: 2800.0, SimTrace: 9.2 },
];

export const SimTraceTab: React.FC = () => {
  const { t } = useLocale();
  const {
    chartMode,
    setChartMode,
    kSteps,
    nIterations,
    setSimParams,
    setSimTraceResults,
    clearSimTraceResults,
    liveAccuracyData,
    liveScalabilityData,
    hasNodes,
  } = useStore(
    useShallow((s) => ({
      chartMode: s.chartMode,
      setChartMode: s.setChartMode,
      kSteps: s.kSteps,
      nIterations: s.nIterations,
      setSimParams: s.setSimParams,
      setSimTraceResults: s.setSimTraceResults,
      clearSimTraceResults: s.clearSimTraceResults,
      liveAccuracyData: s.liveAccuracyData,
      liveScalabilityData: s.liveScalabilityData,
      hasNodes: s.nodes.length > 0,
    }))
  );
  
  const [isRunning, setIsRunning] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleRunAnalysis = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsRunning(true);
    try {
      const { nodes, edges, parameters } = useStore.getState();
      const data = await runSimTraceAnalysis(nodes, edges, kSteps, nIterations, parameters, controller.signal);
      if (controller.signal.aborted) return;
      setSimTraceResults(
        data.frequencies,
        data.endProbabilities,
        data.topKPaths,
        data.accuracyData,
        data.scalabilityData
      );
    } catch (e: unknown) {
      if ((e as { name?: string })?.name !== 'AbortError') {
        console.error(e);
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsRunning(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-600" />
              SimTrace Analytics
            </CardTitle>
            <div className="flex items-center gap-2">
              <Label className="text-[10px] text-neutral-500">Mode:</Label>
              <select
                value={chartMode}
                onChange={(e) => setChartMode(e.target.value as "article_static" | "live_data")}
                className="text-[10px] p-1 rounded border border-input bg-background"
              >
                <option value="article_static">Article Data</option>
                <option value="live_data">Live Simulation</option>
              </select>
            </div>
          </div>
          <CardDescription className="text-xs mt-1">
            Visualizing Monte-Carlo trace analysis results.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-2 space-y-6">
          
          {chartMode === 'live_data' && (
            <div className="bg-neutral-50 p-3 rounded border border-neutral-100 space-y-3">
              <div className="flex items-end gap-3">
                <div className="flex-1 space-y-1">
                  <Label className="text-[10px]">Steps (K)</Label>
                  <Input 
                    type="number" 
                    value={kSteps} 
                    onChange={(e) => setSimParams(Number(e.target.value), nIterations)}
                    className="h-7 text-xs" 
                    min={1} 
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-[10px]">Iterations (N)</Label>
                  <Input 
                    type="number" 
                    value={nIterations} 
                    onChange={(e) => setSimParams(kSteps, Number(e.target.value))}
                    className="h-7 text-xs" 
                    min={1} 
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleRunAnalysis} 
                  disabled={isRunning || !hasNodes} 
                  className="flex-1 h-8 text-xs bg-indigo-600 hover:bg-indigo-700"
                >
                  {isRunning ? 'Running...' : <><Play className="h-3 w-3 mr-1" /> Run Fast Monte-Carlo</>}
                </Button>
                <Button 
                  onClick={clearSimTraceResults} 
                  variant="outline"
                  className="h-8 text-xs shrink-0"
                >
                  Clear
                </Button>
              </div>
            </div>
          )}

          {/* Accuracy Chart */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <Layers className="h-3 w-3 text-emerald-600" />
              Sensitivity to N (Accuracy)
            </Label>
            <div className="h-48 w-full bg-neutral-50/50 rounded border border-neutral-100 p-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartMode === 'article_static' ? articleAccuracyData : liveAccuracyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="N" tick={{ fontSize: 9 }} label={{ value: 'N (Traces)', position: 'insideBottomRight', offset: -5, fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 9 }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ fontSize: "10px" }} />
                  <Legend wrapperStyle={{ fontSize: "9px" }} />
                  <ReferenceLine y={95} stroke="gray" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: '95%', fontSize: 9 }} />
                  <ReferenceLine y={99} stroke="gray" strokeDasharray="3 3" label={{ position: 'insideBottomLeft', value: '99%', fontSize: 9 }} />
                  <Line type="monotone" dataKey="correctRuns" name="Correct Runs %" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {chartMode === 'live_data' && liveAccuracyData.length === 0 && (
              <div className="text-[10px] text-center text-neutral-400">Run a simulation to generate live data points.</div>
            )}
          </div>

          {/* Scalability Chart */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <Activity className="h-3 w-3 text-amber-600" />
              Scalability (Time vs |V|)
            </Label>
            <div className="h-48 w-full bg-neutral-50/50 rounded border border-neutral-100 p-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartMode === 'article_static' ? articleScalabilityData : liveScalabilityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="V" tick={{ fontSize: 9 }} label={{ value: '|V| (Nodes)', position: 'insideBottomRight', offset: -5, fontSize: 9 }} />
                  <YAxis scale="log" domain={['auto', 'auto']} tick={{ fontSize: 9 }} tickFormatter={(val) => `${val}s`} />
                  <Tooltip contentStyle={{ fontSize: "10px" }} />
                  <Legend wrapperStyle={{ fontSize: "9px" }} />
                  <Line type="monotone" dataKey="PRISM" name="PRISM Model Checker" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="SimTrace" name="SimTrace MC" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {chartMode === 'live_data' && liveScalabilityData.length === 0 && (
              <div className="text-[10px] text-center text-neutral-400">Run simulations of different graph sizes to populate.</div>
            )}
          </div>

        </CardContent>
      </Card>
    </div>
  );
};
