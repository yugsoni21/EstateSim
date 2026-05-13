"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  Sparkles,
  Image as ImageIcon,
  Users,
  Settings,
  Building2,
  Radar,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/properties", label: "Properties", icon: Home },
  { href: "/marketing", label: "Marketing", icon: Sparkles },
  { href: "/dashboard/market-demand", label: "Market Demand", icon: Radar },
  { href: "/staging", label: "Virtual Staging", icon: ImageIcon },
  { href: "/buyers", label: "Buyer Matching", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden h-screen w-72 shrink-0 border-r border-white/10 bg-black/50 backdrop-blur-2xl md:flex md:flex-col",
        className
      )}
    >
      <div className="flex h-20 items-center px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] shadow-inner shadow-white/5">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight">EstateAI</div>
            <div className="text-xs text-muted-foreground">
              Growth Platform
            </div>
          </div>
        </div>
      </div>
      <Separator />
      <div className="px-6 pt-6 text-xs uppercase tracking-[0.18em] text-muted-foreground">
        Workspace
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        {nav.map((item) => (
          <Button
            key={item.href}
            variant={
              pathname === item.href || pathname.startsWith(`${item.href}/`)
                ? "secondary"
                : "ghost"
            }
            asChild
            className={cn(
              "h-11 justify-start gap-3 rounded-2xl px-4",
              pathname === item.href || pathname.startsWith(`${item.href}/`)
                ? "bg-white text-black hover:bg-white/90"
                : "text-zinc-300 hover:bg-white/[0.04] hover:text-white"
            )}
          >
            <Link href={item.href}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          </Button>
        ))}
      </div>
      <div className="m-4 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-transparent p-4 text-xs text-muted-foreground">
        <div className="font-medium text-white">Demo Mode Ready</div>
        <div className="mt-1 leading-5">
          Seeded luxury listings, buyers, marketing packs, and staging results are loaded for realtor demos.
        </div>
      </div>
    </aside>
  );
}

