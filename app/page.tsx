import Link from "next/link";
import { CalendarDays, Check, Clock3, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const capabilities = [
  { icon: CalendarDays, title: "Run the whole event", copy: "Keep dates, location, capacity, and publishing in one calm workspace." },
  { icon: Users, title: "Know who is coming", copy: "Review responses, confirm guests, and share an accurate attendee list." },
  { icon: ShieldCheck, title: "Give the right access", copy: "Owners, staff, and administrators each see the work they need to do." },
];

const footerLinks = [
  { href: "/public-events", label: "Public events" },
  { href: "/auth/login", label: "Sign in" },
  { href: "/auth/register", label: "Sign up" },
];

export default function Home() {
  return <>
  <main className="min-h-screen bg-background text-foreground">
    <section className="overflow-hidden bg-[#103d32] text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_0.95fr] lg:gap-20 lg:py-28">
        <div className="min-w-0">
          <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#dcebb9]">Made for organized events</span>
          <h1 className="mt-8 max-w-2xl text-[clamp(3.2rem,6vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.065em]">Make every event feel effortless.</h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-white/75">Plan the details, bring your team together, and welcome every guest with confidence.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button size="lg" className="bg-[#dcebb9] text-[#103d32] shadow-none hover:bg-[#eff5d8] hover:shadow-none" asChild><Link href="/auth/register">Start planning</Link></Button>
            <Button size="lg" className="bg-white/10 text-white shadow-none hover:bg-white/20 hover:shadow-none" asChild><Link href="/public-events">Explore events</Link></Button>
          </div>
          <p className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/65"><span>Simple setup</span><span>Clear ownership</span><span>Confident attendance</span></p>
        </div>
        <div className="relative min-w-0 rounded-[2rem] bg-[#ecf2e9] p-4 text-[#153b30] shadow-[0_30px_90px_rgba(0,0,0,0.18)] sm:p-7" aria-label="Illustrative workspace preview">
          <div className="flex flex-wrap items-start justify-between gap-3 px-2 py-2">
            <div><span className="text-xs font-bold uppercase tracking-[0.18em] text-[#587169]">EventEase workspace</span><h2 className="mt-2 text-2xl font-semibold tracking-tight">Your events, in focus</h2></div>
            <span className="rounded-full bg-[#103d32] px-3 py-1.5 text-xs font-semibold text-white">This month</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {[["08","Events"],["06","Live"],["243","Guests"]].map(([value,label])=><div key={label} className="rounded-2xl bg-white px-3 py-5 sm:px-5"><strong className="block text-2xl font-semibold tracking-tight sm:text-3xl">{value}</strong><span className="mt-1 block text-xs font-medium text-[#587169] sm:text-sm">{label}</span></div>)}
          </div>
          <div className="mt-3 rounded-3xl bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Coming up</h3><span className="text-xs font-medium text-[#587169]">Illustrative preview</span></div>
            <div className="mt-5 space-y-3">
              {[
                {day:"18",month:"JUN",title:"Annual team summit",meta:"84 guests confirmed",icon:Users},
                {day:"02",month:"JUL",title:"Product showcase",meta:"112 guests confirmed",icon:Check},
                {day:"21",month:"JUL",title:"Community workshop",meta:"47 guests confirmed",icon:Clock3},
              ].map(({day,month,title,meta,icon:Icon})=><div key={title} className="flex min-w-0 items-center gap-3 rounded-2xl bg-[#f1f5f2] px-3 py-3 sm:gap-4 sm:px-4"><div className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-[#dcebb9] py-1.5 text-[#103d32]"><span className="text-[10px] font-bold tracking-widest">{month}</span><strong className="text-lg leading-5">{day}</strong></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold sm:text-base">{title}</p><p className="text-xs text-[#587169] sm:text-sm">{meta}</p></div><Icon className="h-4 w-4 shrink-0 text-[#103d32]" /></div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
      <div className="max-w-2xl"><span className="eyebrow-pill">A better way to work</span><h2 className="mt-6 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Everything the team needs. Nothing in the way.</h2><p className="mt-5 text-lg leading-8 text-muted-foreground">From the first draft to the final check-in, keep the important work easy to find and easy to finish.</p></div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">{capabilities.map(({icon:Icon,title,copy})=><article key={title} className="rounded-3xl bg-card p-8 shadow-[0_12px_40px_rgba(9,45,36,0.045)]"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary"><Icon className="h-6 w-6" /></span><h3 className="mt-8 text-xl font-semibold tracking-tight">{title}</h3><p className="mt-3 leading-7 text-muted-foreground">{copy}</p></article>)}</div>
    </section>
    <section className="bg-[#dcebb9] px-5 py-16 text-[#103d32] sm:px-8"><div className="mx-auto flex max-w-7xl flex-col gap-7 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.18em]">Ready when you are</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Your next event starts here.</h2></div><Button size="lg" asChild><Link href="/auth/register">Create your workspace</Link></Button></div></section>
  </main>
  <footer className="bg-[#103d32] text-sm text-white">
    <div className="mx-auto grid max-w-7xl items-center justify-items-center gap-6 px-5 py-8 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:py-10">
      <div className="flex items-center gap-3 text-lg font-semibold tracking-tight md:justify-self-start">
        <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-[#dcebb9] text-sm font-bold text-[#103d32]">E</span>
        EventEase
      </div>
      <p className="order-last text-center text-xs text-white/80 md:order-none">© {new Date().getFullYear()} EventEase</p>
      <nav aria-label="Footer navigation" className="md:justify-self-end">
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3 md:justify-end">
          {footerLinks.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="rounded-sm font-semibold underline-offset-4 hover:text-[#dcebb9] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#dcebb9]">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </footer>
  </>;
}
