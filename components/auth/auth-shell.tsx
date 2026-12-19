import Link from "next/link";
import { CalendarDays, ShieldCheck, Users } from "lucide-react";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-[calc(100dvh-4rem)] bg-background lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-[#103d32] px-12 py-16 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div>
          <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#dcebb9]">
            {eyebrow}
          </span>
          <h1 className="mt-9 max-w-lg text-5xl font-semibold leading-[1.08] tracking-[-0.055em] xl:text-6xl">
            Good events take a great team.
          </h1>
          <p className="mt-7 max-w-md text-lg leading-8 text-white/70">
            One thoughtful place for planning, people, and every detail in
            between.
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-4 rounded-2xl bg-white/10 p-4">
            <CalendarDays className="h-5 w-5 text-[#dcebb9]" />
            <span className="font-medium">Plan every detail with clarity</span>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-white/10 p-4">
            <Users className="h-5 w-5 text-[#dcebb9]" />
            <span className="font-medium">Keep your guest list close</span>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-white/10 p-4">
            <ShieldCheck className="h-5 w-5 text-[#dcebb9]" />
            <span className="font-medium">
              Give each teammate the right access
            </span>
          </div>
        </div>
      </aside>
      <section className="flex items-center justify-center px-5 py-12 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <span className="eyebrow-pill">{eyebrow}</span>
            <h2 className="mt-6 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
              {title}
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              {description}
            </p>
          </div>
          <div className="auth-panel">{children}</div>
          <p className="mt-7 text-center text-sm text-muted-foreground">
            Looking for an event?{" "}
            <Link href="/public-events" className="quiet-link">
              Browse public events
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
