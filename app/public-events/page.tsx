"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatEventTime } from "@/lib/timezone";
import styles from "./empty-calendar.module.css";

type PublicEvent = {
  id: string; title: string; description: string | null; location: string | null;
  startDate: string; timeZone: string; maxAttendees: number | null;
  creator: { id: string; name: string | null }; _count: { rsvps: number };
};

export default function PublicEvents() {
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { const timer = window.setTimeout(() => { setPage(1); setQuery(search); }, 300); return () => window.clearTimeout(timer); }, [search]);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page) });
    if (query) params.set("search", query);
    setLoading(true); setError("");
    fetch(`/api/public-events?${params}`, { cache: "no-store", signal: controller.signal })
      .then(async response => { if (!response.ok) throw new Error("Could not load events"); return response.json(); })
      .then(data => { setEvents(data.events || []); setPages(data.pagination?.pages || 1); })
      .catch(reason => { if (reason.name !== "AbortError") setError("Events are unavailable right now. Please try again."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query, page]);

  return <main className="workspace-page">
    <section className="bg-[#103d32] px-5 py-16 text-white sm:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl"><span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#dcebb9]">Open to everyone</span><h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">Find something worth showing up for.</h1><p className="mt-5 max-w-xl text-lg leading-8 text-white/70">Discover public events, meet people, and save your place.</p></div>
    </section>
    <section className="workspace-main">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="workspace-eyebrow">The calendar</p><h2 className="workspace-title">Explore events</h2></div><div className="relative w-full sm:max-w-sm"><Search aria-hidden="true" className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search events or places" className="bg-card pl-11 shadow-[0_5px_20px_rgba(9,45,36,0.04)]" aria-label="Search public events" /></div></div>
      {error ? <div role="alert" className="mt-10 rounded-3xl bg-card p-10 text-center text-muted-foreground">{error}</div> : loading ? <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{Array.from({length:6},(_,i)=><Skeleton key={i} className="h-80 rounded-3xl" />)}</div> : events.length ? <>
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{events.map(event => {
          const date = new Date(event.startDate);
          const zone = event.timeZone || "UTC";
          return <article key={event.id} className="group flex min-w-0 flex-col rounded-3xl bg-card p-6 shadow-[0_12px_40px_rgba(9,45,36,0.055)] transition-transform duration-200 hover:-translate-y-1 sm:p-7">
            <div className="flex items-start justify-between gap-4"><div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground"><div className="text-center"><span className="block text-[10px] font-bold uppercase tracking-widest">{new Intl.DateTimeFormat("en-US",{month:"short",timeZone:zone}).format(date)}</span><strong className="block text-2xl leading-6">{new Intl.DateTimeFormat("en-US",{day:"2-digit",timeZone:zone}).format(date)}</strong></div></div><span className="rounded-full bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground">Open event</span></div>
            <div className="mt-7 flex-1"><h3 className="line-clamp-2 text-2xl font-semibold tracking-tight">{event.title}</h3><p className="mt-2 text-sm text-muted-foreground">Hosted by {event.creator.name || "Event organizer"}</p>{event.description && <p className="mt-5 line-clamp-2 leading-7 text-muted-foreground">{event.description}</p>}</div>
            <div className="mt-7 space-y-3 rounded-2xl bg-background p-4 text-sm text-muted-foreground"><p className="flex items-start gap-3"><CalendarDays aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{formatEventTime(event.startDate, zone)}</p>{event.location && <p className="flex items-start gap-3"><MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{event.location}</p>}<p className="flex items-center gap-3"><Users aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />{event._count.rsvps} registered{event.maxAttendees ? ` · ${event.maxAttendees} places` : ""}</p></div>
            <Button className="mt-6 w-full" asChild><Link href={`/event/${event.id}`}>View event and RSVP</Link></Button>
          </article>;
        })}</div>
        {pages > 1 && <nav aria-label="Event pages" className="mt-10 flex items-center justify-center gap-4"><Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="text-sm font-medium text-muted-foreground">Page {page} of {pages}</span><Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button></nav>}
      </> : (
        <div className="mt-10 flex flex-col items-center rounded-3xl bg-card px-5 py-16 text-center shadow-[0_12px_40px_rgba(9,45,36,0.04)]">
          {query ? (
            <span aria-hidden="true" className="grid h-16 w-16 place-items-center rounded-2xl bg-accent text-accent-foreground">
              <Search className="h-7 w-7" />
            </span>
          ) : (
            <div aria-hidden="true" className="relative grid h-24 w-24 place-items-center">
              <span className="absolute inset-4 -rotate-12 rounded-3xl bg-accent" />
              <span className={`${styles.calendar} relative grid h-14 w-14 place-items-center rounded-2xl bg-card text-accent-foreground shadow-md ring-1 ring-border`}>
                <CalendarDays className="h-7 w-7" />
              </span>
              <span className={`${styles.confetti} absolute right-2 top-2 h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#e6ae54]`} />
              <span className={`${styles.confetti} absolute left-1 top-9 h-3 w-1 -rotate-45 rounded-full bg-[#759b68] [--confetti-delay:100ms]`} />
              <span className={`${styles.confetti} absolute bottom-4 right-1 h-1.5 w-1.5 rounded-full bg-[#d78d78] [--confetti-delay:180ms]`} />
            </div>
          )}
          <h3 className="mt-7 text-2xl font-semibold tracking-tight">{query ? "No matching events yet" : "Something good is on the way"}</h3>
          <p className="mt-3 max-w-md leading-7 text-muted-foreground">{query ? "Try another search to see what is coming up." : "There are no public events on the calendar right now. Check back soon."}</p>
          {query && <Button className="mt-7" variant="outline" onClick={() => setSearch("")}>Clear search</Button>}
        </div>
      )}
    </section>
  </main>;
}
