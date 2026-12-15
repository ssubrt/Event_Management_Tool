"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, TrendingUp, CheckCircle } from "lucide-react";

interface StatsCardsProps {
  stats: {
    totalEvents: number;
    publishedEvents: number;
    totalRsvps: number;
    confirmedRsvps: number;
    upcomingEvents: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Events",
      value: stats.totalEvents,
      icon: Calendar,
      description: "Events created",
    },
    {
      title: "Published Events",
      value: stats.publishedEvents,
      icon: CheckCircle,
      description: "Live events",
    },
    {
      title: "Confirmed attendees",
      value: stats.confirmedRsvps,
      icon: Users,
      description: `${stats.totalRsvps} total RSVPs`,
    },
    {
      title: "Upcoming events",
      value: stats.upcomingEvents,
      icon: TrendingUp,
      description: "Published and still open",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title} className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <span className="rounded-lg bg-muted p-2 text-muted-foreground">
                <Icon className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold tracking-tight text-foreground">
                {card.value}
              </div>
              <p className="text-xs text-muted-foreground">
                {card.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
