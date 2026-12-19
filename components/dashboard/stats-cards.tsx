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
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={card.title} className={index === 0 ? "bg-[#103d32] text-white shadow-[0_18px_42px_rgba(9,45,36,0.14)]" : "transition-transform hover:-translate-y-1"}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={index === 0 ? "text-sm font-semibold text-white/75" : "text-sm font-semibold text-muted-foreground"}>
                {card.title}
              </CardTitle>
              <span className={index === 0 ? "rounded-xl bg-white/10 p-3 text-[#dcebb9]" : "rounded-xl bg-accent p-3 text-primary"}>
                <Icon className="h-5 w-5" />
              </span>
            </CardHeader>
            <CardContent>
              <div className={index === 0 ? "text-4xl font-semibold tracking-[-0.05em] text-white" : "text-4xl font-semibold tracking-[-0.05em] text-foreground"}>
                {card.value}
              </div>
              <p className={index === 0 ? "mt-2 text-sm text-white/65" : "mt-2 text-sm text-muted-foreground"}>
                {card.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
