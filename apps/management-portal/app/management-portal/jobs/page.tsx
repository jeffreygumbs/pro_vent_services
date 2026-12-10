"use client";

import * as React from "react";
import { motion } from "motion/react";
import { GenericTable } from "../_components/generic-table";

type Job = {
  id: string;
  client: string;
  service: string;
  location: string;
  date: string;
  status: "scheduled" | "completed" | "in-progress";
};

export default function JobsManagementPage() {
  const [jobs, setJobs] = React.useState<Job[] | null>(null);

  async function fetchJobs() {
    const res = await fetch("/api/management/jobs");
    if (res.ok) setJobs(await res.json());
  }

  React.useEffect(() => {
    fetchJobs();
  }, []);

  if (!jobs) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-3xl font-bold tracking-tight">Jobs Management</h2>
        <p className="text-muted-foreground">Review and update portal-tracked job records. Operational scheduling and dispatch remain in ServiceMonster.</p>
      </motion.div>

      <GenericTable
        title="Portal Job Records"
        description={`${jobs.length} job${jobs.length === 1 ? "" : "s"} across clients`}
        items={jobs}
        columns={[
          { key: "id", label: "Job ID" },
          { key: "client", label: "Client" },
          { key: "service", label: "Service" },
          { key: "location", label: "Location" },
          { key: "date", label: "Date" },
        ]}
        statusOptions={["scheduled", "in-progress", "completed"]}
        api="/api/management/jobs"
        onUpdate={fetchJobs}
      />
    </div>
  );
}
