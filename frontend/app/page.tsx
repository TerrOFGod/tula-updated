"use client"
import { useState } from "react";
import FlowWrapper from "./features/canvas/flow";
import { AuthDialog } from "@/components/auth/AuthDialog";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function Home() {
  const [selectedGraphId, setSelectedGraphId] = useState<string | null>(null);

  return (
    <main className="h-full w-full relative bg-neutral-100 touch-none flex flex-col">
      <AuthDialog />
      
      {!selectedGraphId ? (
        <div className="flex-1 overflow-auto bg-slate-50">
          <Dashboard onSelectGraph={setSelectedGraphId} />
        </div>
      ) : (
        <>
          <div className="absolute top-4 left-4 z-50">
            <Button variant="secondary" className="shadow-md" onClick={() => setSelectedGraphId(null)}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
            </Button>
          </div>
          <FlowWrapper graphId={selectedGraphId} />
        </>
      )}
    </main>
  );
}