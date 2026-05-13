import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export async function signUpWithEmail(params: {
  email: string;
  password: string;
  fullName?: string;
}) {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.signUp({
    email: params.email,
    password: params.password,
    options: {
      data: {
        full_name: params.fullName ?? "",
      },
    },
  });
}

export async function signInWithEmail(params: {
  email: string;
  password: string;
}) {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.signInWithPassword({
    email: params.email,
    password: params.password,
  });
}

export async function signOut() {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.signOut();
}

