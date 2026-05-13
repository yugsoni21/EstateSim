import Link from "next/link";
import { ArrowUpRight, BedDouble, Bath, Ruler, MapPin } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { stripHtml } from "@/lib/html";
import type { Property } from "@/types/models";

export function PropertyCard({
  property,
  className,
}: {
  property: Property;
  className?: string;
}) {
  return (
    <Link href={`/properties/${property.id}`} className={cn("block", className)}>
      <Card className="group overflow-hidden transition duration-300 hover:-translate-y-1 hover:bg-white/[0.06]">
        <div className="h-40 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),transparent),url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center" />
        <CardHeader className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <CardTitle className="text-lg">{property.title}</CardTitle>
            <Badge variant="secondary">{property.status ?? "draft"}</Badge>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span className="truncate">
              {[property.city, property.province, property.country]
                .filter(Boolean)
                .join(", ") || "Location"}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="line-clamp-2 text-sm leading-6 text-muted-foreground">
            {property.description
              ? stripHtml(property.description) || "Details on request."
              : "A premium listing with strong buyer appeal and presentation-ready detail."}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <BedDouble className="h-4 w-4" />
            {property.bedrooms ?? "—"} bd
          </span>
          <span className="inline-flex items-center gap-2">
            <Bath className="h-4 w-4" />
            {property.bathrooms ?? "—"} ba
          </span>
          <span className="inline-flex items-center gap-2">
            <Ruler className="h-4 w-4" />
            {property.square_feet ?? "—"} sqft
          </span>
          <span className="ml-auto font-medium text-foreground">
            {typeof property.price === "number"
              ? `$${property.price.toLocaleString()}`
              : "Price"}
          </span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-sm">
            <span className="text-muted-foreground">
              {property.property_type ?? "Luxury Residence"}
            </span>
            <span className="inline-flex items-center gap-2 text-white">
              View listing <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

