"use client";

import * as React from "react";
import { Toaster } from "sonner";

import { demoEnabled, getDemoDB } from "@/lib/demo/store";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/providers/theme-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    if (demoEnabled()) {
      getDemoDB();
    }
  }, []);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      forcedTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <TooltipProvider>
        {children}
        <Toaster richColors theme="dark" />
      </TooltipProvider>
    </ThemeProvider>
  );
}

