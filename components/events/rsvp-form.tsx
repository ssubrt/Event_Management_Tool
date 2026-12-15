"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle } from "lucide-react";

const rsvpSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().regex(/^\d{0,10}$/, "Use up to 10 digits only").optional(),
  message: z.string().optional(),
});

type RSVPFormData = z.infer<typeof rsvpSchema>;

interface RSVPFormProps {
  eventId: string;
  eventTitle: string;
}

export function RSVPForm({ eventId, eventTitle }: RSVPFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => router.replace("/events"), 3_000);
    return () => window.clearTimeout(timer);
  }, [router, success]);

  const form = useForm<RSVPFormData>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const onSubmit = async (data: RSVPFormData) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/events/${eventId}/rsvp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to submit RSVP");
      }

      setSuccess(true);
      form.reset();
    } catch (err : any) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <Card className="min-w-0 rounded-2xl border-teal-200 bg-teal-50 dark:border-teal-800 dark:bg-slate-900">
        <CardContent className="px-6 py-8 sm:px-8">
          <div className="space-y-4 text-center" role="status">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-teal-700 dark:bg-teal-950 dark:text-teal-300">
              <CheckCircle aria-hidden="true" className="h-7 w-7" />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-teal-950 dark:text-teal-100">
                RSVP request received
              </h3>
              <p className="text-teal-800 dark:text-teal-200">
                Your request to attend <strong className="[overflow-wrap:anywhere]">{eventTitle}</strong> is pending organizer approval.
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Contact the event organizer if you need an update.
              </p>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Returning to Events in 3 seconds.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id="rsvp" className="min-w-0 scroll-mt-20 rounded-2xl border-t-4 border-t-teal-600 dark:border-slate-700 dark:border-t-teal-400 dark:bg-slate-900">
      <CardHeader className="px-5 sm:px-8 sm:pt-7">
        <CardTitle>Reserve your spot</CardTitle>
        <CardDescription>Submit your RSVP request. The organizer will review it.</CardDescription>
      </CardHeader>
      <CardContent className="px-5 sm:px-8 sm:pb-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive" className="break-words dark:bg-slate-950">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input className="h-11 text-base dark:border-slate-600 dark:bg-slate-950" autoComplete="name" placeholder="Enter your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        className="h-11 text-base dark:border-slate-600 dark:bg-slate-950"
                        autoComplete="email"
                        placeholder="Enter your email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone number <span className="font-normal text-muted-foreground">(optional)</span></FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      className="h-11 text-base dark:border-slate-600 dark:bg-slate-950"
                      autoComplete="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={10}
                      placeholder="Enter your phone number"
                      {...field}
                      onChange={(event) => field.onChange(event.target.value.replace(/\D/g, "").slice(0, 10))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message <span className="font-normal text-muted-foreground">(optional)</span></FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add a note for the organizer"
                      rows={3}
                      className="text-base dark:border-slate-600 dark:bg-slate-950"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="h-11 w-full bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-300 dark:text-slate-950 dark:hover:bg-teal-200" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? "Confirming RSVP…" : "Confirm RSVP"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}