"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, MapPin, Users, ExternalLink, Search } from "lucide-react";
import { toast } from "sonner";
import { formatEventTime } from '@/lib/timezone';


interface EventProps {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startDate: string;
  timeZone: string;
  endDate: string | null;
  maxAttendees: number | null;
  creator: {
    id: string;
    name: string | null;
  };
  _count: {
    rsvps: number;
  };
}

function PublicEvents() {
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState<EventProps[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const router = useRouter();

  useEffect(() => { const timer = window.setTimeout(() => { setPage(1); setQuery(search); }, 300); return () => window.clearTimeout(timer); }, [search]);
  useEffect(() => {
    fetchPublicEvents();
  }, [query, page]);

  const fetchPublicEvents = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ page: String(page) });
      if (query) params.set('search', query);
      const response = await fetch(`/api/public-events?${params}`, {
        cache: "no-store",
      });

      if (response.ok) {
        const data = await response.json();
        setEvents(data.events);
        setPages(data.pagination?.pages || 1);
      } else {
        toast.error("Failed to load public events");
      }
    } catch (error : any) {
      console.error("Error loading public events:", error);
      toast.error("Error loading public events");
    } finally {
      setIsLoading(false);
    }
  };

  const searchControl = <div className="relative max-w-md"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by title, location, or topic" className="bg-card pl-9" aria-label="Search public events" /></div>;

  if (isLoading) {
    return (
      <div className="workspace-page">

        <div className="workspace-main space-y-10">
          <div className="flex justify-between items-center">
            <h2 className="workspace-title">Discover events</h2>
          </div>
          {searchControl}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent className="space-y-4 pb-2">
                  <Skeleton className="h-16 w-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-9 w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!events.length) {
    return (
      <div className="workspace-page">

        <div className="workspace-main space-y-10">
          <div className="flex justify-between items-center">
            <h2 className="workspace-title">Discover events</h2>
          </div>
          {searchControl}
          <Card className="bg-muted/50">
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                No public events available at the moment.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace-page">


      <div className="workspace-main space-y-10">
        <div className="flex justify-between items-center">
          <div><p className="workspace-eyebrow">Open to everyone</p><h2 className="workspace-title">Discover events</h2><p className="workspace-subtitle">Find upcoming public events and reserve your place.</p></div>
        </div>
        {searchControl}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => (
            <Card key={event.id} className="overflow-hidden flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="line-clamp-1">{event.title}</CardTitle>
                <CardDescription>
                  by {event.creator.name || "Anonymous"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4 pb-2">
                {event.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {event.description}
                  </p>
                )}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <Calendar className="mr-2 h-4 w-4" />
                    {formatEventTime(event.startDate, event.timeZone || 'UTC')}
                  </div>
                  {event.location && (
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="mr-2 h-4 w-4" />
                      {event.location}
                    </div>
                  )}
                  <div className="flex items-center text-muted-foreground">
                    <Users className="mr-2 h-4 w-4" />
                    {event._count.rsvps} attendee(s)
                    {event.maxAttendees && ` / ${event.maxAttendees}`}
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={() => router.push(`/event/${event.id}`)}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View & RSVP
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        {pages > 1 && <div className="flex items-center justify-end gap-3"><Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="text-sm text-muted-foreground">Page {page} of {pages}</span><Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button></div>}
      </div>
    </div>
  );
}

export default PublicEvents;
