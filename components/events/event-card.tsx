"use client";

import Link from "next/link";
import { CalendarDays, MapPin, Users, MoreHorizontal, Pencil, Trash2, Eye, ExternalLink } from "lucide-react";
import { formatEventTime } from "@/lib/timezone";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface EventCardProps {
  event: { id: string; creatorId: string; title: string; description?: string; location?: string; startDate: string; timeZone: string; endDate?: string; status: string; isPublic: boolean; creator: { id: string; name?: string; email: string }; _count: { rsvps: number } };
  onEdit?: (event: any) => void;
  onDelete?: (eventId: string) => void;
  showActions?: boolean;
}

const statusTone: Record<string,string> = {
  DRAFT: "bg-muted text-muted-foreground",
  PUBLISHED: "bg-accent text-accent-foreground",
  CANCELLED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  COMPLETED: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
};

export function EventCard({ event, onEdit, onDelete, showActions = true }: EventCardProps) {
  const date = new Date(event.startDate);
  const zone = event.timeZone || "UTC";
  return <Card className="group flex h-full flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(9,45,36,0.09)]">
    <CardContent className="flex h-full flex-col p-6 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground"><div className="text-center"><span className="block text-[10px] font-bold uppercase tracking-widest">{new Intl.DateTimeFormat("en-US",{month:"short",timeZone:zone}).format(date)}</span><strong className="block text-2xl leading-6">{new Intl.DateTimeFormat("en-US",{day:"2-digit",timeZone:zone}).format(date)}</strong></div></div>
        <div className="flex items-center gap-2"><span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusTone[event.status] || statusTone.DRAFT}`}>{event.status.toLowerCase()}</span>{showActions && <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Actions for ${event.title}`}><MoreHorizontal className="h-5 w-5" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem asChild><Link href={`/events/${event.id}`}><Eye className="mr-2 h-4 w-4" />Details</Link></DropdownMenuItem>{event.isPublic && event.status === "PUBLISHED" && <DropdownMenuItem asChild><Link href={`/event/${event.id}`}><ExternalLink className="mr-2 h-4 w-4" />Public page</Link></DropdownMenuItem>}{onEdit && <DropdownMenuItem onClick={() => onEdit(event)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>}{onDelete && event.status !== "COMPLETED" && <DropdownMenuItem onClick={() => onDelete(event.id)} className="text-destructive focus:text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>}</DropdownMenuContent></DropdownMenu>}</div>
      </div>
      <div className="mt-7 flex-1"><Link href={`/events/${event.id}`} className="group-hover:text-primary"><h3 className="line-clamp-2 text-2xl font-semibold tracking-tight">{event.title}</h3></Link><p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-muted-foreground">{event.description || "Details are being prepared."}</p></div>
      <div className="mt-6 space-y-3 rounded-2xl bg-background p-4 text-sm text-muted-foreground"><p className="flex items-start gap-3"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{formatEventTime(event.startDate, zone)}</p>{event.location && <p className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span className="truncate">{event.location}</span></p>}<p className="flex items-center gap-3"><Users className="h-4 w-4 shrink-0 text-primary" />{event._count.rsvps} attendees</p></div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><p className="min-w-0 truncate text-sm text-muted-foreground">By {event.creator.name || event.creator.email}</p><Button variant="outline" size="sm" asChild><Link href={`/events/${event.id}`}>View details</Link></Button></div>
    </CardContent>
  </Card>;
}
