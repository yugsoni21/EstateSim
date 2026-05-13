import Link from "next/link";

import { Button } from "@/components/ui/button";

export function BookDemoButton({
  variant = "secondary",
  className,
}: {
  variant?: "default" | "secondary" | "ghost" | "outline";
  className?: string;
}) {
  return (
    <Button asChild variant={variant} className={className}>
      <Link href="mailto:demo@estateai.co?subject=Book%20an%20EstateAI%20Demo">
        Book a Demo
      </Link>
    </Button>
  );
}

