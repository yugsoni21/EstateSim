import Link from "next/link";
import { Star } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function RecommendationCard({
  propertyId,
  title,
  score,
  explanation,
}: {
  propertyId: string;
  title: string;
  score: number;
  explanation: string;
}) {
  return (
    <Card className="transition duration-300 hover:-translate-y-0.5">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-lg">
            <Link className="hover:underline" href={`/properties/${propertyId}`}>
              {title}
            </Link>
          </CardTitle>
          <div className="mt-1 text-sm text-muted-foreground">{explanation}</div>
        </div>
        <Badge variant="secondary" className="shrink-0">
          <Star className="mr-1 h-3.5 w-3.5" /> {score}
        </Badge>
      </CardHeader>
      <CardContent />
    </Card>
  );
}

