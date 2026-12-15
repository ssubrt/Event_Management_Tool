import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardList,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: CalendarDays,
    title: "Plan with clarity",
    description:
      "Keep event details, dates, visibility, and capacity in one place.",
  },
  {
    icon: Users,
    title: "Manage attendance",
    description:
      "Review registrations, update RSVP status, and export attendee lists.",
  },
  {
    icon: LayoutDashboard,
    title: "See what matters",
    description:
      "Track event and registration totals from a focused workspace.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main>
        <section className="mx-auto grid max-w-7xl gap-14 px-5 pb-20 pt-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center rounded-full border border-border bg-accent px-3 py-1 text-xs font-semibold tracking-wide text-accent-foreground">
              EVENT OPERATIONS, SIMPLIFIED
            </div>
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">
              Every event, from first draft to final guest.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              A practical workspace for planning events, collecting
              registrations, and keeping your team aligned.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/auth/register">
                  Create an account <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/public-events">Explore public events</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              Clear ownership · Simple registration · Useful reporting
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_24px_65px_rgba(15,23,42,0.09)] sm:p-7">
            <div className="flex items-center justify-between border-b border-border pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Workspace preview
                </p>
                <h2 className="mt-1 text-xl font-semibold">Event overview</h2>
              </div>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                Organized
              </span>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
              {[
                ["08", "Events"],
                ["06", "Published"],
                ["243", "RSVPs"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-xl bg-background p-2 sm:p-4">
                  <div className="text-2xl font-semibold tracking-tight">
                    {value}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-3">
              {[
                ["Annual team summit", "Jun 18 · 84 attending"],
                ["Product showcase", "Jul 02 · 112 attending"],
                ["Community workshop", "Jul 21 · 47 attending"],
              ].map(([title, meta], index) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-xl border border-border p-3.5"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-muted text-muted-foreground">
                    {index === 0 ? (
                      <CalendarDays className="h-5 w-5" />
                    ) : index === 1 ? (
                      <ClipboardList className="h-5 w-5" />
                    ) : (
                      <Users className="h-5 w-5" />
                    )}
                  </span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{title}</div>
                    <div className="text-xs text-muted-foreground">{meta}</div>
                  </div>
                  <Check className="h-4 w-4 text-teal-700 dark:text-teal-300" />
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Illustrative preview</p>
          </div>
        </section>
        <section className="border-t border-border bg-card">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-300">
              Built for the work
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
              One reliable place for event operations.
            </h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-xl border border-border p-6"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-muted">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:px-8">
          <span>© {new Date().getFullYear()} EventEase</span>
          <div className="flex gap-5">
            <Link href="/public-events" className="hover:text-foreground">
              Public events
            </Link>
            <Link href="/auth/login" className="hover:text-foreground">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
