"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { EventForm } from '@/components/events/event-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppSelector } from '@/lib/hooks';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';

function CreateEventContent() {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (!isLoading && !isAuthenticated) router.replace('/auth/login'); }, [isLoading, isAuthenticated, router]);

  async function createEvent(data: any) {
    setSaving(true);
    try {
      const response = await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not create event');
      toast.success('Event created');
      router.push(`/events/${result.id}`);
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not create event'); }
    finally { setSaving(false); }
  }

  if (isLoading || !isAuthenticated) return <div className="workspace-page"><main className="workspace-main">Loading workspace...</main></div>;
  return <div className="workspace-page"><main className="workspace-main max-w-4xl">
    <Button variant="ghost" asChild className="mb-6 -ml-3 text-muted-foreground"><Link href="/events"><ArrowLeft className="mr-2 h-4 w-4" />Events</Link></Button>
    <div className="mb-8"><p className="workspace-eyebrow">Event workspace</p><h1 className="workspace-title">Create an event</h1><p className="workspace-subtitle">Start with the essentials. You can publish when the details are ready.</p></div>
    <Card><CardHeader><CardTitle className="text-lg">Event details</CardTitle></CardHeader><CardContent><EventForm onSubmit={createEvent} onCancel={() => router.push('/events')} isLoading={saving} /></CardContent></Card>
  </main></div>;
}

export default function CreateEventPage() { return <CreateEventContent />; }
