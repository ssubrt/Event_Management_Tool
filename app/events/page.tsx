"use client";

import { useEffect, useState } from "react";
import { useAppSelector } from "@/lib/hooks";
import { useRouter } from "next/navigation";
import { EventCard } from "@/components/events/event-card";
import { EventForm } from "@/components/events/event-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Plus, Search, Filter } from "lucide-react";
import { UserRole } from "@prisma/client";

export default function EventsPage() {
  return <EventsContent />;
}

function EventsContent() {
  const { user, isAuthenticated, isLoading: authLoading } = useAppSelector((state) => state.auth);
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  type EventType = {
    id: string;
    title: string;
    description?: string;
    // Add other event properties as needed
  };
  const [selectedEvent, setSelectedEvent] = useState<EventType | null>(null);
  const [deleteEventId, setDeleteEventId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => { setPage(1); setDebouncedSearch(searchTerm); }, 300);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/auth/login");
      return;
    }

    if (isAuthenticated && user) {
      fetchEvents();
    }
  }, [isAuthenticated, authLoading, user, router, statusFilter, page, debouncedSearch]);
  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      if (statusFilter && statusFilter !== "ALL") params.append("status", statusFilter);
      if (debouncedSearch) params.append("search", debouncedSearch);

      const response = await fetch(`/api/events?${params.toString()}`, { cache: 'no-store' });

      if (response.status === 401) {
        router.replace("/auth/login");
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setEvents(data.events || []);
        setTotalPages(data.pagination?.pages || 1);
      } else {
        toast.error("Failed to fetch events");
      }
    } catch (error :any) {
      console.error("Error fetching events:", error);
      toast.error("Failed to fetch events");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateEvent = async (data: any) => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast.success("Event created successfully");
        setShowCreateModal(false);
        fetchEvents();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to create event");
      }
    } catch (error :any) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditEvent = async (data: any) => {
    if (!selectedEvent) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/events/${selectedEvent.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        toast.success("Event updated successfully");
        setShowEditModal(false);
        setSelectedEvent(null);
        fetchEvents();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to update event");
      }
    } catch (error :any) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEvent = async () => {
    try {
      const response = await fetch(`/api/events/${deleteEventId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Event deleted successfully");
        setShowDeleteDialog(false);
        setDeleteEventId("");
        fetchEvents();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to delete event");
      }
    } catch (error :any) {
      toast.error("An unexpected error occurred");
    }
  };

  const filteredEvents = events;

  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="workspace-page">

        <div className="workspace-main">
          <Skeleton className="h-8 w-64 mb-8" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="workspace-page">


      <div className="workspace-main">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="workspace-eyebrow">Your workspace</p>
              <h1 className="workspace-title">{user.role === UserRole.EVENT_OWNER ? "My events" : "All events"}</h1>
              <p className="workspace-subtitle">
                {user.role === UserRole.EVENT_OWNER ? "Create and manage your events" : "Manage events across the platform"}
              </p>
            </div>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Event
            </Button>
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-3 rounded-3xl bg-card p-4 shadow-[0_12px_40px_rgba(9,45,36,0.045)] sm:flex-row sm:p-5">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11"
              />
            </div>
            <Select value={statusFilter} onValueChange={(value) => { setPage(1); setStatusFilter(value); }}>
              <SelectTrigger className="w-full sm:w-48">
                <div className="flex items-center">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter by status" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Events</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Events Grid */}
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event: any) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onEdit={event.creatorId === user.id || user.role === UserRole.ADMIN || user.role === UserRole.STAFF ? (event) => {
                    setSelectedEvent(event);
                    setShowEditModal(true);
                  } : undefined}
                  onDelete={event.creatorId === user.id || user.role === UserRole.ADMIN ? (eventId) => {
                    setDeleteEventId(eventId);
                    setShowDeleteDialog(true);
                  } : undefined}
                  showActions={true}
                />
              ))}
            </div>
          ) : (
            <div className="surface-raised py-16 text-center">
              <div className="max-w-md mx-auto">
                <div className="mb-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-accent">
                    <Plus className="h-7 w-7 text-primary" />
                  </div>
                </div>
                <h3 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">
                  {searchTerm || statusFilter !== "ALL" ? "No events found" : "No events yet"}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {searchTerm || statusFilter !== "ALL"
                    ? "Try adjusting your search or filter criteria."
                    : "Get started by creating your first event."}
                </p>
                {!searchTerm && statusFilter === "ALL" && (
                  <Button onClick={() => setShowCreateModal(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Event
                  </Button>
                )}
              </div>
            </div>
          )}
          {totalPages > 1 && <div className="flex items-center justify-end gap-3 pt-5">
            <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
            <Button variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>}
        </div>
      </div>

      {/* Create Event Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Event</DialogTitle>
          </DialogHeader>
          <EventForm
            onSubmit={handleCreateEvent}
            onCancel={() => setShowCreateModal(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Event Modal */}
      <Dialog open={showEditModal} onOpenChange={(open) => {
        setShowEditModal(open);
        if (!open) setSelectedEvent(null);
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Event</DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <EventForm
              event={selectedEvent}
              onSubmit={handleEditEvent}
              onCancel={() => {
                setShowEditModal(false);
                setSelectedEvent(null);
              }}
              isLoading={isSubmitting}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this event? This action cannot be undone.
              All RSVPs associated with this event will also be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteEventId("")}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteEvent}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Event
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
