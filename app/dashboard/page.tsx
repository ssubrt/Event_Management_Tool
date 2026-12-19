"use client";

import { useEffect, useState } from "react";
import { useAppSelector } from "@/lib/hooks";
import { useRouter } from "next/navigation";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, Plus, TrendingUp } from "lucide-react";
import Link from "next/link";

interface DashboardStats {
  totalEvents: number;
  publishedEvents: number;
  totalRsvps: number;
  confirmedRsvps: number;
  declinedRsvps: number;
  upcomingEvents: number;
  recentEvents: any[];
}

function DashboardContent() {
  const { user, isAuthenticated, isLoading: authLoading } = useAppSelector((state) => state.auth);
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      // Redirect to login page if not authenticated
      router.replace("/auth/login");
      return;
    }

    if (isAuthenticated && user) {
      fetchDashboardStats();
    }
  }, [isAuthenticated, authLoading, user, router]);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch("/api/dashboard/stats", { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error :any) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="workspace-page">

        <div className="workspace-main">
          <div className="space-y-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const requestedRole = user.role === "EVENT_OWNER" ? "Staff" : "Admin";

  return (
    <div className="workspace-page">


      <div className="workspace-main">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="workspace-eyebrow">Overview</p>
              <h1 className="workspace-title">Good to see you, {user.name || "there"}.</h1>
              <p className="workspace-subtitle">The people, plans, and progress behind your next great event.</p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Button asChild>
                <Link href="/events/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Event
                </Link>
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : stats ? (
            <StatsCards stats={stats} />
          ) : null}

          {/* Recent Events */}
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="mr-2 h-5 w-5" />
                    Recent Events
                  </CardTitle>
                  <CardDescription>
                    Your latest events and their performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} className="h-24" />
                      ))}
                    </div>
                  ) : stats?.recentEvents && stats.recentEvents.length > 0 ? (
                    <div className="space-y-4">
                      {stats.recentEvents.map((event) => (
                        <div
                          key={event.id}
                          className="flex items-center justify-between gap-4 rounded-2xl bg-background p-5 transition-colors hover:bg-accent/50"
                        >
                          <div>
                            <h4 className="font-medium text-foreground">
                              {event.title}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {event._count.rsvps} attendees
                            </p>
                          </div>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/events/${event.id}`}>View</Link>
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-background px-5 py-12 text-center">
                      <h3 className="text-xl font-semibold">Your calendar is ready</h3>
                      <p className="mx-auto mb-6 mt-2 max-w-sm text-muted-foreground">
                        Create an event and you will see it here alongside your attendance updates.
                      </p>
                      <Button asChild>
                        <Link href="/events/create">
                          <Plus className="mr-2 h-4 w-4" />
                          Create Your First Event
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Keep moving</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start" asChild>
                    <Link href="/events/create">
                      <Plus className="mr-2 h-4 w-4" />
                      Create New Event
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link href="/events">
                      <TrendingUp className="mr-2 h-4 w-4" />
                      View All Events
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Your access</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Role:</span>{" "}
                      <span className="capitalize text-primary">
                        {user.role.toLowerCase().replace("_", " ")}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Email:</span>{" "}
                      {user.email}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {user.role !== "ADMIN" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Interested in becoming {requestedRole}?</CardTitle>
                    <CardDescription>
                      Email us to request the {requestedRole} role. We will review your request.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full justify-start" asChild>
                      <a href={`mailto:subratgangwar03@gmail.com?subject=${encodeURIComponent(`${requestedRole} role request`)}`}>
                        <Mail className="mr-2 h-4 w-4" />
                        Request {requestedRole} access
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return <DashboardContent />;
}
