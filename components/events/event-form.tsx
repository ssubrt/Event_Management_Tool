"use client";

import { useEffect } from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { formatEventInput, isValidTimeZone, wallTimeToUtc } from "@/lib/timezone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  location: z.string().optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  timeZone: z.string().refine(isValidTimeZone, "Use an IANA timezone, such as Asia/Kolkata"),
  maxAttendees: z.number().int().positive().optional(),
  isPublic: z.boolean().default(true),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]).default("DRAFT"),
}).refine((data) => {
  try { return !data.endDate || wallTimeToUtc(data.endDate, data.timeZone) >= wallTimeToUtc(data.startDate, data.timeZone); }
  catch { return false; }
}, {
  message: "End date must be after start date",
  path: ["endDate"],
});

type EventFormData = z.infer<typeof eventSchema>;

interface EventFormProps {
  event?: any;
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function EventForm({ event, onSubmit, onCancel, isLoading }: EventFormProps) {
  const initialZone = event?.timeZone || 'UTC';
  const statusOptions = !event ? ["DRAFT", "PUBLISHED"] : event.status === "DRAFT" ? ["DRAFT", "PUBLISHED", "CANCELLED"] : event.status === "PUBLISHED" ? ["PUBLISHED", "CANCELLED", "COMPLETED"] : [event.status];
  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: event?.title || "",
      description: event?.description || "",
      location: event?.location || "",
      startDate: event?.startDate ? formatEventInput(event.startDate, initialZone) : '',
      endDate: event?.endDate ? formatEventInput(event.endDate, initialZone) : '',
      timeZone: initialZone,
      maxAttendees: event?.maxAttendees || undefined,
      isPublic: event?.isPublic ?? true,
      status: event?.status || "DRAFT",
    },
  });

  useEffect(() => {
    if (!event) form.setValue('timeZone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  }, [event, form.setValue]);

  const handleSubmit = async (data: EventFormData) => {
    try {
      await onSubmit({ ...data, startDate: wallTimeToUtc(data.startDate, data.timeZone).toISOString(),
        endDate: data.endDate ? wallTimeToUtc(data.endDate, data.timeZone).toISOString() : undefined });
    } catch (error) { form.setError('startDate', { message: error instanceof Error ? error.message : 'Invalid event time' }); }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
        <section className="rounded-2xl bg-background p-5 sm:p-6"><h3 className="text-lg font-semibold">The essentials</h3><p className="mt-1 text-sm text-muted-foreground">Give people a clear picture of what you are planning.</p><div className="mt-5 grid gap-5 md:grid-cols-2">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Event Title</FormLabel>
                <FormControl>
                  <Input placeholder="Enter event title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Describe your event"
                    className="min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input placeholder="Event location or online meeting link" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div></section>

        <section className="rounded-2xl bg-background p-5 sm:p-6"><h3 className="text-lg font-semibold">Date and availability</h3><p className="mt-1 text-sm text-muted-foreground">Set the schedule in your event’s local time.</p><div className="mt-5 grid gap-5 md:grid-cols-2">

          <FormField control={form.control} name="startDate" render={({ field }) => (
            <FormItem><FormLabel>Start date and time</FormLabel><FormControl>
              <Input type="datetime-local" {...field} />
            </FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="endDate" render={({ field }) => (
            <FormItem><FormLabel>End date and time (optional)</FormLabel><FormControl>
              <Input type="datetime-local" {...field} />
            </FormControl><FormMessage /></FormItem>
          )} />

          <FormField control={form.control} name="timeZone" render={({ field }) => (
            <FormItem className="md:col-span-2"><FormLabel>Event timezone</FormLabel><FormControl>
              <Input placeholder="Asia/Kolkata" {...field} />
            </FormControl><p className="text-sm text-muted-foreground">Use the venue&apos;s IANA timezone. Every attendee sees times in this timezone.</p><FormMessage /></FormItem>
          )} />
        </div></section>

        <section className="rounded-2xl bg-background p-5 sm:p-6"><h3 className="text-lg font-semibold">Publishing</h3><p className="mt-1 text-sm text-muted-foreground">Choose who can see this event and when it goes live.</p><div className="mt-5 grid gap-5 md:grid-cols-2">

          <FormField
            control={form.control}
            name="maxAttendees"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Max Attendees (Optional)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Leave empty for unlimited"
                    {...field}
                    onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {statusOptions.map((status: string) => <SelectItem key={status} value={status}>{status.charAt(0) + status.slice(1).toLowerCase()}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isPublic"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-2xl bg-card p-5 md:col-span-2">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">
                    Public Event
                  </FormLabel>
                  <div className="text-sm text-muted-foreground">
                    Allow anyone to view and RSVP to this event
                  </div>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div></section>

        <div className="flex justify-end space-x-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {event ? "Update Event" : "Create Event"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
