import { MarketingGenerator } from "@/components/marketing/marketing-generator";

export default function MarketingGeneratorPage({
  searchParams,
}: {
  searchParams?: { propertyId?: string };
}) {
  return <MarketingGenerator preselectPropertyId={searchParams?.propertyId} />;
}

