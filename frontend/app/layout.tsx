// app/layout.tsx
"use client";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ReactFlowProvider } from "@xyflow/react";
import { LocaleProvider } from "@/lib/i18n/locale-context";
import { Toaster } from "@/components/ui/sonner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
      </body>
    </html>
  );
}