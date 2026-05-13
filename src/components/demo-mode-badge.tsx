"use client";

import { Sparkles } from "lucide-react";

import { demoEnabled } from "@/lib/demo/store";

export function DemoModeBadge() {
  if (!demoEnabled()) return null;

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-100">
      <Sparkles className="h-3.5 w-3.5" />
      Demo Mode
    </div>
  );
}

