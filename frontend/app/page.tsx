"use client"
import Image from "next/image";
import FlowWrapper from "./features/canvas/flow";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Panel, Position } from "@xyflow/react";
import { Toolbar } from "./features/canvas/components/toolbar";
import { useEffect } from "react";
import { useStore } from "./store/store";

export default function Home() {
  // const {
  //     selectedTab,
  //     simulationScreenToFlowPosition,
  //     simulationAddNode,
  //     templateScreenToFlowPosition,
  //     templateAddNode,
  //   } = useStore();
  // useEffect(() => {
  //   console.log(selectedTab);
  //   console.log(simulationScreenToFlowPosition);
  //   console.log(simulationAddNode);
  //   console.log(templateScreenToFlowPosition);
  //   console.log(templateAddNode);
  // })
  return (
    <main className="h-full w-full relative bg-neutral-100 touch-none">
      <FlowWrapper />
    </main>
  );
}