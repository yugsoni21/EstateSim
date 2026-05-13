"use client";

import * as React from "react";
import { Crown, Check } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BookDemoButton } from "@/components/book-demo-button";

export function UpgradeModal({
  triggerLabel = "Upgrade",
  triggerVariant = "secondary",
}: {
  triggerLabel?: string;
  triggerVariant?: "default" | "secondary" | "ghost" | "outline";
}) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant={triggerVariant} />}>
        {triggerLabel}
      </DialogTrigger>
      <DialogContent className="max-w-xl rounded-[1.75rem] border border-white/10 bg-black/90 text-white shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl">
        <DialogHeader>
          <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10">
            <Crown className="h-5 w-5 text-amber-100" />
          </div>
          <DialogTitle className="text-2xl">Upgrade to Pro</DialogTitle>
          <DialogDescription className="leading-7">
            Everything a serious listing agent needs to justify a $299/month workflow:
            better staging styles, exportable marketing packs, polished buyer explanations,
            and presentation-ready branded previews.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2 text-sm">
          {[
            "Unlimited marketing pack generation",
            "Premium virtual staging styles",
            "Branded shareable property previews",
            "Export marketing packs as PDF",
            "Buyer recommendation explanations for clients",
          ].map((item) => (
            <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <Check className="h-4 w-4 text-emerald-300" />
              <span>{item}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button className="sm:flex-1" onClick={() => toast.success("Upgrade checkout coming next. Book a demo to activate Pro today.")}>
            Start Pro - $299/mo
          </Button>
          <BookDemoButton className="sm:flex-1" />
        </div>
      </DialogContent>
    </Dialog>
  );
}

