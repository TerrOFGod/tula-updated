import { TabsFieldSchema } from "@/features/schema-form/types";
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/tabs';
import { DynamicForm } from "../../dynamic-form";

export const TabsFieldRenderer: React.FC<{
  field: TabsFieldSchema;
  data: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  context?: unknown;
}> = ({ field, data, onChange, context }) => (
    <Tabs
      defaultValue={field.tabs[0].value}
      className="w-full space-y-5"
    >
      <div className="sticky top-0 z-20 bg-background/95 pb-2 backdrop-blur">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-2 rounded-xl bg-muted p-1">
          {field.tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-lg px-4 py-2"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {field.tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className="mt-0"
        >
          <DynamicForm
            schema={{
              fields: tab.fields,
            }}
            data={data}
            onChange={onChange}
            context={context}
          />
        </TabsContent>
      ))}
    </Tabs>
  );