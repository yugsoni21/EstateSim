import { StagingTool } from "@/components/staging/staging-tool";

export default function VirtualStagingPage({
  searchParams,
}: {
  searchParams?: { propertyId?: string };
}) {
  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-8">
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Virtual Staging
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          Transform empty or outdated interiors into listing-ready visuals.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Show buyers the future of a space with modern, luxury, family, investor, or renovation design directions.
        </p>
      </div>
      <StagingTool preselectPropertyId={searchParams?.propertyId} />
    </div>
  );
}

