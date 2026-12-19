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
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-7 sm:px-8 sm:pt-10">
        <Link
          href="/public-events"
          className="mb-6 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Browse events
        </Link>
        <header className="rounded-[2rem] bg-[#103d32] px-6 py-10 text-white sm:px-12 sm:py-16">
          <p className="mb-6 flex items-start gap-2 text-sm font-medium text-[#dcebb9] sm:text-base">
            <Calendar aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            <time dateTime={event.startDate.toISOString()}>
              {formatEventTime(event.startDate, event.timeZone)}
            </time>
          </p>
          <h1 className="max-w-3xl [overflow-wrap:anywhere] text-4xl font-semibold leading-[1.08] tracking-[-0.05em] sm:text-6xl">
            {event.title}
          </h1>
          <p className="mt-6 [overflow-wrap:anywhere] text-white/75">
            Hosted by {organizer}
          </p>
          {!isEventPast && !isEventFull && (
            <a
              href="#rsvp"
              className="mt-7 inline-flex min-h-11 items-center rounded-xl bg-[#dcebb9] px-5 text-sm font-semibold text-[#103d32] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:hidden"
            >
              Go to RSVP
            </a>
          )}
        </header>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section
            aria-labelledby="event-details"
            className="surface-raised min-w-0 p-6 sm:p-9"
          >
            <h2
              id="event-details"
              className="text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Event details
            </h2>
            {event.description && (
              <p className="mt-4 whitespace-pre-wrap [overflow-wrap:anywhere] leading-7 text-muted-foreground">
                {event.description}
              </p>
            )}

            <dl className="mt-6">
              <div className="flex gap-4 py-5">
                <Clock
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="font-semibold">Schedule</dt>
                  <dd className="mt-1 space-y-1 [overflow-wrap:anywhere] text-sm leading-6 text-muted-foreground">
                    <p>
                      <span className="font-medium text-foreground">
                        Starts{" "}
                      </span>
                      <time dateTime={event.startDate.toISOString()}>
                        {dateFormat.format(event.startDate)}
                      </time>
                    </p>
                    {event.endDate && (
                      <p>
                        <span className="font-medium text-foreground">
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
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                  />
                  <div className="min-w-0">
                    <dt className="font-semibold">Location</dt>
                    <dd className="mt-1 [overflow-wrap:anywhere] text-sm leading-6 text-muted-foreground">
                      {event.location}
                    </dd>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-5">
                <Users
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                />
                <div>
                  <dt className="font-semibold">Attendance</dt>
                  <dd className="mt-1 text-sm leading-6 text-muted-foreground">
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
              className="surface-raised min-w-0 p-6 sm:p-9"
            >
              <h2
                id="registration-closed"
                className="text-xl font-semibold tracking-tight sm:text-2xl"
              >
                Registration closed
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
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
