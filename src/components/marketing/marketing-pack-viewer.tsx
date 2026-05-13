"use client";

import * as React from "react";
import { Copy, Check, Download, RefreshCcw } from "lucide-react";
import { toast } from "sonner";

import { getBrandingSettings } from "@/lib/branding";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type MarketingPackPayload = {
  strategy_brief: string;
  instagram_caption: string;
  instagram_reel_script: string;
  tiktok_script: string;
  youtube_shorts_script: string;
  youtube_walkthrough_script: string;
  facebook_ad: string;
  google_ad_copy: string;
  email_campaign: string;
  linkedin_post: string;
  open_house_invite: string;
  buyer_targeting_notes: string;
  content_calendar_7_days: string;
  sources: Array<{ title: string; url: string }>;
};

export type MarketingTextField = Exclude<keyof MarketingPackPayload, "sources">;

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        toast("Copied.");
        setTimeout(() => setCopied(false), 900);
      }}
    >
      {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
      Copy
    </Button>
  );
}

function exportMarketingPackPdf(pack: MarketingPackPayload) {
  const branding = getBrandingSettings();
  const html = `
    <html>
      <head>
        <title>${branding.companyName} - Marketing Pack</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #111; }
          h1 { margin-bottom: 8px; }
          h2 { margin-top: 28px; font-size: 18px; }
          .muted { color: #666; margin-bottom: 24px; }
          .section { white-space: pre-wrap; line-height: 1.6; border: 1px solid #ddd; border-radius: 14px; padding: 16px; }
        </style>
      </head>
      <body>
        <h1>${branding.companyName}</h1>
        <div class="muted">Prepared by ${branding.realtorName} • ${branding.email} • ${branding.phone}</div>
        ${Object.entries(pack)
          .filter(([key]) => key !== "sources")
          .map(
            ([key, value]) =>
              `<h2>${key.replaceAll("_", " ")}</h2><div class="section">${String(value)}</div>`
          )
          .join("")}
      </body>
    </html>
  `;
  const printWindow = window.open("", "_blank", "width=900,height=1200");
  if (!printWindow) return toast.error("Popup blocked. Allow popups to export PDF.");
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 250);
}

export function MarketingPackViewer({
  pack,
  onRegenerate,
  regeneratingField,
}: {
  pack: MarketingPackPayload;
  onRegenerate?: (field: MarketingTextField) => void;
  regeneratingField?: MarketingTextField | null;
}) {
  const items: Array<{ key: MarketingTextField; label: string }> = [
    { key: "strategy_brief", label: "Strategy Brief" },
    { key: "instagram_caption", label: "Instagram" },
    { key: "instagram_reel_script", label: "Instagram Reels" },
    { key: "tiktok_script", label: "TikTok" },
    { key: "youtube_shorts_script", label: "YouTube Shorts" },
    { key: "youtube_walkthrough_script", label: "YouTube Walkthrough" },
    { key: "facebook_ad", label: "Facebook Ad" },
    { key: "google_ad_copy", label: "Google Ads" },
    { key: "email_campaign", label: "Email" },
    { key: "linkedin_post", label: "LinkedIn" },
    { key: "open_house_invite", label: "Open House Invite" },
    { key: "buyer_targeting_notes", label: "Buyer Targeting Notes" },
    { key: "content_calendar_7_days", label: "7-Day Calendar" },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl">Marketing Pack</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={items[0].key}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="flex flex-wrap justify-start">
              {items.map((i) => (
                <TabsTrigger key={i.key} value={i.key}>
                  {i.label}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => exportMarketingPackPdf(pack)}>
                <Download className="mr-2 h-4 w-4" />
                Export PDF
              </Button>
              <CopyButton value={pack.strategy_brief} />
            </div>
          </div>
          {items.map((i) => (
            <TabsContent key={i.key} value={i.key} className="mt-4">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5 text-sm leading-7">
                <div className="mb-3 flex items-center justify-between">
                  <div className="font-medium">{i.label}</div>
                  <div className="flex items-center gap-2">
                    {onRegenerate ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onRegenerate(i.key)}
                        disabled={regeneratingField === i.key}
                      >
                        <RefreshCcw className="mr-2 h-4 w-4" />
                        {regeneratingField === i.key ? "Regenerating" : "Regenerate"}
                      </Button>
                    ) : null}
                    <CopyButton value={pack[i.key]} />
                  </div>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-foreground">
                  {typeof pack[i.key] === "string" ? pack[i.key] : ""}
                </pre>
              </div>
            </TabsContent>
          ))}
        </Tabs>
        <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
          <div className="mb-3 font-medium">Source Links Used For Research</div>
          <div className="space-y-2 text-sm">
            {pack.sources.map((source) => (
              <a
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="block text-muted-foreground underline underline-offset-4 hover:text-white"
              >
                {source.title}
              </a>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

