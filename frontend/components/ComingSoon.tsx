import { Construction, Sparkles } from "lucide-react";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 space-y-6">
      <div className="relative">
        <div className="absolute -inset-4 bg-[var(--color-electric-cyan)]/20 blur-3xl rounded-full" />
        <div className="relative h-24 w-24 rounded-3xl bg-[var(--surface-dim)] border border-[var(--border-subtle)] flex items-center justify-center shadow-xl">
          <Construction className="h-10 w-10 text-[var(--color-electric-cyan)]" />
        </div>
      </div>
      
      <div className="space-y-2 max-w-md">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
          {title}
        </h1>
        <p className="text-[var(--foreground-variant)] text-base">
          We&apos;re currently working on bringing you a powerful new experience. 
          This feature is under active development and will be available soon.
        </p>
      </div>

      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--surface-dim)] border border-[var(--border-subtle)] mt-4">
        <Sparkles className="h-4 w-4 text-[var(--color-electric-cyan)]" />
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-variant)]">
          Coming Soon
        </span>
      </div>
    </div>
  );
}
