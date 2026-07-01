import React from "react";
import { cn } from '@/shared/utils';

interface FormSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  children,
  className,
}) => {
  return (
    <section
      className={cn(
        "rounded-xl border bg-white/80 backdrop-blur-sm shadow-sm",
        "p-5 space-y-4",
        className,
      )}
    >
      {(title || description) && (
        <div className="space-y-1 border-b pb-3">
          {title && (
            <h3 className="text-sm font-semibold tracking-tight text-gray-900">
              {title}
            </h3>
          )}

          {description && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}

      {children}
    </section>
  );
};