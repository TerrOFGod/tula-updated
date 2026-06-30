"use client";

import { useRightSidebar } from "./right-sidebar-provider";
import { cn } from '@/shared/utils';
import { Button } from "./button";
import { PanelRightOpen, PanelRightClose } from "lucide-react";

interface RightSidebarProps {
  children: React.ReactNode;
  className?: string;
}

export function RightSidebar({ children, className }: RightSidebarProps) {
  const { open, toggle } = useRightSidebar();

  return (
    <>
      {/* Кнопка-триггер (закреплена справа) */}
      <Button
        variant="outline"
        size="icon"
        onClick={toggle}
        className={cn(
          "fixed right-4 top-20 z-20 transition-all duration-300",
          open && "right-[calc(24rem+1rem)]" // отодвигаем, когда сайдбар открыт
        )}
      >
        {open ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
      </Button>

      {/* Сам сайдбар */}
      <div
        className={cn(
          "fixed right-0 top-0 h-full w-96 border-l bg-background shadow-lg transition-transform duration-300 z-10",
          open ? "translate-x-0" : "translate-x-full",
          className
        )}
      >
        {children}
      </div>
    </>
  );
}