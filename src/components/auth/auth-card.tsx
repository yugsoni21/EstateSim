"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/loading-spinner";
import { signInWithEmail, signUpWithEmail } from "@/lib/supabase/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const signupSchema = loginSchema.extend({
  fullName: z
    .string()
    .trim()
    .refine((value) => value === "" || value.length >= 2, {
      message: "Full name must be at least 2 characters.",
    })
    .optional(),
});

export function AuthCard({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") ?? "/dashboard";
  const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(mode === "signup" ? signupSchema : loginSchema),
    defaultValues: {
      email: "",
      password: "",
      fullName: "",
    },
  });

  const [loading, setLoading] = React.useState(false);

  async function onSubmit(values: z.infer<typeof signupSchema>) {
    setLoading(true);
    try {
      if (!hasSupabase) {
        toast("Demo mode: Supabase env not configured. Continuing without auth.");
        router.push(next);
        return;
      }

      if (mode === "signup") {
        const { error } = await signUpWithEmail({
          email: values.email,
          password: values.password,
          fullName: values.fullName || undefined,
        });
        if (error) throw error;
        toast("Account created. If email confirmation is enabled, check your inbox.");
      } else {
        const { error } = await signInWithEmail({
          email: values.email,
          password: values.password,
        });
        if (error) throw error;
        toast("Welcome back.");
      }

      router.push(next);
      router.refresh();
    } catch (e: any) {
      toast.error(e?.message ?? "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  const title = mode === "signup" ? "Create your account" : "Sign in";
  const subtitle =
    mode === "signup"
      ? "Start generating marketing packs, staged images, and buyer matches."
      : "Access your dashboard and listings.";

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2">
        <div className="inline-flex w-fit rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          EstateAI
        </div>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <div className="max-w-sm text-sm leading-6 text-muted-foreground">
          {subtitle}
        </div>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          {mode === "signup" ? (
            <div className="space-y-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" placeholder="Alex Realtor" {...form.register("fullName")} />
              {form.formState.errors.fullName ? (
                <p className="text-xs text-red-400">
                  {form.formState.errors.fullName.message}
                </p>
              ) : null}
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@company.com" {...form.register("email")} />
            {form.formState.errors.email ? (
              <p className="text-xs text-red-400">
                {form.formState.errors.email.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="••••••••" {...form.register("password")} />
            {form.formState.errors.password ? (
              <p className="text-xs text-red-400">
                {form.formState.errors.password.message}
              </p>
            ) : null}
          </div>
          <Button className="mt-2 w-full" type="submit" disabled={loading}>
            {loading ? <LoadingSpinner label="Please wait" /> : mode === "signup" ? "Create account" : "Sign in"}
          </Button>
          <div className="text-sm text-muted-foreground">
            {mode === "signup" ? (
              <>
                Already have an account?{" "}
                <Link className="text-foreground underline underline-offset-4" href="/login">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New here?{" "}
                <Link className="text-foreground underline underline-offset-4" href="/signup">
                  Create an account
                </Link>
              </>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

