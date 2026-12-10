"use client";

import * as React from "react";
import { motion } from "motion/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ArrowUp, ArrowDown, Route, RotateCcw } from "lucide-react";

type Job = {
  id: string;
  client: string;
  service: string;
  location: string;
  date: string;
  status: "scheduled" | "completed" | "in-progress";
};

function OptimizedRoute({ planned }: { planned: Job[] }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {planned.map((job, i) => (
          <React.Fragment key={job.id}>
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-background py-1.5 pl-2 pr-3 text-xs font-medium text-foreground">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {i + 1}
              </span>
              <span className="max-w-[12rem] truncate">{job.location}</span>
            </span>
            {i < planned.length - 1 && (
              <span className="hidden text-muted-foreground sm:inline">→</span>
            )}
          </React.Fragment>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {planned.length} stop{planned.length === 1 ? "" : "s"} planned
      </p>
    </div>
  );
}

export default function RoutePlannerPage() {
  const [jobs, setJobs] = React.useState<Job[] | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<string>("all");
  const [planned, setPlanned] = React.useState<Job[]>([]);

  async function fetchJobs() {
    const res = await fetch("/api/management/jobs");
    if (res.ok) {
      const data = await res.json();
      setJobs(Array.isArray(data) ? (data as Job[]) : []);
    } else {
      setJobs([]);
    }
  }

  React.useEffect(() => {
    fetchJobs();
  }, []);

  const activeJobs = React.useMemo(() => {
    if (!jobs) return [];
    return jobs.filter((j) => j.status !== "completed");
  }, [jobs]);

  const dates = React.useMemo(() => {
    const all = new Set(activeJobs.map((j) => j.date));
    return ["all", ...Array.from(all).sort()];
  }, [activeJobs]);

  const available = React.useMemo(() => {
    return selectedDate === "all"
      ? activeJobs
      : activeJobs.filter((j) => j.date === selectedDate);
  }, [activeJobs, selectedDate]);

  React.useEffect(() => {
    setPlanned(available);
  }, [available]);

  if (!jobs) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  function move(index: number, direction: -1 | 1) {
    setPlanned((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function optimize() {
    setPlanned((prev) =>
      [...prev].sort((a, b) => a.location.localeCompare(b.location))
    );
  }

  function reset() {
    setPlanned(available);
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-3xl font-bold tracking-tight">Route Planner</h2>
        <p className="text-muted-foreground">
          Select a date and manually draft a stop order for active portal-tracked jobs.
        </p>
      </motion.div>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Route className="h-5 w-5 text-primary" />
            Plan stops
          </CardTitle>
          <CardDescription>
            Active and in-progress portal-tracked jobs are shown for the selected date. This is a manual planning draft; it does not dispatch technicians or update ServiceMonster.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Select value={selectedDate} onValueChange={setSelectedDate}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                {dates.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d === "all" ? "All active dates" : d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={optimize}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Sort by location
              </Button>
              <Button variant="ghost" size="sm" onClick={reset}>
                Reset
              </Button>
            </div>
          </div>

          {planned.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No jobs to route for the selected date.
            </p>
          ) : (
            <>
              <OptimizedRoute planned={planned} />
              <ul className="space-y-2">
                {planned.map((job, index) => (
                  <li
                    key={job.id}
                    className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{job.client}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {job.service} • {job.location} • {job.date}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "hidden sm:inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                        job.status === "in-progress"
                          ? "bg-primary text-primary-foreground"
                          : "border bg-background text-foreground"
                      )}
                    >
                      {job.status}
                    </span>
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => move(index, -1)}
                        disabled={index === 0}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => move(index, 1)}
                        disabled={index === planned.length - 1}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
