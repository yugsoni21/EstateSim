import { MarketingNavbar } from "@/components/marketing/navbar";

export function MarketingShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <MarketingNavbar />
      {children}
      <footer className="border-t">
        <div className="container py-10 text-sm text-muted-foreground">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>© {new Date().getFullYear()} EstateAI Growth Platform</div>
            <div className="flex gap-4">
              <a className="hover:text-foreground" href="#pricing">
                Pricing
              </a>
              <a className="hover:text-foreground" href="#faq">
                FAQ
              </a>
              <a className="hover:text-foreground" href="/login">
                Platform
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
