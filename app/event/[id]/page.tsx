import Link from "next/link";
import { notFound } from "next/navigation";
import { formatEventTime } from "@/lib/timezone";
import { prisma } from "@/lib/prisma";
import { RSVPForm } from "@/components/events/rsvp-form";
import { Calendar, Clock, MapPin, Users } from "lucide-react";

interface EventPageProps {
  params: {
    id: string;
  };
}

async function getEvent(id: string) {
  try {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { rsvps: { where: { status: "CONFIRMED" } } },
        },
      },
    });

    return event;
  } catch (error: any) {
    console.error("Error fetching event:", error);
    return null;
  }
}

export default async function PublicEventPage({ params }: EventPageProps) {
  const event = await getEvent(params.id);

  if (!event || !event.isPublic || event.status !== "PUBLISHED") {
    notFound();
  }

  const isEventFull =
    event.maxAttendees && event._count.rsvps >= event.maxAttendees;
  const isEventPast = new Date(event.endDate ?? event.startDate) < new Date();

  const organizer = event.creator.name || event.creator.email;
  const dateFormat = new Intl.DateTimeFormat("en-US", {
    timeZone: event.timeZone,
    dateStyle: "full",
    timeStyle: "short",
  });

  return (
    <main className="workspace-page">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <Link
          href="/events"
          className="mb-4 inline-flex min-h-11 items-center text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Browse events
        </Link>
        <header className="relative isolate overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 px-5 py-7 text-white dark:border-slate-700 sm:rounded-3xl sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_#115e59_0%,_transparent_65%)]"
          />
          <p className="mb-4 flex items-start gap-2 text-sm font-medium text-teal-200 sm:text-base">
            <Calendar aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <time dateTime={event.startDate.toISOString()}>
              {formatEventTime(event.startDate, event.timeZone)}
            </time>
          </p>
          <h1 className="max-w-3xl [overflow-wrap:anywhere] text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {event.title}
          </h1>
          <p className="mt-4 [overflow-wrap:anywhere] text-slate-200">
            Hosted by {organizer}
          </p>
          {!isEventPast && !isEventFull && (
            <a
              href="#rsvp"
              className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-teal-200 px-4 text-sm font-semibold text-slate-950 hover:bg-teal-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:hidden"
            >
              Go to RSVP
            </a>
          )}
        </header>

        <div className="mt-4 grid items-start gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section
            aria-labelledby="event-details"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-8"
          >
            <h2
              id="event-details"
              className="text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Event details
            </h2>
            {event.description && (
              <p className="mt-4 whitespace-pre-wrap [overflow-wrap:anywhere] leading-7 text-slate-600 dark:text-slate-300">
                {event.description}
              </p>
            )}

            <dl className="mt-6 divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-700 dark:border-slate-700">
              <div className="flex gap-4 py-5">
                <Clock
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300"
                />
                <div className="min-w-0">
                  <dt className="font-semibold">Schedule</dt>
                  <dd className="mt-1 space-y-1 [overflow-wrap:anywhere] text-sm leading-6 text-slate-600 dark:text-slate-300">
                    <p>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        Starts{" "}
                      </span>
                      <time dateTime={event.startDate.toISOString()}>
                        {dateFormat.format(event.startDate)}
                      </time>
                    </p>
                    {event.endDate && (
                      <p>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          Ends{" "}
                        </span>
                        <time dateTime={event.endDate.toISOString()}>
                          {dateFormat.format(event.endDate)}
                        </time>
                      </p>
                    )}
                    <p>{event.timeZone}</p>
                  </dd>
                </div>
              </div>

              {event.location && (
                <div className="flex gap-4 py-5">
                  <MapPin
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300"
                  />
                  <div className="min-w-0">
                    <dt className="font-semibold">Location</dt>
                    <dd className="mt-1 [overflow-wrap:anywhere] text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {event.location}
                    </dd>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-5">
                <Users
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300"
                />
                <div>
                  <dt className="font-semibold">Attendance</dt>
                  <dd className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {event._count.rsvps}
                    {event.maxAttendees ? ` of ${event.maxAttendees}` : ""}{" "}
                    registered
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {!isEventPast && !isEventFull ? (
            <RSVPForm eventId={event.id} eventTitle={event.title} />
          ) : (
            <section
              aria-labelledby="registration-closed"
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-8"
            >
              <h2
                id="registration-closed"
                className="text-xl font-semibold tracking-tight sm:text-2xl"
              >
                Registration closed
              </h2>
              <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
                {isEventPast
                  ? "This event has already taken place."
                  : "This event has reached capacity."}
              </p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
