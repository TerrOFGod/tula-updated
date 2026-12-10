"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { SimNode, SimEdge, PoolSimState, TransferTreeNode } from '@tula/shared-types';

interface VerifyResult {
  satisfied: boolean;
  message: string;
  tool: string;
  code: string;
  counterexampleNodes?: string[];
  counterexampleEdges?: string[];
}

interface BalancingResult {
  bestParams: Record<string, number>;
  message: string;
}

interface ScenarioReport {
  reachableStates: string[];
  unreachableStates: string[];
  traps: string[];
}
import dynamic from "next/dynamic";
import { useShallow } from "zustand/react/shallow";
const SimTraceTab = dynamic(
  () => import("@/features/simtrace-analytics/ui/simtrace-tab").then((m) => m.SimTraceTab),
  { ssr: false }
);
import { useStore } from "@/state/store/store";
import { useLocale } from '@/shared/i18n/locale-context';
import { authenticatedFetch } from '@/infrastructure/api/api-client';
import { toast } from "sonner";
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
const ForecastChart = dynamic(
  () => import("./forecast-chart").then((m) => m.ForecastChart),
  { ssr: false }
);
import {
  Activity,
  Play,
  ShieldCheck,
  AlertTriangle,
  SlidersHorizontal,
  RefreshCw,
  GitBranch,
  Layers,
  Eraser,
  Sparkles,
} from "lucide-react";
import { cn } from '@/shared/utils';

function normalizeNodeType(node: { type?: string; data?: Record<string, unknown> }): string {
  const rawStruct = node.data?.struct;
  if (typeof rawStruct === "string" && rawStruct.trim()) {
    return rawStruct.toLowerCase();
  }

  const fromType = String(node.type ?? "").toLowerCase();
  return fromType.endsWith("node") ? fromType.slice(0, -4) : fromType;
}

function toSimNodes(nodes: Array<{ id: string; type?: string; data?: Record<string, unknown> }>) {
  return nodes.map((node) => ({
    id: node.id,
    type: normalizeNodeType(node),
    data: { ...(node.data ?? {}) },
  }));
}

function toSimEdges(edges: Array<{ id: string; source: string; target: string; data?: Record<string, unknown> }>) {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    data: { ...(edge.data ?? {}) },
  }));
}

// ARIMA client-side forecaster
function predictARIMA(values: number[], stepsAhead = 10): number[] {
  if (values.length < 3) {
    const last = values[values.length - 1] ?? 0;
    return Array(stepsAhead).fill(last);
  }
  const diff: number[] = [];
  for (let i = 1; i < values.length; i++) {
    diff.push(values[i] - values[i - 1]);
  }
  let num = 0;
  let den = 0;
  const meanDiff = diff.reduce((a, b) => a + b, 0) / diff.length;
  for (let i = 1; i < diff.length; i++) {
    num += (diff[i] - meanDiff) * (diff[i - 1] - meanDiff);
    den += Math.pow(diff[i - 1] - meanDiff, 2);
  }
  const phi = den === 0 ? 0.5 : num / den;
  const predDiff: number[] = [];
  let lastDiff = diff[diff.length - 1];
  for (let h = 0; h < stepsAhead; h++) {
    const nextDiff = meanDiff + phi * (lastDiff - meanDiff);
    predDiff.push(nextDiff);
    lastDiff = nextDiff;
  }
  const forecast: number[] = [];
  let lastVal = values[values.length - 1];
  for (let h = 0; h < stepsAhead; h++) {
    const nextVal = Math.max(0, lastVal + predDiff[h]);
    forecast.push(nextVal);
    lastVal = nextVal;
  }
  return forecast;
}

export const AnalyticsSidebar: React.FC = () => {
  const { t } = useLocale();
  const {
    nodes,
    edges,
    applyDeadlockHighlight,
    clearDeadlockHighlight,
    applyLouvainClustering,
    clearLouvainClustering,
    highlightVerificationPath,
    clearVerificationHighlight,
    setAutoVerificationResultsBatch,
    clearAutoVerificationResults,
    autoVerificationResults,
    parameters,
    presentation,
    useSeed,
    rngSeed,
  } = useStore(
    useShallow((s) => ({
      nodes: s.nodes,
      edges: s.edges,
      applyDeadlockHighlight: s.applyDeadlockHighlight,
      clearDeadlockHighlight: s.clearDeadlockHighlight,
      applyLouvainClustering: s.applyLouvainClustering,
      clearLouvainClustering: s.clearLouvainClustering,
      highlightVerificationPath: s.highlightVerificationPath,
      clearVerificationHighlight: s.clearVerificationHighlight,
      setAutoVerificationResultsBatch: s.setAutoVerificationResultsBatch,
      clearAutoVerificationResults: s.clearAutoVerificationResults,
      autoVerificationResults: s.autoVerificationResults,
      parameters: s.parameters,
      presentation: s.presentation,
      useSeed: s.useSeed,
      rngSeed: s.rngSeed,
    }))
  );

  const nodeById = useMemo(() => {
    const map = new Map<string, (typeof nodes)[number]>();
    for (let i = 0; i < nodes.length; i++) map.set(nodes[i].id, nodes[i]);
    return map;
  }, [nodes]);
  const edgeById = useMemo(() => {
    const map = new Map<string, (typeof edges)[number]>();
    for (let i = 0; i < edges.length; i++) map.set(edges[i].id, edges[i]);
    return map;
  }, [edges]);

  const [activeTab, setActiveTab] = useState("deadlocks");
  const simTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Deadlock Detection state
  const [deadlockCycles, setDeadlockCycles] = useState<string[][]>([]);
  const [hasRunDeadlocks, setHasRunDeadlocks] = useState(false);

  const handleDeadlockDetection = async () => {
    try {
      const res = await authenticatedFetch("/api/simulation/deadlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges, parameters }),
      });
      const data = await res.json();
      if (res.ok) {
        setDeadlockCycles(data.cycles || []);
        applyDeadlockHighlight(
          Array.isArray(data.deadlockedNodeIds) ? data.deadlockedNodeIds : [],
          Array.isArray(data.deadlockedEdgeIds) ? data.deadlockedEdgeIds : []
        );
        setHasRunDeadlocks(true);
      } else {
        toast.error(t("toastDeadlockError") + (data.error || t("unknownError")));
      }
    } catch (e: any) {
      console.error(e);
      toast.error(t("toastDeadlockConnError") + (e.message || e));
    }
  };

  const handleClearDeadlocks = () => {
    clearDeadlockHighlight();
    setDeadlockCycles([]);
    setHasRunDeadlocks(false);
  };

  const handleLouvainClustering = async () => {
    try {
      const res = await authenticatedFetch("/api/simulation/clustering", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges, parameters }),
      });
      const data = await res.json();
      if (res.ok && data.clusters) {
        applyLouvainClustering(data.clusters);
      } else {
        toast.error(t("toastClusteringError") + (data.error || t("unknownError")));
      }
    } catch (e: any) {
      console.error(e);
      toast.error(t("toastClusteringConnError") + (e.message || e));
    }
  };

  // 2. Formal Verification state
  const [verifyEngine, setVerifyEngine] = useState<"prism" | "spin" | "nusmv" | "uppaal">("prism");
  const [verifyPropType, setVerifyPropType] = useState<"reachability" | "invariant">("reachability");
  const [verifyProb, setVerifyProb] = useState("0.9");
  const [verifyTimeLimit, setVerifyTimeLimit] = useState("100");
  const [verifyPool, setVerifyPool] = useState("");
  const [verifyOperator, setVerifyOperator] = useState(">");
  const [verifyValue, setVerifyValue] = useState("20");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);

  const poolNodes = useMemo(
    () => nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool"),
    [nodes]
  );
  const optimizableEdges = useMemo(
    () => edges.filter((e) => e.data?.edgeBlock !== "trigger"),
    [edges]
  );

  const runVerification = async () => {
    setVerifying(true);
    clearVerificationHighlight();

    if (!verifyPool) {
      toast.warning(t("toastNoResourceEdges")); // or generic warning
      setVerifying(false);
      return;
    }

    let formula = "";
    if (verifyEngine === "prism") {
      const temp = verifyPropType === "reachability" ? "F" : "G";
      formula = `P>=${verifyProb} [ ${temp} ${verifyPool} ${verifyOperator} ${verifyValue} ]`;
    } else if (verifyEngine === "spin") {
      const temp = verifyPropType === "reachability" ? "F" : "G";
      formula = `${temp}(${verifyPool} ${verifyOperator} ${verifyValue})`;
    } else if (verifyEngine === "nusmv") {
      const temp = verifyPropType === "reachability" ? "E<>" : "A[]";
      formula = `${temp}(${verifyPool} ${verifyOperator} ${verifyValue})`;
    } else if (verifyEngine === "uppaal") {
      const temp = verifyPropType === "reachability" ? "E<>" : "A[]";
      formula = `${temp}(${verifyPool} ${verifyOperator} ${verifyValue} && t <= ${verifyTimeLimit})`;
    }

    try {
      const res = await authenticatedFetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges, formula }),
      });
      const data = await res.json();
      setVerifyResult(data);
      if (!data.satisfied && data.counterexampleNodes) {
        highlightVerificationPath(data.counterexampleNodes, data.counterexampleEdges || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setVerifying(false);
    }
  };

  const clearVerification = () => {
    clearVerificationHighlight();
    setVerifyResult(null);
  };

  // Auto Verification Logic
  const [autoVerifying, setAutoVerifying] = useState(false);

  const runAutoVerification = async () => {
    if (poolNodes.length === 0) return;
    setAutoVerifying(true);
    
    // Generate formulas
    const generatedFormulas: { nodeId: string; name: string; type: 'reachability' | 'depletion' | 'overflow'; formula: string }[] = [];
    
    poolNodes.forEach(pool => {
      const name = ((pool.data as any)?.name || (pool.data as any)?.label || pool.id) as string;
      const maxCap = pool.data?.range ? (pool.data.range as number[])[1] : 100;
      
      generatedFormulas.push({
        nodeId: pool.id,
        name,
        type: 'reachability',
        formula: `P>=1.0 [ F ${pool.id} > 0 ]`
      });
      generatedFormulas.push({
        nodeId: pool.id,
        name,
        type: 'depletion',
        formula: `P>=1.0 [ F ${pool.id} = 0 ]`
      });
      generatedFormulas.push({
        nodeId: pool.id,
        name,
        type: 'overflow',
        formula: `P>=1.0 [ F ${pool.id} >= ${maxCap} ]`
      });
    });

    const formulas = generatedFormulas.map(g => g.formula);

    try {
      const res = await authenticatedFetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges, formulas }),
      });
      const data = await res.json();
      
      if (data.bulkResults && data.bulkResults.length === formulas.length) {
        const resultsByNode: Record<string, any[]> = {};
        generatedFormulas.forEach((gen, idx) => {
           if (!resultsByNode[gen.nodeId]) resultsByNode[gen.nodeId] = [];
           const satisfied = data.bulkResults[idx];
           resultsByNode[gen.nodeId].push({
             formula: gen.formula,
             satisfied,
             type: gen.type,
             message: satisfied ? 'Satisfied' : 'Violated'
           });
        });
        setAutoVerificationResultsBatch(resultsByNode);
        toast.success("Auto-verification complete!");
      } else {
        toast.error("Auto-verification failed: invalid result length.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Auto-verification connection error.");
    } finally {
      setAutoVerifying(false);
    }
  };

  // 3. Parameter Balancing state
  const [balancing, setBalancing] = useState(false);
  const [balancingResult, setBalancingResult] = useState<BalancingResult | null>(null);
  const [targetPool, setTargetPool] = useState("");
  const [targetValue, setTargetValue] = useState("50");
  const [targetStep, setTargetStep] = useState("20");

  const startParameterBalancing = async () => {
    if (!targetPool) return;
    if (optimizableEdges.length === 0) {
      toast.warning(t("toastNoResourceEdges"));
      return;
    }
    setBalancing(true);
    try {
      const res = await authenticatedFetch("/api/balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes,
          edges,
          parameters: optimizableEdges.map((e) => ({
            id: e.id,
            type: "edge",
            min: 1,
            max: 20,
          })),
          targets: [
            {
              nodeId: targetPool,
              targetValue: Number(targetValue),
              step: Number(targetStep),
              weight: 1.0,
            },
          ],
        }),
      });
      const data = await res.json();
      setBalancingResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setBalancing(false);
    }
  };

  const applyBalancingParameters = () => {
    if (!balancingResult?.bestParams) return;
    const updates = Object.entries(balancingResult.bestParams).map(([id, val]) => ({
      id,
      data: { value: Math.round(val) },
    }));
    // We update edge data in Zustand. (edges are updated via updateNodeData or custom action, 
    // let's update edges directly in store since node-slice also aggregates edges).
    // Let's use Zustand actions.
    const state = (useStore as unknown as { getState: () => { edges: Array<{ id: string; data?: Record<string, unknown> }>; setEdges?: (edges: Array<{ id: string; data?: Record<string, unknown> }>) => void } }).getState();
    const updatedEdges = state.edges.map((edge) => {
      const newVal = balancingResult?.bestParams?.[edge.id];
      if (newVal !== undefined) {
        return { ...edge, data: { ...edge.data, value: Math.round(newVal) } };
      }
      return edge;
    });
    state.setEdges?.(updatedEdges);
    toast.success(t("toastBalanceSuccess"));
  };

  // 5. ARIMA / Time Series simulation
  const [simChartData, setSimChartData] = useState<Record<string, number | string | boolean | undefined>[]>([]);
  const [forecastPool, setForecastPool] = useState("");
  const [showForecast, setShowForecast] = useState(false);
  const [chartScale, setChartScale] = useState<'micro' | 'logicalTick'>('logicalTick');

  const simSignature = useMemo(() => {
    if (activeTab !== "forecast") return "";
    const nSig = nodes.map((n) => {
      const d = (n.data ?? {}) as Record<string, unknown>;
      const {
        isDeadlocked: _d1,
        clusterId: _c1,
        clusterColor: _c2,
        isVerificationCounterexample: _v1,
        ...restData
      } = d;
      return [n.id, n.type, restData];
    });
    const eSig = edges.map((e) => {
      const d = (e.data ?? {}) as Record<string, unknown>;
      const {
        isDeadlocked: _d1,
        isVerificationCounterexample: _v1,
        ...restData
      } = d;
      return [e.id, e.source, e.target, restData];
    });
    return JSON.stringify([nSig, eSig, parameters, chartScale, presentation?.tickBoundary, useSeed, rngSeed]);
  }, [activeTab, nodes, edges, parameters, chartScale, presentation?.tickBoundary, useSeed, rngSeed]);

  const runChartSimulation = async (signal?: AbortSignal) => {
    if (poolNodes.length === 0) return;
    try {
      const res = await authenticatedFetch("/api/simulation/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal,
        body: JSON.stringify({
          nodes: toSimNodes(nodes as any),
          edges: toSimEdges(edges as any),
          steps: 30,
          parameters,
          scale: chartScale,
          boundary: presentation?.tickBoundary,
          rng: { useSeed, seed: rngSeed },
        }),
      });
      if (signal?.aborted) return;
      const data = await res.json();
      if (res.ok && data.data) {
        setSimChartData(data.data);
      }
    } catch (e: unknown) {
      if ((e as { name?: string })?.name === "AbortError") return;
      console.error(e);
    }
  };

  // Auto run simulation when Forecast tab is active and simulation-relevant graph state changes
  useEffect(() => {
    if (activeTab !== "forecast" || poolNodes.length === 0) {
      return;
    }
    const controller = new AbortController();
    if (simTimeoutRef.current) {
      clearTimeout(simTimeoutRef.current);
    }
    simTimeoutRef.current = setTimeout(() => {
      runChartSimulation(controller.signal);
    }, 250);
    return () => {
      controller.abort();
      if (simTimeoutRef.current) {
        clearTimeout(simTimeoutRef.current);
      }
    };
  }, [activeTab, simSignature]);

  // Compute Forecast line using ARIMA
  const finalChartData = useMemo(() => {
    if (!showForecast || !forecastPool || simChartData.length === 0) return simChartData;
    const historicalValues = simChartData.map((d) => typeof d[forecastPool] === "number" ? (d[forecastPool] as number) : 0);
    const predicted = predictARIMA(historicalValues, 10);

    const result = [...simChartData];
    for (let h = 0; h < 10; h++) {
      const stepNum = simChartData.length + h;
      const forecastEntry: Record<string, number | string | boolean | undefined> = { step: stepNum, isForecast: true };
      forecastEntry[`${forecastPool} (Forecast)`] = predicted[h];
      result.push(forecastEntry);
    }
    return result;
  }, [simChartData, showForecast, forecastPool]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between bg-neutral-50/40">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-indigo-600" />
          <h2 className="font-semibold text-sm text-neutral-800">{t("analyticsTitle")}</h2>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLouvainClustering}
            title={t("runClustering")}
            className="h-8 w-8 text-neutral-600 hover:text-indigo-600 transition-colors"
          >
            <Layers className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={clearLouvainClustering}
            title={t("resetClustering")}
            className="h-8 w-8 text-neutral-400 hover:text-red-500 transition-colors"
          >
            <Eraser className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="grid grid-cols-6 p-1 bg-neutral-100/60 mx-4 mt-3 rounded-lg border">
          <TabsTrigger value="deadlocks" className="text-xs py-1.5 transition-all">{t("tabCycles")}</TabsTrigger>
          <TabsTrigger value="verify" className="text-xs py-1.5 transition-all">Manual</TabsTrigger>
          <TabsTrigger value="auto-verify" className="text-xs py-1.5 transition-all">Auto-Verify</TabsTrigger>
          <TabsTrigger value="balance" className="text-xs py-1.5 transition-all">{t("tabBalance")}</TabsTrigger>
          <TabsTrigger value="forecast" className="text-xs py-1.5 transition-all">{t("tabForecast")}</TabsTrigger>
          <TabsTrigger value="simtrace" className="text-xs py-1.5 transition-all">SimTrace</TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-y-auto px-4 py-3 pb-8">
          {/* TAB 1: Deadlocks */}
          <TabsContent value="deadlocks" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {t("findDeadlocks")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("findDeadlocksDesc")}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="flex gap-2">
                  <Button onClick={handleDeadlockDetection} size="sm" className="flex-1">
                    {t("findCyclesBtn")}
                  </Button>
                  <Button onClick={handleClearDeadlocks} variant="outline" size="sm">
                    {t("clearBtn")}
                  </Button>
                </div>

                {hasRunDeadlocks && (
                  <div className="space-y-2 pt-2">
                    <Label className="text-xs font-semibold">{t("searchResults")}</Label>
                    {deadlockCycles.length === 0 ? (
                      <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded text-xs">
                        {t("noDeadlocks")}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="p-3 bg-red-50 text-red-800 border border-red-100 rounded text-xs flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                          <span>{t("foundSCC")} {deadlockCycles.length}</span>
                        </div>
                        {deadlockCycles.map((cycle, idx) => (
                          <div key={idx} className="p-2.5 bg-neutral-50 rounded border text-xs">
                            <div className="font-semibold text-neutral-700 mb-1">{t("component")} #{idx + 1} ({cycle.length} {t("nodesCount")})</div>
                            <div className="text-neutral-500 font-mono text-[10px] break-all leading-tight">
                              {cycle.map((id) => {
                                const n = nodeById.get(id);
                                return n?.data?.name || n?.data?.label || id;
                              }).join(" ➔ ")}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: Verification */}
          <TabsContent value="verify" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Play className="h-4 w-4 text-indigo-600" />
                  {t("autoVerification")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("translationTarget")}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs">{t("verifyEngine" as any) || "Verification Engine"}</Label>
                    <select
                      value={verifyEngine}
                      onChange={(e) => setVerifyEngine(e.target.value as any)}
                      className="w-full text-xs p-2 rounded border border-input bg-background"
                    >
                      <option value="prism">{t("verifyEnginePrism" as any) || "PRISM (Probabilistic)"}</option>
                      <option value="spin">{t("verifyEngineSpin" as any) || "SPIN (LTL)"}</option>
                      <option value="nusmv">{t("verifyEngineNusmv" as any) || "NuSMV (CTL)"}</option>
                      <option value="uppaal">{t("verifyEngineUppaal" as any) || "UPPAAL (Timed)"}</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">{t("verifyPropType" as any) || "Property Type"}</Label>
                      <select
                        value={verifyPropType}
                        onChange={(e) => setVerifyPropType(e.target.value as any)}
                        className="w-full text-xs p-2 rounded border border-input bg-background"
                      >
                        <option value="reachability">{t("verifyPropReachability" as any) || "Reachability (Eventually)"}</option>
                        <option value="invariant">{t("verifyPropInvariant" as any) || "Invariant (Always)"}</option>
                      </select>
                    </div>

                    {verifyEngine === "prism" && (
                      <div className="space-y-1">
                        <Label className="text-xs">{t("verifyProbThreshold" as any) || "Probability (P >=)"}: {verifyProb}</Label>
                        <input
                          type="range"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={verifyProb}
                          onChange={(e) => setVerifyProb(e.target.value)}
                          className="w-full mt-2"
                        />
                      </div>
                    )}
                    {verifyEngine === "uppaal" && (
                      <div className="space-y-1">
                        <Label className="text-xs">{t("verifyTimeLimit" as any) || "Time Limit (t <=)"}</Label>
                        <Input
                          type="number"
                          value={verifyTimeLimit}
                          onChange={(e) => setVerifyTimeLimit(e.target.value)}
                          className="text-xs"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">{t("verifyCondition" as any) || "Condition"}</Label>
                    <div className="grid grid-cols-[2fr_1fr_1fr] gap-2">
                      <select
                        value={verifyPool}
                        onChange={(e) => setVerifyPool(e.target.value)}
                        className="w-full text-xs p-2 rounded border border-input bg-background"
                      >
                        <option value="">{t("verifyTargetPool" as any) || "-- Target Pool --"}</option>
                        {poolNodes.map((p) => {
                          const name = ((p.data as { name?: string; label?: string } | undefined)?.name || (p.data as { name?: string; label?: string } | undefined)?.label || p.id) as string;
                          return (
                            <option key={p.id} value={name}>
                              {name}
                            </option>
                          );
                        })}
                      </select>
                      
                      <select
                        value={verifyOperator}
                        onChange={(e) => setVerifyOperator(e.target.value)}
                        className="w-full text-xs p-2 rounded border border-input bg-background text-center font-mono"
                      >
                        <option value=">">&gt;</option>
                        <option value=">=">&gt;=</option>
                        <option value="==">==</option>
                        <option value="<=">&lt;=</option>
                        <option value="<">&lt;</option>
                      </select>

                      <Input
                        type="number"
                        value={verifyValue}
                        onChange={(e) => setVerifyValue(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={runVerification} disabled={verifying} size="sm" className="flex-1">
                    {verifying ? t("verifying") : t("runVerification")}
                  </Button>
                  <Button onClick={clearVerification} variant="outline" size="sm">
                    {t("resetBtn")}
                  </Button>
                </div>

                {verifyResult && (
                  <div className="space-y-3 pt-2">
                    <Label className="text-xs font-semibold">{t("result")}</Label>
                    <div
                      className={cn(
                        "p-3 rounded border text-xs flex gap-2 items-start",
                        verifyResult.satisfied
                          ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                          : "bg-red-50 text-red-800 border-red-100"
                      )}
                    >
                      {verifyResult.satisfied ? (
                        <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
                      )}
                      <div>
                        <div className="font-semibold">{verifyResult.satisfied ? t("satisfied") : t("violated")}</div>
                        <div className="text-xs mt-0.5 leading-tight">{verifyResult.message}</div>
                        <div className="text-[10px] text-neutral-400 mt-1 font-mono">
                          {t("tool")} {verifyResult.tool}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">{t("generatedCode")}</Label>
                      <pre className="p-3 bg-neutral-900 text-neutral-100 text-[10px] font-mono rounded overflow-x-auto max-h-40 leading-relaxed">
                        {verifyResult.code}
                      </pre>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2.5: Auto-Verify */}
          <TabsContent value="auto-verify" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Auto-Verify Graph
                </CardTitle>
                <CardDescription className="text-xs">
                  Automatically verify base properties (reachability, depletion, overflow) for all pools.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <Button onClick={runAutoVerification} disabled={autoVerifying} size="sm" className="w-full">
                  {autoVerifying ? "Verifying..." : "Verify Graph"}
                </Button>
                <Button onClick={clearAutoVerificationResults} variant="outline" size="sm" className="w-full mt-2">
                  Clear Badges
                </Button>

                {Object.keys(autoVerificationResults).length > 0 && (
                  <div className="space-y-2 pt-2">
                    <Label className="text-xs font-semibold">Results by Node</Label>
                    <div className="max-h-64 overflow-y-auto border rounded p-2 bg-neutral-50/50">
                      <div className="space-y-2">
                        {Object.entries(autoVerificationResults).map(([nodeId, results]) => {
                          const node = nodeById.get(nodeId);
                          if (!node) return null;
                          const name = ((node.data as any)?.name || (node.data as any)?.label || node.id) as string;
                          return (
                            <div key={nodeId} className="p-2 border rounded bg-white">
                              <div className="font-semibold text-xs mb-1">{name}</div>
                              <div className="space-y-1">
                                {results.map((r: any, idx: number) => (
                                  <div key={idx} className={cn("text-[10px] p-1 rounded flex items-center justify-between", r.satisfied ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700")}>
                                    <span>{r.type}: {r.formula}</span>
                                    {r.satisfied ? <ShieldCheck className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: Balancing */}
          <TabsContent value="balance" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-amber-600" />
                  {t("evolutionaryBalancer")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("timeSeriesDesc")}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-xs">{t("targetPool")}</Label>
                    <select
                      value={targetPool}
                      onChange={(e) => setTargetPool(e.target.value)}
                      className="w-full text-xs p-2 rounded border border-input bg-background"
                    >
                      <option value="">{t("selectPoolPrompt")}</option>
                      {poolNodes.map((p) => {
                        const name = ((p.data as { name?: string; label?: string } | undefined)?.name || (p.data as { name?: string; label?: string } | undefined)?.label || p.id) as string;
                        return (
                          <option key={p.id} value={p.id}>
                            {name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">{t("targetValue")}</Label>
                      <Input
                        type="number"
                        value={targetValue}
                        onChange={(e) => setTargetValue(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">{t("atStep")}</Label>
                      <Input
                        type="number"
                        value={targetStep}
                        onChange={(e) => setTargetStep(e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  onClick={startParameterBalancing}
                  disabled={balancing || !targetPool}
                  size="sm"
                  className="w-full mt-2"
                >
                  {balancing ? t("optimizing") : t("balancingBtn")}
                </Button>

                {balancingResult && (
                  <div className="space-y-2 pt-2">
                    <Label className="text-xs font-semibold">{t("recommendedWeights")}</Label>
                    <div className="p-3 bg-amber-50 text-amber-900 border border-amber-100 rounded text-xs space-y-1 leading-tight">
                      <div className="font-semibold">{balancingResult.message}</div>
                      <div className="text-[10px] text-amber-700">{t("applyWeightsPrompt")}</div>
                    </div>

                    <div className="max-h-36 overflow-y-auto border rounded p-2 bg-neutral-50/50">
                      <div className="space-y-1.5">
                        {Object.entries(balancingResult?.bestParams ?? {}).map(([id, val]) => {
                          const edge = edgeById.get(id);
                          if (!edge) return null;
                          const from = (nodeById.get(edge.source)?.data as { name?: string } | undefined)?.name || edge.source;
                          const to = (nodeById.get(edge.target)?.data as { name?: string } | undefined)?.name || edge.target;
                          return (
                            <div key={id} className="text-xs font-mono flex justify-between border-b pb-1">
                              <span className="truncate max-w-[12rem]">{from} ➔ {to}</span>
                              <span className="font-bold text-amber-700">{Math.round(val)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <Button onClick={applyBalancingParameters} variant="outline" size="sm" className="w-full mt-1">
                      {t("applyWeightsBtn")}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>


          {/* TAB 5: ARIMA Forecast */}
          <TabsContent value="forecast" className="space-y-4 m-0">
            <Card className="shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-violet-600" />
                  {t("timeSeries")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("timeSeriesDesc")}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-neutral-600 font-medium">Шкала X:</span>
                  <div className="flex items-center rounded border border-neutral-200 bg-neutral-50 p-0.5">
                    <button
                      type="button"
                      onClick={() => setChartScale("micro")}
                      className={cn(
                        "rounded px-2 py-0.5 font-medium transition-colors cursor-pointer",
                        chartScale === "micro" ? "bg-indigo-600 text-white" : "text-neutral-600 hover:text-neutral-900"
                      )}
                    >
                      Микрошаги
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartScale("logicalTick")}
                      className={cn(
                        "rounded px-2 py-0.5 font-medium transition-colors cursor-pointer",
                        chartScale === "logicalTick" ? "bg-indigo-600 text-white" : "text-neutral-600 hover:text-neutral-900"
                      )}
                    >
                      Игровые такты
                    </button>
                  </div>
                </div>
                <div className="h-44 w-full bg-neutral-50/50 rounded border border-neutral-100 p-1">
                  <ForecastChart
                    data={finalChartData}
                    poolNames={poolNodes.map((p) =>
                      ((p.data as { name?: string; label?: string } | undefined)?.name ||
                        (p.data as { name?: string; label?: string } | undefined)?.label ||
                        p.id) as string
                    )}
                    showForecast={showForecast}
                    forecastPool={forecastPool}
                    xAxisLabel={chartScale === "logicalTick" ? "Такт" : "Шаг"}
                  />
                </div>

                <div className="space-y-2 bg-neutral-50 p-2.5 rounded border text-xs">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">{t("tabForecast")}ировать ARIMA(1,1,0):</Label>
                    <input
                      type="checkbox"
                      checked={showForecast}
                      onChange={(e) => setShowForecast(e.target.checked)}
                    />
                  </div>

                  {showForecast && (
                    <div className="space-y-1">
                      <Label className="text-[10px]">{t("selectPool")}</Label>
                      <select
                        value={forecastPool}
                        onChange={(e) => setForecastPool(e.target.value)}
                        className="w-full text-xs p-1.5 rounded border border-input bg-background"
                      >
                        <option value="">{t("selectPrompt")}</option>
                        {poolNodes.map((p) => {
                          const name = ((p.data as { name?: string; label?: string } | undefined)?.name || (p.data as { name?: string; label?: string } | undefined)?.label || p.id) as string;
                          return (
                            <option key={p.id} value={name}>
                              {name}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* TAB 6: SimTrace */}
          <TabsContent value="simtrace" className="space-y-4 m-0">
            <SimTraceTab />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};
