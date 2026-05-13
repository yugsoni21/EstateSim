import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PricingCard({
  name,
  price,
  tagline,
  features,
  ctaLabel,
}: {
  name: string;
  price: string;
  tagline: string;
  features: string[];
  ctaLabel: string;
}) {
  return (
    <Card className="relative overflow-hidden transition duration-300 hover:-translate-y-1">
      <CardHeader>
        <CardTitle className="flex items-baseline justify-between">
          <span>{name}</span>
          <span className="text-sm font-normal text-muted-foreground">{price}</span>
        </CardTitle>
        <div className="text-sm text-muted-foreground">{tagline}</div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2 text-sm">
          {features.map((f) => (
            <li key={f} className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
        <Button className="w-full" asChild>
          <Link href="/signup">{ctaLabel}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

