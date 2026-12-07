"use client";

import React from "react";
import { LocaleProvider } from "@/shared/i18n/locale-context";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { Toaster } from "@/shared/ui/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      <TooltipProvider delayDuration={300}>
        {children}
        <Toaster richColors position="top-right" />
      </TooltipProvider>
    </LocaleProvider>
  );
}
