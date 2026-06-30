"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"

import { cn } from '@/shared/utils'

function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 shadow-sm",
        size === "sm" ? "h-3.5 w-6" : "h-[18.4px] w-[32px]",
        "data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-200 dark:data-[state=checked]:bg-blue-500 dark:data-[state=unchecked]:bg-slate-700",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block rounded-full bg-white shadow ring-0 transition-transform",
          size === "sm" ? "h-2.5 w-2.5 data-[state=checked]:translate-x-2.5 data-[state=unchecked]:translate-x-0" : "h-3.5 w-3.5 data-[state=checked]:translate-x-3.5 data-[state=unchecked]:translate-x-0 ml-[2px]"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }