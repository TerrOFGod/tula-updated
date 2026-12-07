// app/layout.tsx
import "./globals.css";
import { Providers } from "./providers";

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
        <Providers>
          <div id="app">
            <div className="max-w-full mx-auto h-full">
              <div className="h-full">{children}</div>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}