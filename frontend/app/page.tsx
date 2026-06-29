"use client"
import { useState, useEffect } from "react";
import FlowWrapper from "./features/canvas/flow";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function Home() {
  const [selectedGraphId, setSelectedGraphId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('tula_jwt_token')) {
      setIsAuthenticated(true);
    }

    const handleAuth = () => setIsAuthenticated(true);
    const handleUnauth = () => setIsAuthenticated(false);

    window.addEventListener('authenticated', handleAuth);
    window.addEventListener('unauthorized', handleUnauth);

    return () => {
      window.removeEventListener('authenticated', handleAuth);
      window.removeEventListener('unauthorized', handleUnauth);
    };
  }, []);

  return (
    <main className="h-full w-full relative bg-neutral-100 touch-none flex flex-col items-center justify-center">
      <AuthDialog />
      
      {isAuthenticated ? (
        !selectedGraphId ? (
          <div className="flex-1 w-full overflow-auto bg-slate-50">
            <Dashboard onSelectGraph={setSelectedGraphId} />
          </div>
        ) : (
          <>
            <div className="flex-1 w-full">
              <FlowWrapper graphId={selectedGraphId} onBack={() => setSelectedGraphId(null)} />
            </div>
          </>
        )
      ) : null}
    </main>
  );
}