import { ArraySubFormSchema, LeafField } from "@schema/types";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { DynamicForm } from "../../dynamic-form";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const ArraySubFormRenderer: React.FC<{
  field: ArraySubFormSchema;
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}> = ({ field, data, onChange, context }) => {
  const items = (data[field.key] as Record<string, unknown>[]) || [];


  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation(); // предотвращаем всплытие к триггеру
    const newItem: Record<string, unknown> = { id: crypto.randomUUID() };
    (field.itemSchema.fields as LeafField[]).forEach((f) => {
      if ("defaultValue" in f && f.defaultValue !== undefined) {
        newItem[f.key] = f.defaultValue;
      }
    });
    field.onAdd?.(newItem, context);
    onChange(field.key, [...items, newItem]);
  };

  const handleRemove = (index: number) => {
    const removed = items[index];
    field.onRemove?.(removed, index, context);
    onChange(
      field.key,
      items.filter((_, i) => i !== index),
    );

    // Удаляем id удалённой панели из openItems
    if (removed.id && openItems.includes(removed.id as string)) {
      setOpenItems(prev => prev.filter(id => id !== (removed.id as string)));
    }
  };

  const handleItemChange = (index: number) => (subKey: string, value: unknown) => {
    const newItems = items.map((item, i) =>
      i === index ? { ...item, [subKey]: value } : item,
    );
    onChange(field.key, newItems);
  };

  const [openItems, setOpenItems] = useState<string[]>([]);
  const [openGlobal, setOpenGlobal] = useState<string | undefined>(field.label);
  const [open, setOpen] = useState<boolean>(true);

  return (
    <section className="space-y-4">
      {/* HEADER */}
      <Accordion
        type="single"
        collapsible
        className="space-y-3"
          value={openGlobal}
  onValueChange={setOpenGlobal}
      >
        <AccordionItem
          key={field.label}
          value={field.label}
          className="overflow-hidden rounded-2xl border bg-card shadow-sm"
        >
          <AccordionTrigger className="px-5 py-4 hover:no-underline">
            <div className="w-full flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-semibold">{field.label}</Label>

                <p className="text-xs text-muted-foreground">
                  {items.length} configured item
                  {items.length !== 1 ? "s" : ""}
                </p>
              </div>
              <span
                className={cn(
                  "mr-2 p-1 px-2 gap-2 rounded-lg border flex items-center shadow-2xl",
                  "bg-primary text-primary-foreground hover:bg-primary/80",
                )}
                onClick={handleAdd}
              >
                <Plus className="h-4 w-4" />
                {field.addLabel || "Add"}
              </span>
            </div>
          </AccordionTrigger>

          <AccordionContent className="border-t bg-muted/20 px-5 py-5">
            <ScrollArea
              className="h-[28rem]"
            >
              {/* EMPTY STATE */}
              {items.length === 0 && (
                <Card className="h-[28rem] items-center w-full border-dashed bg-muted/30">
                  <CardContent className="flex flex-col items-center justify-center flex-1 text-center">
                    <Sparkles className="mb-3 h-8 w-8 text-muted-foreground" />
                    <div className="space-y-1">
                      <p className="font-medium">No items yet</p>
                      <p className="text-sm text-muted-foreground">
                        Add your first item to configure behavior.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* ITEMS */}
              <Accordion
                type="multiple"
                className="space-y-3"
                value={openItems}
                onValueChange={setOpenItems}
              >
                {items.map((item, idx) => {
                  const title = field.itemLabel?.(item) || `Item ${idx + 1}`;

                  return (
                    <AccordionItem
                      key={item.id as string}
                      value={item.id as string}
                      className="overflow-hidden rounded-2xl border bg-card shadow-sm"
                    >
                      <AccordionTrigger className="px-5 py-4 hover:no-underline">
                        <div className="flex w-full items-center justify-between pr-4">
                          <div className="space-y-1 text-left">
                            <div className="font-medium">{title}</div>

                            <div className="text-xs text-muted-foreground">
                              Configure logic and runtime behavior
                            </div>
                          </div>
                          <span
                            className={cn(
                              "mr-2 p-1 gap-2 rounded-lg border flex items-center shadow-2xl",
                              "bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
                              "gap-2 text-red-500 hover:bg-red-50 hover:text-red-600",
                            )}
                            onClick={() => handleRemove(idx)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </span>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent className="border-t bg-muted/20 px-5 py-5">
                        <ScrollArea
                          className="h-[27rem]"
                        >
                          <DynamicForm
                            schema={{
                              fields: field.itemSchema.fields,
                            }}
                            data={item}
                            onChange={handleItemChange(idx)}
                            context={context}
                          />
                        </ScrollArea>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </ScrollArea>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
};