import { Panel } from "@xyflow/react";
import { memo, useMemo, useState } from "react";
import { useStore } from "@/state/store/store";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/ui/collapsible';
import { ChevronsUpDown, Plus, Trash2, Settings2 } from "lucide-react";
import { cn } from '@/shared/utils';
import { nanoid } from "nanoid/non-secure";
import { Parameter, ParameterScope, ParameterType } from "@tula/shared-types";
import { Card, CardContent } from '@/shared/ui/card';
import { ScrollArea } from '@/shared/ui/scroll-area';
import { Button } from '@/shared/ui/button';
import { Input } from "@/shared/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Switch } from "@/shared/ui/switch";
import { Label } from "@/shared/ui/label";

export const ParametersPanel = memo(function ParametersPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const parameters = useStore((state) => state.parameters);
  const addParameter = useStore((state) => state.addParameter);
  const updateParameter = useStore((state) => state.updateParameter);
  const removeParameter = useStore((state) => state.removeParameter);
  const showParamNames = useStore((state) => state.showParamNames);
  const setShowParamNames = useStore((state) => state.setShowParamNames);

  // To allow binding, list available pools only when panel is open
  const poolsKey = useStore((state) => {
    if (!isOpen) return "";
    const parts: string[] = [];
    for (let i = 0; i < state.nodes.length; i++) {
      const n = state.nodes[i];
      if ((n.type === "poolNode" || (n.data as any)?.struct === "pool" || n.type === "referenceNode") && !n.data?.hidden) {
        const name = (n.data as any)?.name || n.id.slice(0, 6);
        parts.push(`${n.id}:${name}`);
      }
    }
    return parts.join("\0");
  });
  const pools = useMemo(() => {
    if (!poolsKey) return [];
    return poolsKey.split("\0").map((entry) => {
      const sep = entry.indexOf(":");
      return { id: entry.slice(0, sep), name: entry.slice(sep + 1) };
    });
  }, [poolsKey]);

  const [openDropdowns, setOpenDropdowns] = useState(0);

  const handleAddParam = () => {
    const newParam: Parameter = {
      id: nanoid(),
      name: `param_${parameters.length + 1}`,
      scope: 'global',
      type: 'static',
      value: 0,
    };
    addParameter(newParam);
  };

  return (
    <Panel position="bottom-right" className={cn("z-50 transition-transform duration-500 pr-4 mb-2", openDropdowns === 0 && "translate-x-[calc(100%-12px)] hover:translate-x-0")}>
      <Card className="w-80 shadow-xl pointer-events-auto">
        <CardContent className="p-0">
          <Collapsible className="p-2" open={isOpen} onOpenChange={setIsOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full flex-col h-auto py-2 items-start text-left">
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings2 className="h-4 w-4" />
                    <span className="font-semibold">Parameters</span>
                  </div>
                  <ChevronsUpDown className="h-4 w-4 shrink-0" />
                </div>
                <span className="text-[10px] text-muted-foreground mt-1 whitespace-normal">
                  Manage static, bound, and formula variables
                </span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="transition-opacity ease-in duration-700">
              <div className="px-2 py-2 border-b flex items-center justify-between">
                <Label className="text-xs font-semibold cursor-pointer select-none" htmlFor="param-view-toggle">
                  Show Param Names
                </Label>
                <Switch
                  id="param-view-toggle"
                  checked={showParamNames}
                  onCheckedChange={setShowParamNames}
                />
              </div>
              <ScrollArea className="h-[40vh] p-2">
                {parameters.length === 0 ? (
                  <div className="text-center text-xs text-muted-foreground py-4">
                    No parameters created
                  </div>
                ) : (
                  <div className="space-y-3">
                    {parameters.map((param) => (
                      <div key={param.id} className="border rounded-md p-2 flex flex-col gap-2 bg-neutral-50/50">
                        <div className="flex items-center gap-2">
                          <Input
                            value={param.name}
                            onChange={(e) => updateParameter(param.id, { name: e.target.value })}
                            className="h-7 text-xs font-semibold"
                            placeholder="Name"
                          />
                          <Select
                            value={param.type}
                            onOpenChange={(open) => setOpenDropdowns(p => open ? p + 1 : Math.max(0, p - 1))}
                            onValueChange={(val: ParameterType) => {
                              const baseUpdates = { type: val } as any;
                              if (val === 'static') baseUpdates.value = 0;
                              if (val === 'bound') baseUpdates.targetPoolId = pools[0]?.id || "";
                              if (val === 'formula') baseUpdates.formula = "";
                              updateParameter(param.id, baseUpdates);
                            }}
                          >
                            <SelectTrigger className="h-7 w-28 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="static">Static</SelectItem>
                              <SelectItem value="bound">Bound (Pool)</SelectItem>
                              <SelectItem value="formula">Formula</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-700 shrink-0" onClick={() => removeParameter(param.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        {param.type === 'static' && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground w-12 shrink-0">Value:</span>
                            <Input
                              type="number"
                              value={param.value}
                              onChange={(e) => updateParameter(param.id, { value: parseFloat(e.target.value) || 0 })}
                              className="h-7 text-xs"
                            />
                          </div>
                        )}

                        {param.type === 'bound' && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground w-12 shrink-0">Pool:</span>
                            <Select
                              value={param.targetPoolId}
                              onOpenChange={(open) => setOpenDropdowns(p => open ? p + 1 : Math.max(0, p - 1))}
                              onValueChange={(val) => updateParameter(param.id, { targetPoolId: val })}
                            >
                              <SelectTrigger className="h-7 text-xs">
                                <SelectValue placeholder="Select Pool" />
                              </SelectTrigger>
                              <SelectContent>
                                {pools.map(pool => (
                                  <SelectItem key={pool.id} value={pool.id}>
                                    {pool.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        {param.type === 'formula' && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground w-12 shrink-0">Fx:</span>
                            <Input
                              value={param.formula}
                              onChange={(e) => updateParameter(param.id, { formula: e.target.value })}
                              className="h-7 text-xs font-mono"
                              placeholder="e.g. min(p1, p2)"
                            />
                          </div>
                        )}

                        <div className="flex justify-end">
                          <Select
                            value={param.scope}
                            onOpenChange={(open) => setOpenDropdowns(p => open ? p + 1 : Math.max(0, p - 1))}
                            onValueChange={(val: ParameterScope) => updateParameter(param.id, { scope: val })}
                          >
                            <SelectTrigger className="h-6 w-20 text-[10px] bg-transparent border-none shadow-none text-muted-foreground hover:text-foreground">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="global" className="text-[10px]">Global</SelectItem>
                              <SelectItem value="local" className="text-[10px]">Local</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <Button variant="outline" size="sm" className="w-full mt-3 h-7 text-xs border-dashed" onClick={handleAddParam}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Parameter
                </Button>
              </ScrollArea>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
    </Panel>
  );
});
