export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(212,175,55,0.12),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),transparent_30%,rgba(255,255,255,0.02))]" />
      <div className="container relative flex min-h-screen items-center justify-center py-10">
        <div className="grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="hidden lg:block">
            <div className="max-w-xl space-y-6">
              <div className="inline-flex rounded-full border border-white/10 bg-white/[0.03] px-4 py-1 text-xs uppercase tracking-[0.2em] text-zinc-300">
                Modern Realtor Operating System
              </div>
              <h1 className="text-5xl font-semibold leading-tight tracking-tight text-white">
                Grow every listing with AI marketing, staging, and buyer matching.
              </h1>
              <p className="text-lg leading-8 text-zinc-400">
                One premium workspace for luxury agents to launch listings faster,
                produce better creative, and match buyers with more confidence.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-2xl font-semibold">6x</div>
                  <div className="mt-1 text-sm text-zinc-400">Faster listing content</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-2xl font-semibold">3 tools</div>
                  <div className="mt-1 text-sm text-zinc-400">One integrated workflow</div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="text-2xl font-semibold">Demo-ready</div>
                  <div className="mt-1 text-sm text-zinc-400">Works even without API keys</div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">{children}</div>
        </div>
      </div>
    </div>
  );
}

