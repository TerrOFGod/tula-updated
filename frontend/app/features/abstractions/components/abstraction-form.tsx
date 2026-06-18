import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormSection } from "@/app/features/forms/components/form-section";

interface AbstractionFormProps {
  name: string;
  onChangeName: (value: string) => void;
  description: string;
  onChangeDescription: (value: string) => void;
}

export const AbstractionForm: React.FC<AbstractionFormProps> = ({
  name,
  onChangeName,
  description,
  onChangeDescription,
}) => {
  return (
    <FormSection title="Основное" description="Название и описание абстракции">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="abstraction-name">Название абстракции *</Label>
          <Input
            id="abstraction-name"
            placeholder="Например, Card, Player"
            value={name}
            onChange={(e) => onChangeName(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="abstraction-description">Описание</Label>
          <Textarea
            id="abstraction-description"
            placeholder="Краткое описание абстракции"
            value={description}
            onChange={(e) => onChangeDescription(e.target.value)}
            rows={3}
          />
        </div>
      </div>
    </FormSection>
  );
};
