import Link from "next/link";

import { BookDemoButton } from "@/components/book-demo-button";
import { DemoModeBadge } from "@/components/demo-mode-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MarketingNavbar({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/40",
        className
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-zinc-200/70 to-zinc-50/10 ring-1 ring-white/10" />
          <div className="text-sm font-semibold tracking-tight">
            EstateAI Growth Platform
          </div>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/#features" className="text-sm text-muted-foreground hover:text-foreground">
            Features
          </Link>
          <Link href="/#pricing" className="text-sm text-muted-foreground hover:text-foreground">
            Pricing
          </Link>
          <Link href="/#faq" className="text-sm text-muted-foreground hover:text-foreground">
            FAQ
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <DemoModeBadge />
          </div>
          <BookDemoButton variant="ghost" className="hidden sm:inline-flex" />
          <Button variant="ghost" asChild className="hidden sm:inline-flex">
            <Link href="/login">View Platform</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Start Free Demo</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

