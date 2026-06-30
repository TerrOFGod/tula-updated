// app/layout.tsx
"use client";
import "./globals.css";
import { cn } from '@/shared/utils';
import { ReactFlowProvider } from "@xyflow/react";
import { LocaleProvider } from '@/shared/i18n/locale-context';
import { Toaster } from '@/shared/ui/sonner';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
      },
    },
  }));

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="font-sans"
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body suppressHydrationWarning>
        <QueryClientProvider client={queryClient}>
          {/* ReactFlowProvider must wrap everything that uses useReactFlow */}
          <ReactFlowProvider>
            <LocaleProvider>
              <div id="app">
                <div className="max-w-full mx-auto h-full">
                  <div className="h-full">{children}</div>
                </div>
              </div>
              <Toaster richColors position="top-right" />
            </LocaleProvider>
          </ReactFlowProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}