"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bell, Menu, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { DemoModeBadge } from "@/components/demo-mode-badge";
import { UpgradeModal } from "@/components/upgrade-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const titles: Array<{ prefix: string; title: string }> = [
  { prefix: "/dashboard", title: "Dashboard" },
  { prefix: "/properties", title: "Properties" },
  { prefix: "/marketing", title: "AI Property Marketing Engine" },
  { prefix: "/staging", title: "Virtual Staging + Renovation" },
  { prefix: "/buyers", title: "Smart Recommendations" },
  { prefix: "/settings", title: "Settings" },
];

function TopbarSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQ = pathname.startsWith("/properties") ? (searchParams.get("q") ?? "") : "";
  const [value, setValue] = React.useState(urlQ);

  React.useEffect(() => {
    setValue(urlQ);
  }, [urlQ]);

  function applySearch(raw: string) {
    const q = raw.trim();
    router.push(q ? `/properties?q=${encodeURIComponent(q)}` : "/properties");
  }

  return (
    <form
      className="hidden min-w-0 max-w-md flex-1 items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2 sm:flex"
      onSubmit={(e) => {
        e.preventDefault();
        applySearch(value);
      }}
      role="search"
    >
      <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search listings by title, city, address…"
        className="h-8 border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
        aria-label="Search listings"
      />
      <Button type="submit" size="sm" variant="secondary" className="shrink-0 rounded-xl">
        Go
      </Button>
    </form>
  );
}

export function AppTopbar() {
  const pathname = usePathname();
  const title =
    titles.find((t) => pathname === t.prefix || pathname.startsWith(`${t.prefix}/`))
      ?.title ?? "EstateAI";

  return (
    <header className="sticky top-0 z-30 w-full border-b border-white/10 bg-black/40 backdrop-blur-2xl">
      <div className="container flex h-20 flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 md:flex-initial">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => toast("Sidebar is available on desktop in MVP.")}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              EstateAI
            </div>
            <div className="truncate text-sm font-semibold tracking-tight">{title}</div>
          </div>
        </div>

        <React.Suspense
          fallback={
            <div className="hidden h-10 max-w-md flex-1 animate-pulse rounded-2xl bg-white/[0.06] sm:block" />
          }
        >
          <TopbarSearch />
        </React.Suspense>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden lg:block">
            <DemoModeBadge />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="hidden rounded-2xl border border-white/10 bg-white/[0.03] lg:inline-flex"
            onClick={() => toast("Notifications are coming soon.")}
          >
            <Bell className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            asChild
            className={cn(pathname.startsWith("/properties") ? "hidden sm:inline-flex" : "")}
          >
            <Link href="/properties/new">
              <Plus className="mr-2 h-4 w-4" />
              New Property
            </Link>
          </Button>
          <div className="hidden sm:block">
            <UpgradeModal triggerLabel="Upgrade" triggerVariant="outline" />
          </div>
        </div>
      </div>
    </header>
  );
}
