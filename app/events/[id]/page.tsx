"use client";

import { useEffect, useState } from "react";
import { useAppSelector } from "@/lib/hooks";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { formatEventTime } from '@/lib/timezone';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Calendar, 
  MapPin, 
  Users, 
  Download, 
  ExternalLink, 
  ArrowLeft,
  Mail,
  Phone,
  MessageSquare
} from "lucide-react";
import Link from "next/link";

interface EventDetailsProps {
  params: {
    id: string;
  };
}

interface Attendee {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  status: string;
  createdAt: string;
}

function AttendeeName({ attendee }: { attendee: Attendee }) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback className="text-xs">{attendee.name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <div className="[overflow-wrap:anywhere] text-sm font-medium">{attendee.name}</div>
        {attendee.message && (
          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MessageSquare aria-hidden="true" className="h-3 w-3 shrink-0" />
            Has message
          </div>
        )}
      </div>
    </div>
  );
}

export default function EventDetailsPage({ params }: EventDetailsProps) {
  const { user, isAuthenticated, isLoading: authLoading } = useAppSelector((state) => state.auth);
  const router = useRouter();
  const [event, setEvent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [updatingRsvp, setUpdatingRsvp] = useState<string | null>(null);

  const updateRsvpStatus = async (rsvpId: string, status: string) => {
    setUpdatingRsvp(rsvpId);
    try {
      const response = await fetch(`/api/events/${params.id}/rsvp/${rsvpId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update RSVP");
      setEvent((current: any) => ({ ...current, rsvps: current.rsvps.map((item: any) => item.id === rsvpId ? data.rsvp : item) }));
      toast.success("RSVP status updated");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update RSVP"); }
    finally { setUpdatingRsvp(null); }
  };

  
useEffect(() => {
  if (!authLoading && !isAuthenticated) {
    router.replace("/auth/login");
    return;
  }
  if (isAuthenticated && user) {
    fetchEventDetails();
  }
}, [isAuthenticated, authLoading, user, router, params.id]);

if (authLoading || !isAuthenticated || !user) {
  return (
    <div className="workspace-page">

      <div className="workspace-main">
        <Skeleton className="h-8 w-64 mb-8" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2 space-y-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-48" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-32" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    </div>
  );
}

  const fetchEventDetails = async () => {
    try {
      const response = await fetch(`/api/events/${params.id}`, { cache: 'no-store' });

      if (response.status === 401) {
        router.replace("/auth/login");
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setEvent(data);
      } else if (response.status === 404) {
        toast.error("Event not found");
        router.push("/events");
      } else {
        toast.error("Failed to fetch event details");
      }
    } catch (error :any) {
      console.error("Error fetching event details:", error);
      toast.error("An error occurred while fetching event details");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportAttendees = async () => {
    setIsExporting(true);
    try {
      const response = await fetch(`/api/events/${params.id}/attendees/export`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `event-${params.id}-attendees.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success("Attendees exported successfully");
      } else {
        toast.error("Failed to export attendees");
      }
    } catch (error :any) {
      console.error("Error exporting attendees:", error);
      toast.error("An error occurred while exporting attendees");
    } finally {
      setIsExporting(false);
    }
  };

  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="workspace-page">

        <div className="workspace-main">
          <Skeleton className="h-8 w-64 mb-8" />
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="min-w-0 lg:col-span-2 space-y-6">
              <Skeleton className="h-64" />
              <Skeleton className="h-48" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-32" />
              <Skeleton className="h-48" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="workspace-page">

        <div className="workspace-main">
          <Skeleton className="h-8 w-64 mb-8" />
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="min-w-0 lg:col-span-2 space-y-6">
              <Skeleton className="h-64" />
              <Skeleton className="h-48" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-32" />
              <Skeleton className="h-48" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="workspace-page">

        <div className="workspace-main">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Event not found</h1>
            <Button asChild>
              <Link href="/events">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Events
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const renderStatus = (attendee: Attendee, className: string) => (
    <Select
      value={attendee.status}
      onValueChange={(status) => updateRsvpStatus(attendee.id, status)}
      disabled={updatingRsvp === attendee.id}
    >
      <SelectTrigger className={className} aria-label={`RSVP status for ${attendee.name}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="PENDING">Pending</SelectItem>
        <SelectItem value="CONFIRMED">Confirmed</SelectItem>
        <SelectItem value="DECLINED">Declined</SelectItem>
      </SelectContent>
    </Select>
  );

  return (
    <div className="workspace-page">
      <main className="workspace-main">
        <div className="space-y-5 sm:space-y-7">
          <header className="min-w-0 space-y-3">
            <Button variant="ghost" size="sm" className="-ml-3 min-h-11" asChild>
              <Link href="/events">
                <ArrowLeft aria-hidden="true" className="mr-2 h-4 w-4" />
                Back to Events
              </Link>
            </Button>
            <div>
              <p className="workspace-eyebrow">Event details</p>
              <h1 className="workspace-title [overflow-wrap:anywhere]">{event.title}</h1>
            </div>
          </header>

          <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            {/* Event Details */}
            <div className="min-w-0 space-y-4 sm:space-y-6">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle>Event Information</CardTitle>
                    <Badge
                      variant={event.status === "PUBLISHED" ? "default" : "secondary"}
                      className="capitalize"
                    >
                      {event.status.toLowerCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5 px-4 pb-4 sm:px-6 sm:pb-6">
                  {event.description && (
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">Description</h3>
                      <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-muted-foreground leading-relaxed">
                        {event.description}
                      </p>
                    </div>
                  )}

                  <Separator />

                  <div className="grid gap-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                    <div className="flex min-w-0 items-start gap-3">
                      <Calendar className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-300 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-foreground">Date & Time</h4>
                        <p className="text-muted-foreground">{formatEventTime(event.startDate, event.timeZone || 'UTC')}</p>
                        {event.endDate && <p className="text-muted-foreground">Until {formatEventTime(event.endDate, event.timeZone || 'UTC')}</p>}
                      </div>
                    </div>

                    {event.location && (
                      <div className="flex min-w-0 items-start gap-3">
                        <MapPin className="h-5 w-5 shrink-0 text-red-700 dark:text-red-300 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-foreground">Location</h4>
                          <p className="[overflow-wrap:anywhere] text-muted-foreground">{event.location}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex min-w-0 items-start gap-3">
                      <Users className="h-5 w-5 shrink-0 text-green-700 dark:text-green-300 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-foreground">Capacity</h4>
                        <p className="text-muted-foreground">
                          {event.rsvps?.length || 0} registered
                          {event.maxAttendees && (
                            <> of {event.maxAttendees} max</>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Attendees Table */}
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle>Attendees ({event.rsvps?.length || 0})</CardTitle>
                      <CardDescription>
                        Manage and view all event attendees
                      </CardDescription>
                    </div>
                    {event.rsvps?.length > 0 && (
                      <Button
                        variant="outline"
                        className="min-h-11 w-full sm:w-auto"
                        onClick={handleExportAttendees}
                        disabled={isExporting}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        {isExporting ? "Exporting..." : "Export CSV"}
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
                  {event.rsvps?.length > 0 ? (
                    <>
                      <ul aria-label="Attendees" className="grid gap-3 sm:grid-cols-2 xl:hidden">
                        {event.rsvps.map((rsvp: Attendee) => (
                          <li key={rsvp.id} className="min-w-0 rounded-xl border bg-muted/30 p-3 sm:p-4">
                            <AttendeeName attendee={rsvp} />
                            <dl className="my-3 space-y-2 text-sm">
                              <div>
                                <dt className="text-xs font-medium text-muted-foreground">Email</dt>
                                <dd className="[overflow-wrap:anywhere]">{rsvp.email}</dd>
                              </div>
                              {rsvp.phone && (
                                <div>
                                  <dt className="text-xs font-medium text-muted-foreground">Phone</dt>
                                  <dd className="[overflow-wrap:anywhere]">{rsvp.phone}</dd>
                                </div>
                              )}
                              <div>
                                <dt className="text-xs font-medium text-muted-foreground">RSVP date</dt>
                                <dd>{format(new Date(rsvp.createdAt), "MMM d, yyyy")}</dd>
                              </div>
                            </dl>
                            {renderStatus(rsvp, "h-11 w-full")}
                          </li>
                        ))}
                      </ul>
                      <div className="hidden xl:block">
                        <Table className="table-fixed" aria-label="Attendees">
                          <colgroup>
                            <col className="w-[23%]" />
                            <col className="w-[27%]" />
                            <col className="w-[16%]" />
                            <col className="w-[18%]" />
                            <col className="w-[16%]" />
                          </colgroup>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="whitespace-nowrap px-2.5">Name</TableHead>
                              <TableHead className="whitespace-nowrap px-2.5">Email</TableHead>
                              <TableHead className="whitespace-nowrap px-2.5">Phone</TableHead>
                              <TableHead className="whitespace-nowrap px-2.5">Status</TableHead>
                              <TableHead className="whitespace-nowrap px-2.5">RSVP Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {event.rsvps.map((rsvp: Attendee) => (
                              <TableRow key={rsvp.id}>
                                <TableCell className="px-2.5 py-3 align-top">
                                  <AttendeeName attendee={rsvp} />
                                </TableCell>
                                <TableCell className="px-2.5 py-3 align-top">
                                  <div className="flex items-start gap-1.5">
                                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                                    <span className="min-w-0 [overflow-wrap:anywhere]">{rsvp.email}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="px-2.5 py-3 align-top">
                                  {rsvp.phone ? (
                                    <div className="flex items-start gap-1.5">
                                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                                      <span className="min-w-0 [overflow-wrap:anywhere]">{rsvp.phone}</span>
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </TableCell>
                                <TableCell className="px-2.5 py-3 align-top">
                                  {renderStatus(rsvp, "w-full")}
                                </TableCell>
                                <TableCell className="whitespace-nowrap px-2.5 py-3 align-top text-muted-foreground">
                                  {format(new Date(rsvp.createdAt), "MMM d, yyyy")}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium text-foreground mb-2">
                        No attendees yet
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        Share your event to start getting RSVPs.
                      </p>
                      <Button variant="outline" asChild>
                        <Link href={`/event/${event.id}`} target="_blank">
                          <ExternalLink className="mr-2 h-4 w-4" />
                          View Public Page
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <aside aria-label="Event summary" className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-1">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle>Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 px-4 pb-4 sm:px-6 sm:pb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">Total RSVPs</span>
                    <span className="font-semibold">{event.rsvps?.length || 0}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">Confirmed</span>
                    <span className="font-semibold text-green-700 dark:text-green-300">
                      {event.rsvps?.filter((r: any) => r.status === "CONFIRMED").length || 0}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">Pending</span>
                    <span className="font-semibold text-amber-700 dark:text-amber-300">
                      {event.rsvps?.filter((r: any) => r.status === "PENDING").length || 0}
                    </span>
                  </div>
                  {event.maxAttendees && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-muted-foreground">Capacity</span>
                      <span className="font-semibold">
                        {Math.round(((event.rsvps?.length || 0) / event.maxAttendees) * 100)}%
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle>Event Creator</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
                  <div className="flex items-center space-x-3">
                    <Avatar className="shrink-0">
                      <AvatarFallback>
                        {event.creator.name?.[0] || event.creator.email[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="[overflow-wrap:anywhere] font-medium">
                        {event.creator.name || "Event Creator"}
                      </div>
                      <div className="[overflow-wrap:anywhere] text-sm text-muted-foreground">
                        {event.creator.email}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle>Event Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 px-4 pb-4 sm:px-6 sm:pb-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">Public Event</span>
                    <Badge variant={event.isPublic ? "default" : "secondary"}>
                      {event.isPublic ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">Created</span>
                    <span className="ml-auto whitespace-nowrap text-right text-sm">
                      {format(new Date(event.createdAt), "MMM d, yyyy")}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-muted-foreground">Last Updated</span>
                    <span className="ml-auto whitespace-nowrap text-right text-sm">
                      {format(new Date(event.updatedAt), "MMM d, yyyy")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
