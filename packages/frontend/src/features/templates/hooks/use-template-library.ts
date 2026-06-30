import { useCallback, useMemo } from "react";
import { useStore } from "@/shared/store/store";
import { TemplateDefinition, TemplatePreview } from "../model/template.types";

export const useTemplateLibrary = () => {
  const templates = useStore((state) => state.templates);
  const addTemplate = useStore((state) => state.addTemplate);
  const updateTemplate = useStore((state) => state.updateTemplate);
  const removeTemplate = useStore((state) => state.removeTemplate);
  const duplicateTemplate = useStore((state) => state.duplicateTemplate);
  const openTemplateEditor = useStore((state) => state.openTemplateEditor);
  const getTemplatePreviews = useStore((state) => state.getTemplatePreviews);

  const previews = useMemo(() => getTemplatePreviews(), [getTemplatePreviews, templates]);

  const getTemplate = useCallback(
    (id: string): TemplateDefinition | undefined => templates.find((t) => t.id === id),
    [templates],
  );

  return {
    templates,
    previews,
    getTemplate,
    addTemplate,
    updateTemplate,
    removeTemplate,
    duplicateTemplate,
    openTemplateEditor,
  };
};