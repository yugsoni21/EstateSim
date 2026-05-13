"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Image as ImageIcon,
  Users,
  Globe,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookDemoButton } from "@/components/book-demo-button";
import { DemoModeBadge } from "@/components/demo-mode-badge";
import { UpgradeModal } from "@/components/upgrade-modal";
import { PricingCard } from "@/components/marketing/pricing-card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const features = [
  {
    title: "AI Marketing Engine",
    icon: Sparkles,
    desc: "Instagram captions, reels, YouTube walkthrough scripts, email campaigns, and luxury listing descriptions—generated from one listing.",
  },
  {
    title: "Virtual Staging",
    icon: ImageIcon,
    desc: "Modern, luxury, minimal, family, condo, investor, or renovation styles. Generate client-ready staged visuals in seconds.",
  },
  {
    title: "Buyer Recommendation AI",
    icon: Users,
    desc: "Capture buyer preferences and produce top matches with clear “why it fits” explanations.",
  },
  {
    title: "Listing Page Generator",
    icon: Globe,
    desc: "Turn a listing into a polished, shareable, client-ready presentation. (MVP: coming soon.)",
  },
];

export function LandingPage() {
  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.10),transparent_60%)]" />
        <div className="container py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mx-auto mb-4 inline-flex items-center rounded-full border bg-background/40 px-4 py-1 text-xs text-muted-foreground backdrop-blur">
              Built for modern luxury real estate teams
            </div>
            <div className="mb-4">
              <DemoModeBadge />
            </div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-5xl">
              AI Marketing, Staging &amp; Property Matching for Modern Realtors
            </h1>
            <p className="mt-4 text-balance text-base text-muted-foreground md:text-lg">
              Upload a listing once. Generate social content, staged visuals, buyer
              matches, and client-ready property recommendations in seconds.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/signup">Start Free Demo</Link>
              </Button>
              <BookDemoButton className="w-full sm:w-auto" />
              <Button asChild variant="secondary" size="lg">
                <Link href="/login">
                  View Platform <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-4"
            id="features"
          >
            {features.map((f) => (
              <Card key={f.title} className="bg-background/30 backdrop-blur">
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{f.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {f.desc}
                </CardContent>
              </Card>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="border-t">
        <div className="container py-16 md:py-20">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              How it works
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Create a listing",
                  desc: "Add property details once and upload your photos.",
                },
                {
                  step: "02",
                  title: "Generate your pack",
                  desc: "Marketing scripts, captions, and ads—optimized for lead gen.",
                },
                {
                  step: "03",
                  title: "Stage + match buyers",
                  desc: "Create staged visuals and recommend the right properties with explanations.",
                },
              ].map((s) => (
                <Card key={s.step} className="bg-background/30 backdrop-blur">
                  <CardHeader>
                    <div className="text-xs text-muted-foreground">{s.step}</div>
                    <CardTitle className="text-base">{s.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {s.desc}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t" id="pricing">
        <div className="container py-16 md:py-20">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Pricing
              </h2>
              <p className="text-sm text-muted-foreground">
                Simple plans for solo agents through high-volume teams.
              </p>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <PricingCard
                name="Starter"
                price="$99/month"
                tagline="Launch your AI listing workflow."
                features={[
                  "Marketing packs for listings",
                  "Basic virtual staging styles",
                  "Buyer preference capture",
                ]}
                ctaLabel="Start Starter"
              />
              <PricingCard
                name="Pro"
                price="$299/month"
                tagline="For agents closing consistently."
                features={[
                  "Faster generation + more variants",
                  "Premium staging styles",
                  "Recommendation explanations",
                ]}
                ctaLabel="Start Pro"
              />
              <PricingCard
                name="Elite"
                price="$599/month"
                tagline="For teams and luxury specialists."
                features={[
                  "Team-ready workflows",
                  "Renovation concepts",
                  "Priority support",
                ]}
                ctaLabel="Start Elite"
              />
            </div>
            <div className="mt-8 flex justify-center">
              <UpgradeModal triggerLabel="See Why Teams Upgrade to Pro" triggerVariant="outline" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t" id="faq">
        <div className="container py-16 md:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
              FAQ
            </h2>
            <Accordion className="mt-6">
              <AccordionItem value="item-1">
                <AccordionTrigger>Does this work without API keys?</AccordionTrigger>
                <AccordionContent>
                  Yes. The MVP runs in demo mode if OpenAI or Replicate keys are missing,
                  returning realistic mock outputs so you can test the full flow.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Is my data private?</AccordionTrigger>
                <AccordionContent>
                  When connected to Supabase, Row Level Security policies ensure you can
                  only access your own listings, images, and buyer profiles.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>Can I change staging models later?</AccordionTrigger>
                <AccordionContent>
                  Yes. The virtual staging API uses a provider abstraction so the Replicate
                  model can be swapped without rewriting the UI.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>
    </main>
  );
}
