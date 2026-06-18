import { entitySchema } from "./schemas/spec/entity-schema";
import { eventSchema } from "./schemas/spec/event-schema";
import { operatorSchema } from "./schemas/spec/operator-schema";
import { ruleSchema } from "./schemas/spec/rule-schema";
import { stateSchema } from "./schemas/spec/state-schema";
import { consumerSchema } from "./schemas/tula/consumer-schema";
import { converterSchema } from "./schemas/tula/converter-schema";
import { delaySchema } from "./schemas/tula/delay-schema";
import { endSchema } from "./schemas/tula/end-schema";
import { gateSchema } from "./schemas/tula/gate-schema";
import { poolSchema } from "./schemas/tula/pool-schema";
import { sourceSchema } from "./schemas/tula/source-schema";
import { triggerSchema } from "./schemas/tula/trigger-schema";
import { NodeFormSchema } from "./types";

// Карта: ключ – nodeType (как в useNodeDetails), значение – схема
export const formSchemas: Record<string, NodeFormSchema> = {
  source: sourceSchema,
  pool: poolSchema,
  consumer: consumerSchema,
  converter: converterSchema,
  gate: gateSchema,
  delay: delaySchema,
  end: endSchema,
  trigger: triggerSchema,
  entity: entitySchema,
  state: stateSchema,
  event: eventSchema,
  rule: ruleSchema,
  operator: operatorSchema,
};